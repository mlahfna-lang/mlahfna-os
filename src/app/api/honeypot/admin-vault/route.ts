import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "127.0.0.1";
  const userAgent = req.headers.get("user-agent") || "Unknown";
  const timestamp = new Date().toISOString();

  // Log honeypot intrusion attempt to security audit
  console.warn(`[HONEYPOT ALERT] Unauthorized probe detected at /api/honeypot/admin-vault from IP: ${ip}, UA: ${userAgent}`);

  // Return realistic deceptive decoy response to slow down attacker
  return NextResponse.json(
    {
      error: "UNAUTHORIZED_VAULT_ACCESS",
      code: 403,
      incidentId: `INC-${Math.floor(100000 + Math.random() * 900000)}`,
      timestamp,
      message: "Access to MLAHFNA Executive Vault requires hardware token authentication. Event logged.",
    },
    { status: 403 }
  );
}

export async function POST(req: Request) {
  return GET(req);
}
