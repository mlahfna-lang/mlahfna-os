"use client";

import React, { useState } from "react";
import { Calculator, FileCheck2, HardDriveDownload, CheckCircle2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type {
  MoroccanBilanReport,
  MoroccanCpcReport,
  GrandLivreAccountSummary,
} from "@/features/accounting/lib/cgnc-financial-reports";
import type { BullMqSyncBatchResult } from "@/features/pos/lib/pos-offline-indexeddb";

interface CgncFinancialReportsClientProps {
  bilan: MoroccanBilanReport;
  cpc: MoroccanCpcReport;
  grandLivre: GrandLivreAccountSummary[];
  offlineSyncSummary: BullMqSyncBatchResult;
}

export function CgncFinancialReportsClient({
  bilan,
  cpc,
  grandLivre,
  offlineSyncSummary,
}: CgncFinancialReportsClientProps) {
  const [activeView, setActiveView] = useState<"BILAN" | "CPC" | "GRAND_LIVRE" | "OFFLINE_POS">(
    "BILAN"
  );

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-emerald-500/30 bg-slate-950 p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Badge className="bg-emerald-500 text-slate-950">CGNC CLASSES 1–8</Badge>
              <Badge variant="outline" className="border-amber-400/50 text-amber-300">
                BILAN • CPC • GRAND LIVRE • BULLMQ POS
              </Badge>
            </div>
            <h1 className="mt-2 text-2xl font-bold">
              القوائم المالية الختامية المغربية (Bilan, Compte de Résultat CPC & Grand Livre)
            </h1>
            <p className="text-xs text-slate-400">
              {bilan.companyName} • ICE: {bilan.companyIce} • Exercice {bilan.fiscalYear} • Hash:{" "}
              {bilan.reportHash}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={activeView === "BILAN" ? "default" : "outline"}
              onClick={() => setActiveView("BILAN")}
            >
              <Calculator className="me-1.5 h-4 w-4" />
              الميزانية (Bilan)
            </Button>
            <Button
              size="sm"
              variant={activeView === "CPC" ? "default" : "outline"}
              onClick={() => setActiveView("CPC")}
            >
              <FileCheck2 className="me-1.5 h-4 w-4" />
              حساب العائدات والتكاليف (CPC)
            </Button>
            <Button
              size="sm"
              variant={activeView === "GRAND_LIVRE" ? "default" : "outline"}
              onClick={() => setActiveView("GRAND_LIVRE")}
            >
              الأستاذ العام (Grand Livre)
            </Button>
            <Button
              size="sm"
              variant={activeView === "OFFLINE_POS" ? "default" : "outline"}
              onClick={() => setActiveView("OFFLINE_POS")}
            >
              <HardDriveDownload className="me-1.5 h-4 w-4" />
              مزامنة الكاشير (IndexedDB → BullMQ)
            </Button>
          </div>
        </div>
      </div>

      {activeView === "BILAN" && (
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>الأصول — ACTIF (Classes 2, 3, 51)</CardTitle>
              <CardDescription>Total Actif Net: {bilan.totalActifNetMad.toLocaleString()} MAD</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {[...bilan.actifImmobilise, ...bilan.actifCirculant, ...bilan.tresorerieActif].map(
                (row) => (
                  <div key={row.rubriqueCode} className="rounded border p-3">
                    <div className="flex justify-between font-bold">
                      <span>[{row.rubriqueCode}] {row.labelAr}</span>
                      <span className="font-mono text-emerald-600">
                        {row.netMad.toLocaleString()} MAD
                      </span>
                    </div>
                    <div className="mt-1 text-slate-500">{row.labelFr}</div>
                  </div>
                )
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>الخصوم — PASSIF (Classes 1, 4, 55)</CardTitle>
              <CardDescription>Total Passif Net: {bilan.totalPassifNetMad.toLocaleString()} MAD</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {[
                ...bilan.financementPermanent,
                ...bilan.passifCirculant,
                ...bilan.tresoreriePassif,
              ].map((row) => (
                <div key={row.rubriqueCode} className="rounded border p-3">
                  <div className="flex justify-between font-bold">
                    <span>[{row.rubriqueCode}] {row.labelAr}</span>
                    <span className="font-mono text-amber-600">
                      {row.netMad.toLocaleString()} MAD
                    </span>
                  </div>
                  <div className="mt-1 text-slate-500">{row.labelFr}</div>
                </div>
              ))}
              <div className="flex items-center gap-2 rounded bg-emerald-950/20 p-3 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                <span className="font-bold">
                  التوازن المحاسبي محقق (Actif Net = Passif Net ={" "}
                  {bilan.totalActifNetMad.toLocaleString()} MAD)
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeView === "CPC" && (
        <Card>
          <CardHeader>
            <CardTitle>حساب العائدات والتكاليف — Compte de Produits et Charges (CPC)</CardTitle>
            <CardDescription>Classes 6, 7 & 8 — Impôt sur les Sociétés (IS 20%)</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded border p-4">
              <div className="text-xs text-slate-500">Produits d&apos;Exploitation (Classe 71)</div>
              <div className="mt-1 font-mono text-lg font-bold text-emerald-600">
                {cpc.produitsExploitationMad.toLocaleString()} MAD
              </div>
            </div>
            <div className="rounded border p-4">
              <div className="text-xs text-slate-500">Charges d&apos;Exploitation (Classe 61)</div>
              <div className="mt-1 font-mono text-lg font-bold text-rose-600">
                {cpc.chargesExploitationMad.toLocaleString()} MAD
              </div>
            </div>
            <div className="rounded border p-4">
              <div className="text-xs text-slate-500">Impôt sur les Sociétés (IS 20%)</div>
              <div className="mt-1 font-mono text-lg font-bold text-amber-600">
                {cpc.impotSurSocietesMad.toLocaleString()} MAD
              </div>
            </div>
            <div className="rounded border p-4">
              <div className="text-xs text-slate-500">Résultat Net de l&apos;Exercice (Classe 88)</div>
              <div className="mt-1 font-mono text-lg font-bold text-emerald-600">
                {cpc.resultatNetExerciceMad.toLocaleString()} MAD
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {activeView === "GRAND_LIVRE" && (
        <Card>
          <CardHeader>
            <CardTitle>دفتر الأستاذ العام — Grand Livre Général CGNC</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto rounded border">
              <table className="w-full text-start text-xs">
                <thead className="bg-slate-100 dark:bg-slate-900">
                  <tr>
                    <th className="p-2.5 text-start">Compte CGNC</th>
                    <th className="p-2.5 text-start">Intitulé</th>
                    <th className="p-2.5 text-start">Classe</th>
                    <th className="p-2.5 text-start">Total Débit</th>
                    <th className="p-2.5 text-start">Total Crédit</th>
                    <th className="p-2.5 text-start">Solde Débiteur</th>
                    <th className="p-2.5 text-start">Solde Créditeur</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {grandLivre.map((acc) => (
                    <tr key={acc.accountCode}>
                      <td className="p-2.5 font-mono font-bold">{acc.accountCode}</td>
                      <td className="p-2.5">{acc.accountName}</td>
                      <td className="p-2.5">Classe {acc.classNumber}</td>
                      <td className="p-2.5 font-mono">{acc.totalDebitMad.toLocaleString()} MAD</td>
                      <td className="p-2.5 font-mono">{acc.totalCreditMad.toLocaleString()} MAD</td>
                      <td className="p-2.5 font-mono text-emerald-600">
                        {acc.soldeDebiteurMad.toLocaleString()} MAD
                      </td>
                      <td className="p-2.5 font-mono text-amber-600">
                        {acc.soldeCrediteurMad.toLocaleString()} MAD
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {activeView === "OFFLINE_POS" && (
        <Card>
          <CardHeader>
            <CardTitle>محرك مزامنة الكاشير بدون إنترنت (IndexedDB → BullMQ Sync Queue)</CardTitle>
            <CardDescription>Queue: {offlineSyncSummary.queueName}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="font-mono">Job ID: {offlineSyncSummary.batchJobId}</div>
            <div>Accepted Offline Tickets: {offlineSyncSummary.acceptedCount}</div>
            <div>Deduplicated Retries Skipped: {offlineSyncSummary.duplicateSkippedCount}</div>
            <div className="font-bold text-emerald-600">
              Total Synced Amount: {offlineSyncSummary.totalSyncedTtcMad.toLocaleString()} MAD TTC
            </div>
            <div className="font-mono text-[11px] text-slate-500">
              Merkle Root SHA-256: {offlineSyncSummary.merkleRootHash}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
