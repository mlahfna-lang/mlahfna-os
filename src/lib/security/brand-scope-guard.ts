import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logTelemetry } from "@/lib/telemetry";

export const HoldingBrandCodeSchema = z.enum([
  "MLAHFNA",
  "MUQAM",
  "DOU",
  "SABR",
  "LE_REEM",
  "ARZI",
  "CERVID",
]);
export type HoldingBrandCodeValue = z.infer<typeof HoldingBrandCodeSchema>;

const BRAND_ALIAS_MAP: Readonly<Record<string, HoldingBrandCodeValue>> = {
  MLAHFNA: "MLAHFNA",
  MUQAM: "MUQAM",
  DOU: "DOU",
  "DÔU": "DOU",
  SABR: "SABR",
  LE_REEM: "LE_REEM",
  "LE REEM": "LE_REEM",
  "LE-REEM": "LE_REEM",
  ARZI: "ARZI",
  CERVID: "CERVID",
};

const GLOBAL_HOLDING_ROLES = new Set<string>([
  "SUPER_ADMIN",
  "HOLDING_ADMIN",
  "CFO",
]);

export function normalizeBrandCode(
  rawBrandCode: string
): HoldingBrandCodeValue | null {
  const normalizedKey = rawBrandCode.trim().toUpperCase();
  const mapped = BRAND_ALIAS_MAP[normalizedKey];
  if (mapped) {
    return mapped;
  }
  const parsed = HoldingBrandCodeSchema.safeParse(normalizedKey);
  return parsed.success ? parsed.data : null;
}

export const BrandScopeActorSchema = z.object({
  userId: z.string().min(1),
  role: z.string().min(1),
  companyId: z.string().min(1).nullable(),
  allowedBrandCodes: z.array(z.string().min(1)).nullable().optional(),
  permissions: z.array(z.string().min(1)).optional(),
});
export type BrandScopeActor = z.infer<typeof BrandScopeActorSchema>;

export const BrandScopeTargetSchema = z.object({
  companyId: z.string().min(1),
  brandCode: z.string().min(1).nullable().optional(),
  brandId: z.string().min(1).nullable().optional(),
  resourceType: z.string().min(1).optional(),
  resourceId: z.string().min(1).optional(),
});
export type BrandScopeTarget = z.infer<typeof BrandScopeTargetSchema>;

export type BrandScopeDenialCode =
  | "INVALID_SCOPE_INPUT"
  | "MISSING_TENANT_SCOPE"
  | "CROSS_TENANT_IDOR"
  | "CROSS_BRAND_IDOR";

export type BrandScopeAccessResult =
  | {
      authorized: true;
      status: 200;
      scope: {
        companyId: string;
        brandCode: HoldingBrandCodeValue | null;
      };
    }
  | {
      authorized: false;
      status: 403;
      code: BrandScopeDenialCode;
      error: string;
    };

/**
 * Enforces Zero-Trust companyId + brandCode isolation to block cross-tenant
 * and cross-brand IDOR attempts without leaking target tenant metadata.
 */
