import { z } from "zod";

export const LabelTypeSchema = z.enum(["CARTON", "ITEM"]);
export type LabelTypeValue = z.infer<typeof LabelTypeSchema>;

export const LabelStatusSchema = z.enum(["UNASSIGNED", "ASSIGNED", "VOIDED"]);
export type LabelStatusValue = z.infer<typeof LabelStatusSchema>;

export const SheetFormatIdSchema = z.enum([
  "AVERY_A4_3X8",
  "AVERY_A4_2X7",
  "THERMAL_50X30",
  "THERMAL_100X150",
]);
export type SheetFormatId = z.infer<typeof SheetFormatIdSchema>;

export const LabelElementTypeSchema = z.enum([
  "COMPANY_LOGO",
  "QR_CODE",
  "BARCODE",
  "PRODUCT_NAME",
  "SERIAL_NUMBER",
]);
export type LabelElementType = z.infer<typeof LabelElementTypeSchema>;

export const GenerateLabelBatchInputSchema = z.object({
  type: LabelTypeSchema,
  quantity: z
    .number()
    .int("الكمية يجب أن تكون عدداً صحيحاً")
    .min(1, "الحد الأدنى للطباعة هو ملصق واحد (1)")
    .max(10000, "الحد الأقصى للدفعة الواحدة هو 10,000 ملصق"),
  sheetFormat: SheetFormatIdSchema.default("AVERY_A4_3X8"),
  productNamePlaceholder: z.string().trim().max(120).optional(),
});
export type GenerateLabelBatchInput = z.infer<typeof GenerateLabelBatchInputSchema>;

export const AssignScannedLabelInputSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, "يرجى مسح أو إدخال رمز الملصق (QR / Barcode)"),
  targetType: z.enum(["PRODUCT", "BATCH", "RAW_MATERIAL", "MANUFACTURING_ORDER"]).default("PRODUCT"),
  productId: z.string().trim().optional(),
  batchId: z.string().trim().optional(),
  rawMaterialId: z.string().trim().optional(),
  manufacturingOrderId: z.string().trim().optional(),
  customProductName: z.string().trim().max(140).optional(),
  locationName: z.string().trim().min(2).max(120).default("المستودع المركزي — الدار البيضاء"),
});
export type AssignScannedLabelInput = z.infer<typeof AssignScannedLabelInputSchema>;
