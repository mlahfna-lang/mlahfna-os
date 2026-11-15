import { z } from "zod";

export const MaterialCategorySchema = z.enum([
  "COTTON",
  "YARN",
  "CARTON",
  "DYE",
  "FABRIC",
]);
export type MaterialCategoryType = z.infer<typeof MaterialCategorySchema>;

export const TraceabilityStageSchema = z.enum([
  "RAW_MATERIAL_INTAKE",
  "SPINNING_WEAVING",
  "QUALITY_ASSURANCE",
  "PACKAGING_CARTON",
  "WAREHOUSE_STORAGE",
  "CONTAINER_TRANSIT",
  "STORE_DELIVERY",
  "CLIENT_HANDOVER",
  "POST_SALE_RETURN",
]);
export type TraceabilityStageType = z.infer<typeof TraceabilityStageSchema>;

export const CreateBatchInputSchema = z.object({
  batchCode: z
    .string()
    .trim()
    .min(4, "رمز الدفعة يجب أن لا يقل عن 4 أحرف")
    .max(40)
    .regex(/^[A-Z0-9-]+$/, "رمز الدفعة يقبل الحروف الكبيرة والأرقام والشرطات فقط"),
  materialCategory: MaterialCategorySchema,
  materialName: z.string().trim().min(2).max(120),
  supplierName: z.string().trim().min(2).max(120),
  originRegion: z.string().trim().min(2).max(120),
  quantity: z.number().positive("الكمية يجب أن تكون أكبر من الصفر").max(1_000_000),
  unit: z.enum(["KG", "BALE", "CONE", "BOX", "METER"]).default("KG"),
  destinationClient: z.string().trim().max(120).optional(),
});
export type CreateBatchInput = z.infer<typeof CreateBatchInputSchema>;

export const AdvanceBatchStageInputSchema = z.object({
  batchId: z.string().min(1),
  nextStage: TraceabilityStageSchema,
  locationName: z.string().trim().min(2).max(120),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  temperatureC: z.number().min(-40).max(85).default(22.5),
  humidityPct: z.number().min(0).max(100).default(48.0),
  notes: z.string().trim().max(500).optional(),
});
export type AdvanceBatchStageInput = z.infer<typeof AdvanceBatchStageInputSchema>;

export const CreateReturnRequestInputSchema = z.object({
  batchId: z.string().min(1),
  clientName: z.string().trim().min(2).max(120),
  reason: z.string().trim().min(5).max(400),
  refundAmountMad: z.number().nonnegative().max(10_000_000),
});
export type CreateReturnRequestInput = z.infer<typeof CreateReturnRequestInputSchema>;

export function computeQuantumChainHash(payload: {
  previousHash: string;
  batchCode: string;
  stage: string;
  locationName: string;
  timestampIso: string;
}): string {
  const raw = `${payload.previousHash}|${payload.batchCode}|${payload.stage}|${payload.locationName}|${payload.timestampIso}`;
  let h1 = 0xdeadbeef ^ raw.length;
  let h2 = 0x41c6ce57 ^ raw.length;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const hex1 = (h1 >>> 0).toString(16).padStart(8, "0");
  const hex2 = (h2 >>> 0).toString(16).padStart(8, "0");
  return `0xQTM_${hex1}${hex2}_${raw.length.toString(16).padStart(4, "0")}`;
}
