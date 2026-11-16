"use client";

import { useState, useTransition, type FormEvent } from "react";
import { jsPDF } from "jspdf";
import {
  Users,
  Blocks,
  ShieldAlert,
  FileDown,
  Calculator,
  CheckCircle2,
  AlertTriangle,
  KeyRound,
  Lock,
  Sparkles,
} from "lucide-react";
import {
  generateMoroccanPayrollSlipAction,
  simulateHoneypotAndVerifyRbacAction,
} from "@/features/singularity/actions";
import { calculateMoroccanPayroll } from "@/features/singularity/schemas";

export interface SerializedEmployeeRecord {
  id: string;
  matricule: string;
  fullName: string;
  cin: string;
  cnssNumber: string;
  roleTitle: string;
  grossSalaryMad: number;
  familyDependents: number;
  cnssEmployeeMad: number;
  cnssEmployerMad: number;
  amoEmployeeMad: number;
  irTaxMad: number;
  netSalaryMad: number;
  attendanceRatePct: number;
}

export interface SerializedBlockchainBlockRecord {
  id: string;
  blockIndex: number;
  mutationType: string;
  entityName: string;
  entityId: string;
  actorEmail: string;
  blockHash: string;
  previousBlockHash: string;
  minedAtIso: string;
}

export interface SerializedApiKeyRecord {
  id: string;
  keyName: string;
  keyPrefix: string;
  scopes: string;
  webhookUrl: string;
  isActive: boolean;
}

export interface HrPayrollSecurityVaultProps {
  initialTab: "HR_PAYROLL" | "SECURITY_VAULT";
  initialEmployees: SerializedEmployeeRecord[];
  initialBlocks: SerializedBlockchainBlockRecord[];
  initialApiKeys: SerializedApiKeyRecord[];
}

