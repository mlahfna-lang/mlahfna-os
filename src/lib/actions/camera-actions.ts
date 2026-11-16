"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

// ============================================================================
// TYPES & SCHEMAS
// ============================================================================

export const CameraTypeEnum = z.enum(["USB_WEBCAM", "IP_CAMERA", "RTSP_STREAM"]);
export type CameraType = z.infer<typeof CameraTypeEnum>;

export const CameraInputSchema = z
  .object({
    name: z.string().min(2, "Le nom de la caméra doit comporter au moins 2 caractères"),
    location: z.string().min(2, "L'emplacement est obligatoire"),
    type: CameraTypeEnum,
    ipAddress: z.string().optional().nullable(),
    port: z.coerce.number().int().positive().max(65535).optional().nullable(),
    username: z.string().optional().nullable(),
    password: z.string().optional().nullable(),
    streamUrl: z.string().optional().nullable(),
    isActive: z.boolean().default(true),
  })
  .refine(
    (data) => {
      if (data.type === "IP_CAMERA") {
        return !!data.ipAddress && data.ipAddress.trim().length > 0;
      }
      if (data.type === "RTSP_STREAM") {
        return !!data.streamUrl && data.streamUrl.trim().length > 0;
      }
      return true;
    },
    {
      message: "Adresse IP requise pour les caméras IP, et URL de flux requise pour RTSP.",
      path: ["streamUrl"],
    }
  );

export type CameraInput = z.infer<typeof CameraInputSchema>;

export const UpdateCameraSchema = z.object({
  id: z.string().uuid("ID de caméra invalide"),
  name: z.string().min(2).optional(),
  location: z.string().min(2).optional(),
  type: CameraTypeEnum.optional(),
  ipAddress: z.string().optional().nullable(),
  port: z.coerce.number().int().positive().max(65535).optional().nullable(),
  username: z.string().optional().nullable(),
  password: z.string().optional().nullable(),
  streamUrl: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
});

export type UpdateCameraInput = z.infer<typeof UpdateCameraSchema>;

