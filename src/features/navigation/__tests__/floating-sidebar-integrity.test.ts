import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    brand: {
      findFirst: vi.fn().mockResolvedValue(null),
      findMany: vi.fn().mockResolvedValue([]),
    },
  },
}));

import { GET as getVcard } from "@/app/api/vcard/[slug]/route";
import { assertBrandScopeAccess } from "@/lib/security/brand-scope-guard";
import { maskMoroccanPhone } from "@/lib/security/pii-masker";
import {
  HOLDING_BRANDS,
  evaluateTextilePricingTier,
  canTransitionCodState,
  validateInvestorSharesSum,
  OmnichannelLeadCaptureSchema,
} from "@/features/holding/contracts";

const ROOT_DIR = process.cwd();
const APP_DIR = path.join(ROOT_DIR, "src", "app");
const SIDEBAR_PATH = path.join(
  ROOT_DIR,
  "src",
  "components",
  "layout",
  "FloatingSidebar.tsx"
);

function collectAppRoutes(dir: string, acc: string[] = []): string[] {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectAppRoutes(full, acc);
    } else if (entry.isFile() && entry.name === "page.tsx") {
      const rel = path.relative(APP_DIR, dir).replace(/\\/g, "/");
      const segments = rel
        .split("/")
        .filter((s) => s.length > 0 && !(s.startsWith("(") && s.endsWith(")")));
      acc.push(`/${segments.join("/")}`);
    }
  }
  return acc;
}

function matchesAppRoute(href: string, routes: string[]): boolean {
  const clean = href.split("?")[0].replace(/\/+$/, "") || "/";
  if (routes.includes(clean)) return true;
  const hrefParts = clean.split("/").filter(Boolean);
  return routes.some((route) => {
    const routeParts = route.split("/").filter(Boolean);
    if (routeParts.length !== hrefParts.length) return false;
    return routeParts.every(
      (part, i) =>
        (part.startsWith("[") && part.endsWith("]")) || part === hrefParts[i]
    );
  });
}