export function HrPayrollSecurityVaultClient({
  initialTab,
  initialEmployees,
  initialBlocks,
  initialApiKeys,
}: HrPayrollSecurityVaultProps) {
  const [activeTab, setActiveTab] = useState<"HR_PAYROLL" | "SECURITY_VAULT">(
    initialTab
  );
  const [employees, setEmployees] =
    useState<SerializedEmployeeRecord[]>(initialEmployees);
  const [blocks, setBlocks] =
    useState<SerializedBlockchainBlockRecord[]>(initialBlocks);
  const [isPending, startTransition] = useTransition();
  const [banner, setBanner] = useState<{
    kind: "ok" | "err";
    text: string;
  } | null>(null);

  // Moroccan Payroll Form State
  const [matricule, setMatricule] = useState<string>("EMP-2026-789");
  const [fullName, setFullName] = useState<string>(
    "المهدي بنبركة — كبير مهندسي النسيج"
  );
  const [cin, setCin] = useState<string>("BE849102");
  const [cnssNumber, setCnssNumber] = useState<string>("184729104");
  const [roleTitle, setRoleTitle] = useState<string>(
    "Directeur Qualité & Tissage Quantum"
  );
  const [grossSalaryMad, setGrossSalaryMad] = useState<number>(18500);
  const [familyDependents, setFamilyDependents] = useState<number>(2);
  const [periodMonth, setPeriodMonth] = useState<string>("2026-11");

  // Live Moroccan Payroll Preview Calculation
  const liveBreakdown = calculateMoroccanPayroll({
    grossSalaryMad,
    familyDependents,
  });

  // Zero-Trust Honeypot Simulation Form
  const [attackerIp, setAttackerIp] = useState<string>("185.220.101.44");
  const [trapRoute, setTrapRoute] = useState<string>(
    "/api/honeypot/admin-vault"
  );

  function handleDownloadBulletinDePaiePdf(emp: SerializedEmployeeRecord) {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 38, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text(
      "MLAHFNA HOLDING S.A. - BULLETIN DE PAIE MAROC (CNSS / IR)",
      14,
      16
    );
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(
      `Matricule: ${emp.matricule}  |  CIN: ${emp.cin}  |  CNSS: ${emp.cnssNumber}`,
      14,
      26
    );

    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Rubriques Salariales & Cotisations Sociales (MAD)", 14, 52);

    const rows: [string, string][] = [
      ["Salaire Brut Mensuel (CGNC 6171)", `${emp.grossSalaryMad.toFixed(2)} MAD`],
      [
        "Cotisation CNSS Part Salariale (4.48% plafonne a 6000 MAD)",
        `- ${emp.cnssEmployeeMad.toFixed(2)} MAD`,
      ],
      [
        "Cotisation AMO Part Salariale (2.26%)",
        `- ${emp.amoEmployeeMad.toFixed(2)} MAD`,
      ],
      [
        "Cotisation Patronale CNSS + AMO (21.09%)",
        `${emp.cnssEmployerMad.toFixed(2)} MAD`,
      ],
      [
        "Impot sur le Revenu (IR Progressif DGI Maroc)",
        `- ${emp.irTaxMad.toFixed(2)} MAD`,
      ],
      ["NET A PAYER (Virement Bancaire MAD)", `${emp.netSalaryMad.toFixed(2)} MAD`],
    ];

    let y = 64;
    rows.forEach(([label, val], idx) => {
      if (idx === rows.length - 1) {
        doc.setFillColor(236, 253, 245);
        doc.rect(14, y - 5, 182, 10, "F");
        doc.setFont("helvetica", "bold");
      } else {
        doc.setFont("helvetica", "normal");
      }
      doc.setFontSize(10);
      doc.text(label, 18, y);
      doc.text(val, 192, y, { align: "right" });
      y += 10;
    });

    doc.save(`BULLETIN-PAIE-${emp.matricule}.pdf`);
  }

  function handleGeneratePayrollSubmit(e: FormEvent) {
    e.preventDefault();
    setBanner(null);

    startTransition(async () => {
      const res = await generateMoroccanPayrollSlipAction({
        matricule,
        fullName,
        cin,
        cnssNumber,
        roleTitle,
        grossSalaryMad,
        familyDependents,
        periodMonth,
      });

      if (!res.success) {
        setBanner({ kind: "err", text: res.error });
        return;
      }

      const newEmp: SerializedEmployeeRecord = {
        id: `emp_${Date.now()}`,
        matricule,
        fullName,
        cin,
        cnssNumber,
        roleTitle,
        grossSalaryMad,
        familyDependents,
        cnssEmployeeMad: res.data.cnssEmployeeMad,
        cnssEmployerMad: res.data.cnssEmployerMad,
        amoEmployeeMad: liveBreakdown.amoEmployeeMad,
        irTaxMad: res.data.irTaxMad,
        netSalaryMad: res.data.netSalaryMad,
        attendanceRatePct: 99.5,
      };

      setEmployees((prev) => [newEmp, ...prev]);
      setMatricule(`EMP-2026-${Math.floor(100 + Math.random() * 899)}`);
      setCin(`BE${Math.floor(100000 + Math.random() * 899999)}`);
      setCnssNumber(`${Math.floor(100000000 + Math.random() * 899999999)}`);

      setBanner({
        kind: "ok",
        text: `تم إصدار كشف راتب مغربي معتمد (${res.data.slipCode}) — الصافي للدفع: ${res.data.netSalaryMad.toLocaleString()} درهم (قيد محاسبي OD-PAIE-6171-4441)!`,
      });
    });
  }

  function handleTriggerHoneypotDefense() {
    setBanner(null);
    startTransition(async () => {
      const res = await simulateHoneypotAndVerifyRbacAction({
        attackerIp,
        trapRoute,
        userAgent: "Kali-Scanner/ZeroTrust-Probe",
      });

      if (!res.success) {
        setBanner({ kind: "err", text: res.error });
        return;
      }

      const nextIdx = (blocks[0]?.blockIndex ?? 100) + 1;
      setBlocks((prev) => [
        {
          id: `blk_${Date.now()}`,
          blockIndex: nextIdx,
          mutationType: "ZERO_TRUST_HONEYPOT_TRAP_BLOCK",
          entityName: "HoneypotTrapLog",
          entityId: res.data.trapId,
          actorEmail: "zero-trust-sentinel@mlahfna.ma",
          blockHash: `0xBLK_${Date.now().toString(16).toUpperCase()}`,
          previousBlockHash: prev[0]?.blockHash ?? "0xGENESIS",
          minedAtIso: new Date().toISOString().slice(0, 19).replace("T", " "),
        },
        ...prev,
      ]);

      setBanner({
        kind: "ok",
        text: `تم اصطياد وحظر محاولة الاختراق على المسار (${trapRoute}) من IP (${attackerIp}) وتوثيقها في كتلة البلوكشين #${nextIdx}!`,
      });
    });
  }

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6 lg:p-8 space-y-6"
    >
      <header className="rounded-2xl border border-indigo-500/30 bg-gradient-to-l from-indigo-950/60 via-slate-900 to-slate-950 p-6 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-400">
              <Blocks className="h-4 w-4" />
              <span>
                PILLARS 9 & 10 • MOROCCAN HR/CNSS/IR PAYROLL & BLOCKCHAIN
                SECURITY VAULT
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">
              محرك الرواتب المغربي (CNSS / AMO / IR) وخزنة البلوكشين والأمن
              الصفري
            </h1>
            <p className="text-sm text-slate-300 max-w-3xl">
              احتساب آلي دقيق لاقتطاعات الصندوق الوطني للضمان الاجتماعي (CNSS)
              والتأمين الإجباري عن المرض (AMO) والضريبة على الدخل (IR) مع طباعة
              Bulletin de Paie PDF، وسجل البلوكشين غير القابل للتلاعب.
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("HR_PAYROLL")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === "HR_PAYROLL"
                  ? "bg-emerald-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>Pillar 9: الرواتب و CNSS/IR</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("SECURITY_VAULT")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === "SECURITY_VAULT"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Blocks className="h-3.5 w-3.5" />
              <span>Pillar 10: البلوكشين ومفاتيح API</span>
            </button>
          </div>
        </div>
      </header>

      {banner && (
        <div
          className={`rounded-xl border px-4 py-3.5 text-sm flex items-center justify-between gap-3 ${
            banner.kind === "ok"
              ? "border-emerald-500/40 bg-emerald-950/50 text-emerald-200"
              : "border-rose-500/40 bg-rose-950/50 text-rose-200"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {banner.kind === "ok" ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0" />
            )}
            <span>{banner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-xs underline cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      )}

      {activeTab === "HR_PAYROLL" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Payroll Simulator & Generator Form */}
          <form
            onSubmit={handleGeneratePayrollSubmit}
            className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Calculator className="h-5 w-5 text-emerald-400" />
                <span>إصدار كشف راتب مغربي (Bulletin de Paie)</span>
              </h2>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                CGNC 6171 / 4441
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs text-slate-300">
                  الرقم المالي (Matricule)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={matricule}
                  onChange={(e) => setMatricule(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs text-slate-300">
                  الشهر المحاسبي
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={periodMonth}
                  onChange={(e) => setPeriodMonth(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs text-slate-300">
                الاسم الكامل للموظف / المهندس
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs text-slate-300">
                المسمى الوظيفي / Fonction
              </label>
              <input
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs text-slate-300">
                  رقم البطاقة الوطنية (CIN)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={cin}
                  onChange={(e) => setCin(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs text-slate-300">
                  رقم التسجيل في CNSS
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={cnssNumber}
                  onChange={(e) => setCnssNumber(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs text-slate-300">
                  الراتب الإجمالي الخام (Gross MAD)
                </label>
                <input
                  type="number"
                  min={3000}
                  value={grossSalaryMad}
                  onChange={(e) =>
                    setGrossSalaryMad(Number(e.target.value) || 3000)
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs text-slate-300">
                  عدد المعالين (خصم عائلي IR)
                </label>
                <input
                  type="number"
                  min={0}
                  max={6}
                  value={familyDependents}
                  onChange={(e) =>
                    setFamilyDependents(Number(e.target.value) || 0)
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
                />
              </div>
            </div>

            {/* Live Moroccan Tax Breakdown Card */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>اقتطاع CNSS أجير (4.48% مسقف):</span>
                <span className="font-mono text-amber-300">
                  -{liveBreakdown.cnssEmployeeMad.toFixed(2)} MAD
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>اقتطاع AMO أجير (2.26%):</span>
                <span className="font-mono text-amber-300">
                  -{liveBreakdown.amoEmployeeMad.toFixed(2)} MAD
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>الضريبة على الدخل (IR التدرجي):</span>
                <span className="font-mono text-rose-300">
                  -{liveBreakdown.irTaxMad.toFixed(2)} MAD
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-1.5 font-bold text-emerald-300">
                <span>الراتب الصافي للأجير (Net à Payer):</span>
                <span className="font-mono text-sm">
                  {liveBreakdown.netSalaryMad.toFixed(2)} MAD
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-4 py-3 text-xs font-bold text-white shadow-lg transition cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>اعتماد كشف الراتب وترحيل القيد المحاسبي CGNC</span>
            </button>
          </form>

          {/* Employee & Bulletin de Paie Table */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            <h2 className="text-base font-bold text-white">
              سجل الأجراء وكشوف الرواتب المغربية ({employees.length} موظف)
            </h2>

            <div className="space-y-3">
              {employees.map((emp) => (
                <div
                  key={emp.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/90 p-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-emerald-400">
                        {emp.matricule}
                      </span>
                      <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                        CIN: {emp.cin}
                      </span>
                      <span className="rounded bg-indigo-500/15 px-2 py-0.5 font-mono text-[10px] text-indigo-300">
                        CNSS: {emp.cnssNumber}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-white">
                      {emp.fullName}
                    </div>
                    <div className="text-xs text-slate-400">
                      الخام: {emp.grossSalaryMad.toLocaleString()} MAD • CNSS:{" "}
                      {emp.cnssEmployeeMad} MAD • IR: {emp.irTaxMad} MAD
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div className="text-base font-mono font-bold text-emerald-300">
                      Net: {emp.netSalaryMad.toLocaleString()} MAD
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadBulletinDePaiePdf(emp)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-600 hover:text-white px-3 py-1.5 text-xs font-semibold text-emerald-300 transition cursor-pointer"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      <span>Bulletin de Paie PDF</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Zero-Trust Honeypot & External API Keys */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-rose-500/30 bg-slate-900/90 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-rose-400" />
                  <span>مصيدة الاختراق الصفري (Zero-Trust Honeypot)</span>
                </h2>
                <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-bold text-rose-300">
                  Active Defense
                </span>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="block text-xs text-slate-300">
                    عنوان IP المهاجم (Simulated Attacker IP)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={attackerIp}
                    onChange={(e) => setAttackerIp(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs text-slate-300">
                    مسار الخزنة الوهمية (Trap Endpoint)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={trapRoute}
                    onChange={(e) => setTrapRoute(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleTriggerHoneypotDefense}
                  disabled={isPending}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-500 px-4 py-2.5 text-xs font-bold text-white transition cursor-pointer"
                >
                  <Lock className="h-4 w-4" />
                  <span>محاكاة هجوم وتعدين كتلة حظر في البلوكشين</span>
                </button>
              </div>
            </div>

            {/* External API Keys Vault */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-3">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-amber-400" />
                <span>مفاتيح الربط الخارجي المشفرة (External API Keys)</span>
              </h2>
              <div className="space-y-2.5">
                {initialApiKeys.map((k) => (
                  <div
                    key={k.id}
                    className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">
                        {k.keyName}
                      </span>
                      <span className="font-mono text-[11px] text-amber-300">
                        {k.keyPrefix}••••••••
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 truncate">
                      Scopes: {k.scopes}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Immutable Blockchain Audit Blocks */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            <h2 className="text-base font-bold text-white">
              سجل كتل البلوكشين المحاسبي والأمني ({blocks.length} كتلة)
            </h2>
            <div className="space-y-3">
              {blocks.map((blk) => (
                <div
                  key={blk.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/90 p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-indigo-500/20 border border-indigo-500/30 px-2.5 py-0.5 font-mono text-xs font-bold text-indigo-300">
                      BLOCK #{blk.blockIndex}
                    </span>
                    <span className="text-xs font-mono text-emerald-400">
                      {blk.mutationType}
                    </span>
                  </div>
                  <div className="text-xs text-slate-300">
                    الكيان: <strong>{blk.entityName}</strong> • المنفذ:{" "}
                    <span className="font-mono">{blk.actorEmail}</span>
                  </div>
                  <div
                    dir="ltr"
                    className="rounded bg-slate-900 px-2.5 py-1.5 font-mono text-[10px] text-slate-400 truncate"
                  >
                    Hash: {blk.blockHash} ← Prev: {blk.previousBlockHash}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