export interface CameraRecord {
  id: string;
  name: string;
  location: string;
  type: CameraType;
  ipAddress: string | null;
  port: number | null;
  username: string | null;
  password?: string | null;
  streamUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ActionResponse<T> =
  | { success: true; data: T; message?: string }
  | { success: false; error: string };

// ============================================================================
// SEED DATA HELPER (Moroccan Warehouses)
// ============================================================================

const DEFAULT_SEEDED_CAMERAS: Array<{
  name: string;
  location: string;
  type: CameraType;
  ipAddress: string | null;
  port: number | null;
  username: string | null;
  streamUrl: string | null;
  isActive: boolean;
}> = [
  {
    name: "Quai de Déchargement #1 - Hub Sud",
    location: "Laâyoune Logistics Hub",
    type: "IP_CAMERA",
    ipAddress: "192.168.10.142",
    port: 554,
    username: "admin_laayoune",
    streamUrl: "rtsp://admin:secured@192.168.10.142:554/ch0/main",
    isActive: true,
  },
  {
    name: "Atelier Tissage & Contrôle Qualité Mlahfa",
    location: "Marrakech Guéliz Workshop",
    type: "RTSP_STREAM",
    ipAddress: null,
    port: null,
    username: "operator_kech",
    streamUrl: "rtsp://live.mlahfna.ma:8554/workshop-marrakech/cam02",
    isActive: true,
  },
  {
    name: "Poste Scanner Expédition & Emballage",
    location: "Casablanca Anfa Crossdock",
    type: "USB_WEBCAM",
    ipAddress: null,
    port: null,
    username: null,
    streamUrl: null,
    isActive: true,
  },
  {
    name: "Portail Entrée Camions & Pesée",
    location: "Tanger Malabata Warehouse",
    type: "IP_CAMERA",
    ipAddress: "192.168.20.105",
    port: 554,
    username: "security_tng",
    streamUrl: "rtsp://admin:pass@192.168.20.105:554/h264/ch1/main",
    isActive: false,
  },
];

// ============================================================================
// SERVER ACTIONS
// ============================================================================

/**
 * 1. Add a new camera to the database with Zod validation
 */
export async function addCamera(
  rawData: unknown
): Promise<ActionResponse<CameraRecord>> {
  try {
    const parseResult = CameraInputSchema.safeParse(rawData);
    if (!parseResult.success) {
      const issue = parseResult.error.issues[0];
      return {
        success: false,
        error: issue ? `${issue.path.join(".")}: ${issue.message}` : "Données de caméra invalides",
      };
    }

    const val = parseResult.data;

    // Build synthesized streamUrl if IP camera provides credentials & IP but no custom streamUrl
    let finalStreamUrl = val.streamUrl;
    if (val.type === "IP_CAMERA" && !finalStreamUrl && val.ipAddress) {
      const creds = val.username
        ? `${encodeURIComponent(val.username)}:${encodeURIComponent(val.password || "")}@`
        : "";
      const portPart = val.port ? `:${val.port}` : ":554";
      finalStreamUrl = `rtsp://${creds}${val.ipAddress}${portPart}/live/stream1`;
    }

    const created = await prisma.camera.create({
      data: {
        name: val.name.trim(),
        location: val.location.trim(),
        type: val.type,
        ipAddress: val.ipAddress?.trim() || null,
        port: val.port || null,
        username: val.username?.trim() || null,
        password: val.password?.trim() || null,
        streamUrl: finalStreamUrl?.trim() || null,
        isActive: val.isActive ?? true,
      },
    });

    revalidatePath("/cameras");

    return {
      success: true,
      data: {
        id: created.id,
        name: created.name,
        location: created.location,
        type: created.type as CameraType,
        ipAddress: created.ipAddress,
        port: created.port,
        username: created.username,
        streamUrl: created.streamUrl,
        isActive: created.isActive,
        createdAt: created.createdAt.toISOString(),
        updatedAt: created.updatedAt.toISOString(),
      },
      message: `Caméra "${created.name}" configurée avec succès`,
    };
  } catch (error) {
    console.error("[addCamera] Failed to add camera:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erreur interne lors de la création de la caméra",
    };
  }
}

/**
 * 2. Fetch all cameras with optional location filter
 */
export async function getCameras(
  location?: string
): Promise<ActionResponse<CameraRecord[]>> {
  try {
    // If DB has 0 cameras, automatically seed initial Moroccan warehouse cameras
    const count = await prisma.camera.count();
    if (count === 0) {
      await prisma.camera.createMany({
        data: DEFAULT_SEEDED_CAMERAS,
      });
    }

    const cameras = await prisma.camera.findMany({
      where: location && location.trim() !== "ALL"
        ? { location: { contains: location.trim(), mode: "insensitive" } }
        : undefined,
      orderBy: { createdAt: "desc" },
    });

    const sanitized: CameraRecord[] = cameras.map((c) => ({
      id: c.id,
      name: c.name,
      location: c.location,
      type: c.type as CameraType,
      ipAddress: c.ipAddress,
      port: c.port,
      username: c.username,
      // Stream URL is exposed, but password is kept masked for security
      streamUrl: c.streamUrl,
      isActive: c.isActive,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    }));

    return {
      success: true,
      data: sanitized,
    };
  } catch (error) {
    console.error("[getCameras] Failed to fetch cameras:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Impossible de charger les caméras",
    };
  }
}

/**
 * 3. Delete camera by ID
 */
export async function deleteCamera(
  id: string
): Promise<ActionResponse<{ id: string }>> {
  try {
    const idSchema = z.string().uuid("ID de caméra invalide");
    const parsedId = idSchema.safeParse(id);
    if (!parsedId.success) {
      return { success: false, error: "Identifiant de caméra invalide" };
    }

    const existing = await prisma.camera.findUnique({
      where: { id: parsedId.data },
    });

    if (!existing) {
      return { success: false, error: "Caméra introuvable" };
    }

    await prisma.camera.delete({
      where: { id: parsedId.data },
    });

    revalidatePath("/cameras");

    return {
      success: true,
      data: { id: parsedId.data },
      message: `Caméra "${existing.name}" supprimée avec succès`,
    };
  } catch (error) {
    console.error("[deleteCamera] Failed to delete camera:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erreur lors de la suppression de la caméra",
    };
  }
}

/**
 * 4. Toggle camera active status (online / offline)
 */
export async function toggleCameraStatus(
  id: string,
  isActive: boolean
): Promise<ActionResponse<{ id: string; isActive: boolean }>> {
  try {
    const parsed = z
      .object({
        id: z.string().uuid("ID de caméra invalide"),
        isActive: z.boolean(),
      })
      .safeParse({ id, isActive });

    if (!parsed.success) {
      return { success: false, error: "Paramètres de statut invalides" };
    }

    const updated = await prisma.camera.update({
      where: { id: parsed.data.id },
      data: { isActive: parsed.data.isActive },
    });

    revalidatePath("/cameras");

    return {
      success: true,
      data: { id: updated.id, isActive: updated.isActive },
      message: `Caméra "${updated.name}" est maintenant ${updated.isActive ? "en ligne" : "hors ligne"}`,
    };
  } catch (error) {
    console.error("[toggleCameraStatus] Failed to toggle camera:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Impossible de modifier le statut de la caméra",
    };
  }
}

/**
 * 5. Update existing camera details
 */
export async function updateCamera(
  rawData: unknown
): Promise<ActionResponse<CameraRecord>> {
  try {
    const parsed = UpdateCameraSchema.safeParse(rawData);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Données de mise à jour invalides",
      };
    }

    const { id, ...data } = parsed.data;

    const existing = await prisma.camera.findUnique({ where: { id } });
    if (!existing) {
      return { success: false, error: "Caméra introuvable" };
    }

    const updated = await prisma.camera.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name.trim() }),
        ...(data.location !== undefined && { location: data.location.trim() }),
        ...(data.type !== undefined && { type: data.type }),
        ...(data.ipAddress !== undefined && { ipAddress: data.ipAddress?.trim() || null }),
        ...(data.port !== undefined && { port: data.port || null }),
        ...(data.username !== undefined && { username: data.username?.trim() || null }),
        ...(data.password !== undefined && { password: data.password?.trim() || null }),
        ...(data.streamUrl !== undefined && { streamUrl: data.streamUrl?.trim() || null }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
      },
    });

    revalidatePath("/cameras");

    return {
      success: true,
      data: {
        id: updated.id,
        name: updated.name,
        location: updated.location,
        type: updated.type as CameraType,
        ipAddress: updated.ipAddress,
        port: updated.port,
        username: updated.username,
        streamUrl: updated.streamUrl,
        isActive: updated.isActive,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
      message: `Caméra "${updated.name}" mise à jour avec succès`,
    };
  } catch (error) {
    console.error("[updateCamera] Failed to update camera:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erreur lors de la mise à jour de la caméra",
    };
  }
}
