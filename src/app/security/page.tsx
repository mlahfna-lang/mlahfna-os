import { SecurityBlockchainVault } from "@/features/security/components/SecurityBlockchainVault";

export const metadata = {
  title: "Cybersecurity & Blockchain Audit Vault | MLAHFNA OS",
  description: "Tamper-proof financial ledger, honeypot intrusion detection, RBAC zero-trust enforcement, and IP whitelisting.",
};

export default function SecurityPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-white">Cybersecurity &amp; Blockchain Vault</h1>
        <p className="text-sm text-gray-400">
          SHA-256 cryptographic audit ledger • Active honeypot intrusion capture • Zero-trust RBAC enforcement
        </p>
      </div>
      <SecurityBlockchainVault />
    </div>
  );
}
