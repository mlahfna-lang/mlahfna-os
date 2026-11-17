import { z } from "zod";
import { mapOzonStatus, type OzonStatusMeta } from "./status-mapper";

const OZON_BASE_URL =
  process.env.OZON_API_BASE_URL || "https://api.ozonexpress.ma/customers";

function getOzonCredentials() {
  const customerId = process.env.OZON_CUSTOMER_ID || "";
  const apiKey = process.env.OZON_API_KEY || "";
  return {
    customerId,
    apiKey,
    isLive: Boolean(customerId && apiKey),
  };
}

/**
 * Exponential backoff retry helper for Ozon Express API resilience.
 */
async function withExponentialBackoff<T>(
  operation: () => Promise<T>,
  maxRetries = 3,
  baseDelayMs = 400
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (err) {
      lastError = err;
      if (attempt === maxRetries) break;
      const jitter = Math.floor(Math.random() * 120);
      const delay = baseDelayMs * Math.pow(2, attempt) + jitter;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw lastError;
}

export const addParcelInputSchema = z.object({
  receiver: z.string().min(2),
  phone: z.string().min(8),
  city: z.string().min(2),
  address: z.string().min(4),
  price: z.number().nonnegative(),
  note: z.string().optional(),
  items: z
    .array(
      z.object({
        sku: z.string().min(1),
        name: z.string().min(1),
        qty: z.number().int().positive(),
      })
    )
    .min(1),
});

export type AddParcelInput = z.infer<typeof addParcelInputSchema>;

export interface AddParcelResult {
  trackingNumber: string;
  ozonStatus: OzonStatusMeta;
  mode: "LIVE" | "SANDBOX_SIMULATION";
  deductedItems: Array<{ sku: string; qty: number }>;
}

/**
 * Module A: Automated Parcel Dispatch (`add-parcel` via multipart/form-data)
 */
export async function addOzonParcel(input: AddParcelInput): Promise<AddParcelResult> {
  const parsed = addParcelInputSchema.parse(input);
  const { customerId, apiKey, isLive } = getOzonCredentials();

  const formData = new FormData();
  formData.append("parcel-receiver", parsed.receiver);
  formData.append("parcel-phone", parsed.phone);
  formData.append("parcel-city", parsed.city);
  formData.append("parcel-address", parsed.address);
  formData.append("parcel-price", String(parsed.price));
  formData.append("parcel-stock", "1");
  if (parsed.note) {
    formData.append("parcel-note", parsed.note);
  }
  formData.append(
    "parcel-products",
    JSON.stringify(
      parsed.items.map((item) => ({
        ref: item.sku,
        name: item.name,
        qte: item.qty,
      }))
    )
  );

  if (!isLive) {
    const simulatedCode = `OZN-MLH-${Math.floor(100000 + Math.random() * 899999)}`;
    return {
      trackingNumber: simulatedCode,
      ozonStatus: mapOzonStatus("NEW_PARCEL"),
      mode: "SANDBOX_SIMULATION",
      deductedItems: parsed.items.map((i) => ({ sku: i.sku, qty: i.qty })),
    };
  }

  return withExponentialBackoff(async () => {
    const endpoint = `${OZON_BASE_URL}/${customerId}/${apiKey}/add-parcel`;
    const res = await fetch(endpoint, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      throw new Error(`Ozon add-parcel HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      "TRACKING-NUMBER"?: string;
      TRACKING_NUMBER?: string;
      MESSAGE?: string;
    };

    const trackingNumber =
      data["TRACKING-NUMBER"] ||
      data.TRACKING_NUMBER ||
      `OZN-${Date.now()}`;

    return {
      trackingNumber,
      ozonStatus: mapOzonStatus("NEW_PARCEL"),
      mode: "LIVE",
      deductedItems: parsed.items.map((i) => ({ sku: i.sku, qty: i.qty })),
    };
  });
}

export interface TrackingStatusItem {
  trackingNumber: string;
  ozonStatus: OzonStatusMeta;
  situation: string;
  updatedAt: string;
  mode: "LIVE" | "SANDBOX_SIMULATION";
}

/**
 * Module B1: Single Parcel Info (`parcel-info`)
 */
export async function getOzonParcelInfo(trackingNumber: string): Promise<TrackingStatusItem> {
  const { customerId, apiKey, isLive } = getOzonCredentials();

  if (!isLive) {
    return {
      trackingNumber,
      ozonStatus: mapOzonStatus("IN_PROGRESS"),
      situation: "En cours de livraison vers hub régional",
      updatedAt: new Date().toISOString(),
      mode: "SANDBOX_SIMULATION",
    };
  }

  return withExponentialBackoff(async () => {
    const formData = new FormData();
    formData.append("tracking-number", trackingNumber);

    const endpoint = `${OZON_BASE_URL}/${customerId}/${apiKey}/parcel-info`;
    const res = await fetch(endpoint, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      throw new Error(`Ozon parcel-info HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      STATUT?: string;
      STATUS?: string;
      SITUATION?: string;
    };

    return {
      trackingNumber,
      ozonStatus: mapOzonStatus(data.STATUT || data.STATUS || "IN_PROGRESS"),
      situation: data.SITUATION || "Synchronisé via Ozon API",
      updatedAt: new Date().toISOString(),
      mode: "LIVE",
    };
  });
}

/**
 * Module B2: Bulk JSON Tracking (`tracking` with `"tracking-number": [...]`)
 */
export async function trackOzonParcelsBulk(
  trackingNumbers: string[]
): Promise<TrackingStatusItem[]> {
  if (trackingNumbers.length === 0) return [];
  const { customerId, apiKey, isLive } = getOzonCredentials();

  if (!isLive) {
    const sampleStatuses = [
      "DELIVERED",
      "IN_PROGRESS",
      "SENT_TO_AGENCY",
      "POSTPONED",
      "PAID",
      "RETURNED",
    ];
    return trackingNumbers.map((code, idx) => {
      const codeStatus = sampleStatuses[idx % sampleStatuses.length];
      return {
        trackingNumber: code,
        ozonStatus: mapOzonStatus(codeStatus),
        situation: `Synchronisation Lot (${codeStatus})`,
        updatedAt: new Date().toISOString(),
        mode: "SANDBOX_SIMULATION",
      };
    });
  }

  return withExponentialBackoff(async () => {
    const endpoint = `${OZON_BASE_URL}/${customerId}/${apiKey}/tracking`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ "tracking-number": trackingNumbers }),
    });

    if (!res.ok) {
      throw new Error(`Ozon bulk tracking HTTP ${res.status}`);
    }

    const payload = (await res.json()) as Record<
      string,
      { STATUT?: string; STATUS?: string; SITUATION?: string }
    >;

    return trackingNumbers.map((code) => {
      const entry = payload[code];
      return {
        trackingNumber: code,
        ozonStatus: mapOzonStatus(entry?.STATUT || entry?.STATUS || "IN_PROGRESS"),
        situation: entry?.SITUATION || "Synchronisé",
        updatedAt: new Date().toISOString(),
        mode: "LIVE",
      };
    });
  });
}

