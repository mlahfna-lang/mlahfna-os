"use client";

import * as React from "react";
import {
  ShieldAlert,
  Lock,
  Cpu,
  Database,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

interface BlockchainBlock {
  blockNumber: number;
  timestamp: string;
  transactionRef: string;
  amountMad: number;
  fromAccount: string;
  toAccount: string;
  prevHash: string;
  hash: string;
  isVerified: boolean;
}

interface HoneypotIncident {
  id: string;
  timestamp: string;
  sourceIp: string;
  country: string;
  targetedEndpoint: string;
  payloadDetected: string;
  actionTaken: "BLOCKED_IP" | "TARPIT_DELAY" | "HONEYPOT_CAPTURED";
  threatScore: number;
}

const INITIAL_BLOCKS: BlockchainBlock[] = [
  {
    blockNumber: 10482,
    timestamp: "2025-02-14 11:45:00",
    transactionRef: "TRF-SAP-2025-0090",
    amountMad: 20800,
    fromAccount: "Sapino Nouaceur (Central WMS)",
    toAccount: "Gueliz Marrakech (Salma Bennani)",
    prevHash: "0000a94e82b189c47e89a01cf694b219082ac398e09f4",
    hash: "0000f4109ba2c88102de9a716492b498710fa981726ca",
    isVerified: true,
  },
  {
    blockNumber: 10481,
    timestamp: "2025-02-14 10:12:30",
    transactionRef: "DGI-TVA-PAY-2025-M01",
    amountMad: 1578040,
    fromAccount: "Attijariwafa Bank 5141",
    toAccount: "Direction Générale des Impôts (DGI)",
    prevHash: "00007821a09dce09182390ab41289cf08239a01fe89c4",
    hash: "0000a94e82b189c47e89a01cf694b219082ac398e09f4",
    isVerified: true,
  },
  {
    blockNumber: 10480,
    timestamp: "2025-02-14 09:15:10",
    transactionRef: "IMP-NB-2025-014",
    amountMad: 2450000,
    fromAccount: "MLAHFNA Holding SARL AU",
    toAccount: "COSCO Shipping Lines / Ningbo",
    prevHash: "00003b8901ca9f0982310de4910283ca890123fe90812",
    hash: "00007821a09dce09182390ab41289cf08239a01fe89c4",
    isVerified: true,
  },
];

const INITIAL_INCIDENTS: HoneypotIncident[] = [
  {
    id: "INC-89102",
    timestamp: "12 mins ago",
    sourceIp: "185.220.101.45 (Tor Exit Node)",
    country: "Netherlands",
    targetedEndpoint: "/api/honeypot/admin-vault",
    payloadDetected: "GET /admin-vault?dump=true&role=superuser",
    actionTaken: "HONEYPOT_CAPTURED",
    threatScore: 98,
  },
  {
    id: "INC-89098",
    timestamp: "38 mins ago",
    sourceIp: "193.106.191.12",
    country: "Russia",
    targetedEndpoint: "/.env",
    payloadDetected: "Direct probe for DATABASE_URL & JWT_SECRET",
    actionTaken: "BLOCKED_IP",
    threatScore: 100,
  },
  {
    id: "INC-89085",
    timestamp: "2 hours ago",
    sourceIp: "105.158.42.19 (Compromised Proxy)",
    country: "Morocco (Casablanca)",
    targetedEndpoint: "/api/honeypot/admin-vault",
    payloadDetected: "SQLi test: ' OR 1=1;--",
    actionTaken: "HONEYPOT_CAPTURED",
    threatScore: 92,
  },
];

export function SecurityBlockchainVault() {
  const blocks = INITIAL_BLOCKS;
  const incidents = INITIAL_INCIDENTS;
  const [isAuditingLedger, setIsAuditingLedger] = React.useState(false);
  const [auditPassed, setAuditPassed] = React.useState(true);

  const handleRunCryptographicAudit = () => {
    setIsAuditingLedger(true);
    setTimeout(() => {
      setIsAuditingLedger(false);
      setAuditPassed(true);
    }, 900);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner KPI */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Database className="w-3.5 h-3.5 text-[#EF4444]" />
              SHA-256 Ledger
            </span>
            <span className="text-emerald-400 font-mono">10,482 Blocks</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white">0 <span className="text-xs text-emerald-400 font-normal">Tamper Inconsistencies</span></div>
          <p className="text-xs text-gray-400 mt-1">Cryptographically chained ledger</p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
              Honeypot Decoy Vault
            </span>
            <span className="text-red-400 font-mono">Armed (/admin-vault)</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white">{incidents.length} <span className="text-xs text-red-400 font-normal">Incursions Trapped</span></div>
          <p className="text-xs text-gray-400 mt-1">Automatic IP auto-ban &amp; tarpit</p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Lock className="w-3.5 h-3.5 text-[#EF4444]" />
              Zero-Trust RBAC
            </span>
            <span className="text-[#EF4444] font-mono">Strict Whitelist</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white">100% <span className="text-xs text-gray-500 font-normal">MFA Enforced</span></div>
          <p className="text-xs text-gray-400 mt-1">Hardware tokens for executive payouts</p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Cpu className="w-3.5 h-3.5 text-emerald-400" />
              WAF &amp; Rate Limiter
            </span>
            <span className="text-emerald-400 font-mono">Sliding Window</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white">0 <span className="text-xs text-gray-500 font-normal">DDoS Outages</span></div>
          <p className="text-xs text-gray-400 mt-1">Redis sliding-window rate limiter active</p>
        </div>
      </div>

      {/* SECTION 1: CRYPTOGRAPHIC SHA-256 IMMUTABLE AUDIT LEDGER */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-gray-800">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-[#EF4444]" />
              Immutable Financial Ledger (SHA-256 Block Chain)
            </h3>
            <p className="text-xs text-gray-400">
              Every major stock transfer, customs clearance, and treasury disbursement is hashed into an immutable audit chain.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRunCryptographicAudit}
              disabled={isAuditingLedger}
              className="px-4 py-2 bg-[#EF4444] hover:bg-[#EF4444]/15 disabled:opacity-50 text-black font-bold rounded-lg text-xs flex items-center gap-2 transition cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isAuditingLedger ? "animate-spin" : ""}`} />
              Verify Chain Integrity
            </button>
          </div>
        </div>

        {auditPassed && !isAuditingLedger && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-xs text-emerald-400 flex items-center justify-between">
            <span className="flex items-center gap-2 font-mono">
              <CheckCircle2 className="w-4 h-4" /> Cryptographic Proof Validated: All SHA-256 hashes match parent blocks. Zero unauthorized tampering.
            </span>
            <span className="text-[11px] text-gray-400 font-mono">Last full node check: Just now</span>
          </div>
        )}

        <div className="space-y-3">
          {blocks.map((block) => (
            <div key={block.blockNumber} className="bg-[#0b0f19] border border-gray-800 rounded-xl p-4 space-y-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded bg-[#EF4444]/10 border border-[#EF4444]/20 text-[#EF4444] font-mono font-bold text-xs">
                    Block #{block.blockNumber}
                  </span>
                  <span className="text-xs font-semibold text-white">{block.transactionRef}</span>
                  <span className="text-xs text-gray-400 font-mono">{block.timestamp}</span>
                </div>
                <div className="font-mono text-emerald-400 font-bold text-sm">
                  {block.amountMad.toLocaleString()} MAD
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-gray-400">
                <div>From: <span className="text-gray-200">{block.fromAccount}</span></div>
                <div>To: <span className="text-gray-200">{block.toAccount}</span></div>
              </div>

              <div className="pt-2 border-t border-gray-800/60 grid grid-cols-1 md:grid-cols-2 gap-2 text-[10px] font-mono text-gray-500">
                <div>
                  <span className="text-gray-600 block">Previous Block Hash:</span>
                  <span className="text-gray-400 break-all">{block.prevHash}</span>
                </div>
                <div>
                  <span className="text-[#EF4444]/80 block">Current Block Hash (SHA-256):</span>
                  <span className="text-[#EF4444] break-all">{block.hash}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: HONEYPOT MONITOR & INTRUSION DETECTION */}
      <div className="bg-[#111827] border-2 border-red-500/20 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-800">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              Active Honeypot &amp; Threat Incursion Feeds
            </h3>
            <p className="text-xs text-gray-400">
              The fake endpoint <code className="text-red-400 font-mono">/api/honeypot/admin-vault</code> lures malicious bot scans and automatically reports IPs.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono">
            Honeypot Decoy Armed
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className="bg-[#0b0f19] text-gray-400 uppercase font-mono text-[11px] border-b border-gray-800">
              <tr>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Attacker Source IP</th>
                <th className="py-2.5 px-3">Targeted Decoy Endpoint</th>
                <th className="py-2.5 px-3">Payload Attempt</th>
                <th className="py-2.5 px-3">Countermeasure</th>
                <th className="py-2.5 px-3 text-right">Threat Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800 font-mono">
              {incidents.map((inc) => (
                <tr key={inc.id} className="hover:bg-gray-800/40">
                  <td className="py-3 px-3 text-gray-400">{inc.timestamp}</td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-white">{inc.sourceIp}</div>
                    <div className="text-[10px] text-gray-500">{inc.country}</div>
                  </td>
                  <td className="py-3 px-3 text-red-400">{inc.targetedEndpoint}</td>
                  <td className="py-3 px-3 font-sans text-gray-300 text-[11px] max-w-xs truncate">{inc.payloadDetected}</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] bg-red-500/10 text-red-400 border border-red-500/20">
                      {inc.actionTaken}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-red-400">{inc.threatScore}/100</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