export function assertBrandScopeAccess(
  rawActor: unknown,
  rawTarget: unknown
): BrandScopeAccessResult {
  const parsedActor = BrandScopeActorSchema.safeParse(rawActor);
  const parsedTarget = BrandScopeTargetSchema.safeParse(rawTarget);

  if (!parsedActor.success || !parsedTarget.success) {
    logTelemetry(
      "SECURITY",
      "brand_scope.invalid_input",
      "Blocked request with malformed actor or target scope context"
    );
    return {
      authorized: false,
      status: 403,
      code: "INVALID_SCOPE_INPUT",
      error:
        "Accès refusé: contexte de sécurité société/marque invalide. / تم رفض الوصول.",
    };
  }

  const actor = parsedActor.data;
  const target = parsedTarget.data;
  const isSystemAdmin =
    actor.permissions?.includes("system:admin") === true ||
    actor.role === "SUPER_ADMIN";
  const isGlobalHoldingRole =
    isSystemAdmin || GLOBAL_HOLDING_ROLES.has(actor.role);

  // 1. Strict companyId tenant boundary
  if (actor.companyId === null) {
    if (!isSystemAdmin) {
      logTelemetry(
        "SECURITY",
        "brand_scope.missing_company",
        "Non-admin actor attempted access without assigned companyId",
        {
          userId: actor.userId,
          role: actor.role,
          resourceType: target.resourceType ?? "UNKNOWN",
        }
      );
      return {
        authorized: false,
        status: 403,
        code: "MISSING_TENANT_SCOPE",
        error:
          "Accès refusé: aucune société n'est associée à votre session. / نطاق الشركة مفقود.",
      };
    }
  } else if (actor.companyId !== target.companyId) {
    logTelemetry(
      "SECURITY",
      "brand_scope.cross_tenant_idor",
      "Cross-company IDOR attempt blocked",
      {
        userId: actor.userId,
        role: actor.role,
        actorCompanyId: actor.companyId,
        resourceType: target.resourceType ?? "UNKNOWN",
      }
    );
    return {
      authorized: false,
      status: 403,
      code: "CROSS_TENANT_IDOR",
      error:
        "Accès refusé: violation d'isolation multi-sociétés (Zero-Trust). / انتهاك عزل الشركات.",
    };
  }

  // 2. Strict brandCode isolation
  const rawTargetBrand = target.brandCode ?? null;
  let normalizedTargetBrand: HoldingBrandCodeValue | null = null;

  if (rawTargetBrand !== null) {
    normalizedTargetBrand = normalizeBrandCode(rawTargetBrand);
    if (normalizedTargetBrand === null) {
      logTelemetry(
        "SECURITY",
        "brand_scope.unknown_brand",
        "Blocked access targeting unrecognized brandCode",
        {
          userId: actor.userId,
          role: actor.role,
          resourceType: target.resourceType ?? "UNKNOWN",
        }
      );
      return {
        authorized: false,
        status: 403,
        code: "CROSS_BRAND_IDOR",
        error:
          "Accès refusé: violation d'isolation inter-marques (Zero-Trust). / انتهاك عزل العلامات التجارية.",
      };
    }
  }

  // Global holding roles within the same company (or system:admin) may access all brands
  if (
    isGlobalHoldingRole &&
    (!actor.allowedBrandCodes || actor.allowedBrandCodes.length === 0)
  ) {
    return {
      authorized: true,
      status: 200,
      scope: {
        companyId: target.companyId,
        brandCode: normalizedTargetBrand,
      },
    };
  }

  if (normalizedTargetBrand !== null) {
    const normalizedAllowed = new Set<HoldingBrandCodeValue>();
    for (const code of actor.allowedBrandCodes ?? []) {
      const normalized = normalizeBrandCode(code);
      if (normalized !== null) {
        normalizedAllowed.add(normalized);
      }
    }

    if (!normalizedAllowed.has(normalizedTargetBrand)) {
      logTelemetry(
        "SECURITY",
        "brand_scope.cross_brand_idor",
        "Cross-brand IDOR attempt blocked",
        {
          userId: actor.userId,
          role: actor.role,
          actorCompanyId: actor.companyId,
          resourceType: target.resourceType ?? "UNKNOWN",
        }
      );
      return {
        authorized: false,
        status: 403,
        code: "CROSS_BRAND_IDOR",
        error:
          "Accès refusé: violation d'isolation inter-marques (Zero-Trust). / انتهاك عزل العلامات التجارية.",
      };
    }
  }

  return {
    authorized: true,
    status: 200,
    scope: {
      companyId: target.companyId,
      brandCode: normalizedTargetBrand,
    },
  };
}

/**
 * Database-backed helper to verify access to a specific Brand record by ID
 * without leaking whether a cross-tenant brand ID exists.
 */
export async function verifyBrandRecordScope(
  actor: BrandScopeActor,
  brandId: string
): Promise<BrandScopeAccessResult> {
  const brand = await prisma.brand.findUnique({
    where: { id: brandId },
    select: {
      id: true,
      companyId: true,
      code: true,
    },
  });

  if (!brand) {
    return {
      authorized: false,
      status: 403,
      code: "CROSS_BRAND_IDOR",
      error:
        "Accès refusé: violation d'isolation inter-marques (Zero-Trust). / انتهاك عزل العلامات التجارية.",
    };
  }

  return assertBrandScopeAccess(actor, {
    companyId: brand.companyId,
    brandCode: brand.code,
    brandId: brand.id,
    resourceType: "Brand",
    resourceId: brand.id,
  });
}