export interface DeliveryNotePdfLinks {
  ref: string;
  standardPdfUrl: string;
  a4TicketsPdfUrl: string;
  thermal10x10PdfUrl: string;
  parcelCount: number;
  mode: "LIVE" | "SANDBOX_SIMULATION";
}

/**
 * Module C: 4-Step Bon de Livraison (BL) Automation Workflow
 * Step 1: add-delivery-note -> Ref
 * Step 2: add-parcel-to-delivery-note (Ref + Codes[])
 * Step 3: save-delivery-note
 * Step 4: Generate Standard PDF, A4 Tickets, and 10x10cm Tickets URLs
 */
export async function executeFourStepBlWorkflow(
  codes: string[]
): Promise<DeliveryNotePdfLinks> {
  if (codes.length === 0) {
    throw new Error("Au moins un code tracking est requis pour générer le BL.");
  }

  const { customerId, apiKey, isLive } = getOzonCredentials();

  if (!isLive) {
    const simRef = `BL-MLH-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(100 + Math.random() * 899)}`;
    return {
      ref: simRef,
      standardPdfUrl: `/api/ozon/bl-preview?ref=${encodeURIComponent(simRef)}&format=standard`,
      a4TicketsPdfUrl: `/api/ozon/bl-preview?ref=${encodeURIComponent(simRef)}&format=a4`,
      thermal10x10PdfUrl: `/api/ozon/bl-preview?ref=${encodeURIComponent(simRef)}&format=10x10`,
      parcelCount: codes.length,
      mode: "SANDBOX_SIMULATION",
    };
  }

  // Step 1: Create BL -> Get Ref
  const ref = await withExponentialBackoff(async () => {
    const res = await fetch(`${OZON_BASE_URL}/${customerId}/${apiKey}/add-delivery-note`, {
      method: "POST",
    });
    if (!res.ok) throw new Error(`Ozon add-delivery-note HTTP ${res.status}`);
    const data = (await res.json()) as { REF?: string; ref?: string };
    const createdRef = data.REF || data.ref;
    if (!createdRef) throw new Error("Ozon add-delivery-note did not return REF");
    return createdRef;
  });

  // Step 2: Add Parcels (Ref + Codes[])
  await withExponentialBackoff(async () => {
    const formData = new FormData();
    formData.append("Ref", ref);
    codes.forEach((code) => formData.append("Codes[]", code));

    const res = await fetch(
      `${OZON_BASE_URL}/${customerId}/${apiKey}/add-parcel-to-delivery-note`,
      { method: "POST", body: formData }
    );
    if (!res.ok) throw new Error(`Ozon add-parcel-to-delivery-note HTTP ${res.status}`);
  });

  // Step 3: Save BL
  await withExponentialBackoff(async () => {
    const formData = new FormData();
    formData.append("Ref", ref);

    const res = await fetch(
      `${OZON_BASE_URL}/${customerId}/${apiKey}/save-delivery-note`,
      { method: "POST", body: formData }
    );
    if (!res.ok) throw new Error(`Ozon save-delivery-note HTTP ${res.status}`);
  });

  // Step 4: Direct PDF Download Links
  const pdfBase = `https://client.ozonexpress.ma/pdf-delivery-note`;
  return {
    ref,
    standardPdfUrl: `${pdfBase}?Ref=${encodeURIComponent(ref)}&type=standard`,
    a4TicketsPdfUrl: `${pdfBase}?Ref=${encodeURIComponent(ref)}&type=a4`,
    thermal10x10PdfUrl: `${pdfBase}?Ref=${encodeURIComponent(ref)}&type=10x10`,
    parcelCount: codes.length,
    mode: "LIVE",
  };
}
