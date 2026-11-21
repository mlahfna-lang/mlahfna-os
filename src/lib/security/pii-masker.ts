import type { Prisma } from "@/generated/prisma/client";

/**
 * Moroccan Law 09-08 (CNDP) PII Masking & Log Sanitization Utilities.
 * Ensures personal phone numbers, street addresses, national IDs, and
 * credentials are never written in cleartext to logs, telemetry, or webhook stores.
 */

const SECRET_KEY_PATTERN =
  /password|passwd|secret|token|authorization|apikey|api_key|signature|hmac|cookie|hash|pin|privatekey|private_key/i;

const PHONE_KEY_PATTERN =
  /phone|mobile|tel|telephone|whatsapp|gsm|msisdn|senderPhone|recipientPhone|customerPhone/i;

const ADDRESS_KEY_PATTERN =
  /address|adresse|street|rue|quartier|shippingAddress|deliveryAddress|billingAddress/i;

const EMAIL_KEY_PATTERN = /email|e_mail|mail/i;

const NATIONAL_ID_KEY_PATTERN = /cin|cnie|passport|rib|iban|cardNumber|cvv|ssn/i;

const INLINE_MOROCCAN_PHONE_REGEX =
  /(?:\+212|00212|0)[\s.-]?[5-7](?:[\s.-]?\d){8}/g;

const MOROCCAN_PHONE_LOOKALIKE_REGEX =
  /^(?:\+212|00212|212|0)[\s.-]?[5-7](?:[\s.-]?\d){8}$/;

/**
 * Masks a Moroccan phone number (e.g., +212661234567 -> +2126******67, 0661234567 -> 06******67)
 * in compliance with Moroccan Law 09-08.
 */
export function maskMoroccanPhone(rawPhone: string): string {
  const trimmed = rawPhone.trim();
  if (trimmed.length === 0) {
    return "[REDACTED_PHONE]";
  }

  const compact = trimmed.replace(/[\s.-]/g, "");

  if (compact.startsWith("+212") && compact.length >= 13) {
    const prefix = compact.slice(0, 5); // e.g., +2126
    const suffix = compact.slice(-2);
    const maskedLen = Math.max(4, compact.length - prefix.length - suffix.length);
    return `${prefix}${"*".repeat(maskedLen)}${suffix}`;
  }

  if (compact.startsWith("00212") && compact.length >= 14) {
    const prefix = compact.slice(0, 6); // e.g., 002126
    const suffix = compact.slice(-2);
    const maskedLen = Math.max(4, compact.length - prefix.length - suffix.length);
    return `${prefix}${"*".repeat(maskedLen)}${suffix}`;
  }

  if (compact.startsWith("212") && compact.length >= 12) {
    const prefix = compact.slice(0, 4); // e.g., 2126
    const suffix = compact.slice(-2);
    const maskedLen = Math.max(4, compact.length - prefix.length - suffix.length);
    return `${prefix}${"*".repeat(maskedLen)}${suffix}`;
  }

  if (compact.startsWith("0") && compact.length >= 10) {
    const prefix = compact.slice(0, 2); // e.g., 06
    const suffix = compact.slice(-2);
    const maskedLen = Math.max(4, compact.length - prefix.length - suffix.length);
    return `${prefix}${"*".repeat(maskedLen)}${suffix}`;
  }

  // Fallback for non-standard phone formats: keep at most last 2 digits
  if (compact.length <= 4) {
    return "****";
  }
  const suffix = compact.slice(-2);
  return `${"*".repeat(compact.length - 2)}${suffix}`;
}

/**
 * Masks a street address while optionally preserving only the city segment
 * (the last comma-separated component) for operational diagnostics without exposing residence PII.
 */
export function maskStreetAddress(rawAddress: string): string {
  const trimmed = rawAddress.trim();
  if (trimmed.length === 0) {
    return "[REDACTED_ADDRESS]";
  }

  const segments = trimmed
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.length > 0);

  if (segments.length >= 2) {
    const citySegment = segments[segments.length - 1];
    // Ensure city segment does not contain street/house numbers
    const sanitizedCity = citySegment.replace(/\d+/g, "*").trim();
    return sanitizedCity.length > 0
      ? `[REDACTED_STREET], ${sanitizedCity}`
      : "[REDACTED_ADDRESS]";
  }

  return "[REDACTED_ADDRESS]";
}

function maskEmail(rawEmail: string): string {
  const trimmed = rawEmail.trim();
  const atIndex = trimmed.indexOf("@");
  if (atIndex <= 0 || atIndex === trimmed.length - 1) {
    return "[REDACTED_EMAIL]";
  }
  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);
  const visible = local.slice(0, 1);
  return `${visible}***@${domain}`;
}

function maskInlinePhonesInText(text: string): string {
  return text.replace(INLINE_MOROCCAN_PHONE_REGEX, (match) =>
    maskMoroccanPhone(match)
  );
}

function sanitizeValueForKey(
  key: string,
  value: unknown,
  depth: number,
  maxDepth: number
): Prisma.InputJsonValue | null {
  if (SECRET_KEY_PATTERN.test(key)) {
    return "[REDACTED]";
  }

  if (NATIONAL_ID_KEY_PATTERN.test(key)) {
    return "[REDACTED_PII]";
  }

  if (typeof value === "string") {
    if (PHONE_KEY_PATTERN.test(key) || (key.toLowerCase() === "from" && MOROCCAN_PHONE_LOOKALIKE_REGEX.test(value.trim()))) {
      return maskMoroccanPhone(value);
    }
    if (ADDRESS_KEY_PATTERN.test(key)) {
      return maskStreetAddress(value);
    }
    if (EMAIL_KEY_PATTERN.test(key)) {
      return maskEmail(value);
    }
    return maskInlinePhonesInText(value);
  }

  return redactInternal(value, depth, maxDepth);
}

function redactInternal(
  value: unknown,
  depth: number,
  maxDepth: number
): Prisma.InputJsonValue | null {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value === "boolean" || typeof value === "number") {
    return Number.isFinite(value) || typeof value === "boolean" ? value : null;
  }

  if (typeof value === "string") {
    return maskInlinePhonesInText(value);
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (depth >= maxDepth) {
    return "[MAX_DEPTH_REDACTED]";
  }

  if (Array.isArray(value)) {
    return value.map((item) => redactInternal(item, depth + 1, maxDepth));
  }

  if (typeof value === "object") {
    const result: Record<string, Prisma.InputJsonValue | null> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      result[k] = sanitizeValueForKey(k, v, depth + 1, maxDepth);
    }
    return result;
  }

  return "[UNSUPPORTED_TYPE]";
}

/**
 * Recursively clones and redacts secrets and Moroccan Law 09-08 PII
 * (phones, street addresses, CIN/CNIE, RIB/IBAN, emails, tokens) from an arbitrary payload.
 * Returns a JSON-serializable structure safe for Prisma Json columns and structured logs.
 */
export function redactSensitivePayload(
  payload: unknown,
  maxDepth = 8
): Prisma.InputJsonValue {
  const sanitized = redactInternal(payload, 0, maxDepth);
  return sanitized === null ? {} : sanitized;
}