describe("Full-Squad 94-Route Integrity, Real-World Logic & Security Gate", () => {
  it("resolves EVERY href in FloatingSidebar.tsx to a real App Router page (zero 404s)", () => {
    const sidebarSource = fs.readFileSync(SIDEBAR_PATH, "utf8");
    const routes = collectAppRoutes(APP_DIR);
    const hrefMatches = [...sidebarSource.matchAll(/href:\s*"(\/[^"]+)"/g)].map(
      (m) => m[1]
    );
    expect(hrefMatches.length).toBeGreaterThanOrEqual(40);
    const missing = hrefMatches.filter((href) => !matchesAppRoute(href, routes));
    expect(missing).toEqual([]);
  });

  it("enforces strict separation between Sourcing (التوريد) and Usine (المصنع) with zero cross-contamination", () => {
    const sidebarSource = fs.readFileSync(SIDEBAR_PATH, "utf8");
    const requiredLabels = [
      "لوحة القيادة",
      "الاستيراد والحاويات",
      "المصنع (Usine)",
      "المخزون والباركود",
      "خزانة الحاويات (5 أدراج)",
      "ورشة النسيج والمصنع",
      "الكتالوج والمنتجات",
      "الستوك والجرد EAN-13",
    ];
    for (const label of requiredLabels) {
      expect(sidebarSource).toContain(`ar: "${label}"`);
    }

    // Ensure Sourcing (supply-chain) block does NOT contain Factory/Usine routes
    const sourcingStart = sidebarSource.indexOf('id: "supply-chain"');
    const usineStart = sidebarSource.indexOf('id: "usine-factory"');
    expect(sourcingStart).toBeGreaterThan(-1);
    expect(usineStart).toBeGreaterThan(sourcingStart);
    const sourcingBlock = sidebarSource.slice(sourcingStart, usineStart);
    expect(sourcingBlock).not.toContain("/manufacturing");
    expect(sourcingBlock).not.toContain("/usine");
    expect(sourcingBlock).not.toContain("/factory-roi");
  });

  it("serves valid RFC 6350 .vcf vCard for all 7 brands and 404 for unknown slug", async () => {
    const slugs = ["mlahfna", "muqam", "dou", "sabr", "le-reem", "arzi", "cervid"];
    for (const slug of slugs) {
      const res = await getVcard(
        new Request(`http://localhost:3000/api/vcard/${slug}`),
        { params: Promise.resolve({ slug }) }
      );
      expect(res.status).toBe(200);
      const body = await res.text();
      expect(body).toContain("BEGIN:VCARD");
      expect(body).toContain("END:VCARD");
      if (slug === "dou") expect(body).toContain("DÔU");
    }
    const invalid = await getVcard(
      new Request("http://localhost:3000/api/vcard/unknown-brand"),
      { params: Promise.resolve({ slug: "unknown-brand" }) }
    );
    expect(invalid.status).toBe(404);
  });

  it("enforces 7 holding brands, 3-tier textile pricing, COD FSM, 6-field lead capture & 100% investor split", () => {
    expect(HOLDING_BRANDS).toHaveLength(7);
    expect(
      evaluateTextilePricingTier({
        quantity: 9,
        retailPriceMad: 350,
        wholesalePriceMad: 260,
        factoryRollPriceMad: 210,
      }).tier
    ).toBe("RETAIL");
    expect(
      evaluateTextilePricingTier({
        quantity: 10,
        retailPriceMad: 350,
        wholesalePriceMad: 260,
        factoryRollPriceMad: 210,
      }).tier
    ).toBe("WHOLESALE");
    expect(
      evaluateTextilePricingTier({
        quantity: 5,
        isRollOrder: true,
        retailPriceMad: 350,
        wholesalePriceMad: 260,
        factoryRollPriceMad: 210,
      }).tier
    ).toBe("FACTORY_ROLL");

    expect(canTransitionCodState("PENDING_CONFIRMATION", "CONFIRMED_BY_WIDAD")).toBe(true);
    expect(canTransitionCodState("RTO_RETURNED", "DELIVERED_COLLECTED")).toBe(false);

    expect(
      validateInvestorSharesSum([
        { investorId: "1", investorName: "MLAHFNA", investmentMad: 500000, sharePercentage: 50 },
        { investorId: "2", investorName: "Partner A", investmentMad: 300000, sharePercentage: 30 },
        { investorId: "3", investorName: "Partner B", investmentMad: 200000, sharePercentage: 20 },
      ]).valid
    ).toBe(true);

    expect(
      validateInvestorSharesSum([
        { investorId: "1", investorName: "MLAHFNA", investmentMad: 500000, sharePercentage: 60 },
      ]).valid
    ).toBe(false);

    const parsed = OmnichannelLeadCaptureSchema.safeParse({
      idempotencyKey: "wa-lead-2026-0001",
      brandCode: "DOU",
      source: "WHATSAPP",
      fullName: "Fatima Zahra El Mansouri",
      phone: "+212661234567",
      city: "Laayoune",
      addressQuartier: "Hay Al Qods, Bloc B N°14",
      preferredDeliveryDate: "2026-11-25",
      preferredTimeSlot: "AFTERNOON_14_18",
      items: [{ sku: "DOU-SILK-450", quantity: 2, unitPriceMad: 350 }],
    });
    expect(parsed.success).toBe(true);
  });

  it("enforces Zero-Trust Brand Scope Guard (403 IDOR) and Moroccan Law 09-08 PII masking", () => {
    const blocked = assertBrandScopeAccess(
      {
        userId: "u-1",
        role: "BRAND_MANAGER",
        companyId: "comp-mlahfna",
        allowedBrands: ["MUQAM"],
      },
      { companyId: "comp-mlahfna", brandCode: "MLAHFNA" }
    );
    expect(blocked.authorized).toBe(false);
    if (!blocked.authorized) expect(blocked.status).toBe(403);

    expect(maskMoroccanPhone("+212661234567")).not.toContain("661234");
  });
});
