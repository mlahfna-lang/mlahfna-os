"use client";

import { useState } from "react";
import {
  Building2,
  BookOpen,
  ShieldCheck,
  Users,
  CheckCircle2,
  Sparkles,
  Scale,
  Activity,
} from "lucide-react";
import { AppShell } from "@/components/shared/layout/AppShell";
import type { HeaderUser } from "@/components/shared/layout/Header";
import { KpiCard } from "@/features/dashboard/components/KpiCard";
import { DashboardSkeleton } from "@/components/shared/DashboardSkeleton";
import { useAppPreferences } from "@/components/providers/AppPreferencesProvider";

export interface CgncClassSummary {
  classNumber: number;
  labelFr: string;
  labelAr: string;
  count: number;
}

export interface AuditEntryItem {
  id: string;
  action: string;
  entity: string;
  createdAtIso: string;
  actorEmail: string;
}

export interface DashboardShellProps {
  user: (HeaderUser & { id?: string; permissions?: string[] | null }) | null;
  companyInfo: {
    name: string;
    code: string;
    ice: string;
    ifNumber: string;
    rc: string;
    cnss: string;
    currency: string;
    city: string;
  };
  stats: {
    companiesCount: number;
    cgncAccountsCount: number;
    usersCount: number;
    rolesCount: number;
    permissionsCount: number;
    auditLogsCount: number;
  };
  cgncClasses: CgncClassSummary[];
  recentAudits: AuditEntryItem[];
}

const MOROCCAN_TVA_RATES = [
  {
    rate: "20%",
    labelFr: "Taux Normal (Biens & Services standard)",
    labelAr: "السعر العادي (السلع والخدمات العامة)",
    cgnc: "3455 / 4455",
  },
  {
    rate: "14%",
    labelFr: "Transport, Énergie électrique, Beurre",
    labelAr: "النقل، الطاقة الكهربائية",
    cgnc: "3455 / 4455",
  },
  {
    rate: "10%",
    labelFr: "Opérations bancaires (6147), Hôtellerie, Restauration",
    labelAr: "العمليات البنكية، الفندقة والمطاعم",
    cgnc: "3455 / 4455",
  },
  {
    rate: "7%",
    labelFr: "Eau, Produits pharmaceutiques, Fournitures scolaires",
    labelAr: "الماء، المنتجات الصيدلانية، الأدوات المدرسية",
    cgnc: "3455 / 4455",
  },
  {
    rate: "0%",
    labelFr: "Exonéré avec droit à déduction (Exportations - Art. 92 CGI)",
    labelAr: "معفى مع الحق في الخصم (التصدير - المدونة العامة للضرائب)",
    cgnc: "7113 / 7125",
  },
];

export function DashboardShell({
  user,
  companyInfo,
  stats,
  cgncClasses,
  recentAudits,
}: DashboardShellProps) {
  const { locale, isRtl, dir, cycleLocale, t } = useAppPreferences();
  const [showSkeletonPreview, setShowSkeletonPreview] = useState(false);

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        {/* Top Executive Bar (ByZagid Organic Emerald & Lime) */}
        <section className="crystal-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 py-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4C621A]/20 border border-[#A4C639]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#A4C639]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {t("dashboard.badge")}
              </span>
              <span className="rounded-md bg-[#4C621A]/15 border border-[#A4C639]/25 px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                ICE: {companyInfo.ice}
              </span>
              <span className="rounded-md bg-[#4C621A]/15 border border-[#A4C639]/25 px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                IF: {companyInfo.ifNumber}
              </span>
              <span className="rounded-md bg-[#4C621A]/15 border border-[#A4C639]/25 px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                CNSS: {companyInfo.cnss}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)] tracking-tight">
              {locale === "ar"
                ? `مرحبا بكم في ${companyInfo.name}`
                : locale === "fr"
                ? `Bienvenue sur ${companyInfo.name}`
                : `Welcome to ${companyInfo.name}`}
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              {t("dashboard.subtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
            <button
              type="button"
              onClick={cycleLocale}
              className="inline-flex items-center gap-2 rounded-xl bg-[#4C621A]/20 hover:bg-[#4C621A]/35 border border-[#A4C639]/35 px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {locale === "ar" ? "عربي (RTL)" : locale === "fr" ? "Français (LTR)" : "English (LTR)"}
            </button>

            <button
              type="button"
              onClick={() => setShowSkeletonPreview((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#4C621A]/20 hover:bg-[#4C621A]/35 border border-[#A4C639]/35 px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#A4C639]" />
              {showSkeletonPreview
                ? locale === "ar"
                  ? "إظهار البيانات الحية"
                  : locale === "fr"
                  ? "Afficher les données réelles"
                  : "Show Live Data"
                : locale === "ar"
                ? "معاينة Skeleton"
                : locale === "fr"
                ? "Tester Skeleton"
                : "Preview Skeleton"}
            </button>
          </div>
        </section>

        {showSkeletonPreview ? (
          <DashboardSkeleton />
        ) : (
          <>
            {/* 4 Executive KPI Cards */}
            <section
              aria-label={isRtl ? "مؤشرات الأداء الرئيسية" : "Indicateurs Clés de Performance"}
              className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
            >
              <KpiCard
                dir={dir}
                titleAr="حسابات المخطط المحاسبي (CGNC)"
                titleFr="Comptes Plan Comptable (CGNC)"
                value={String(stats.cgncAccountsCount)}
                unit="CGNC"
                subtitleAr="الأقسام 1 إلى 8 مفعلة"
                subtitleFr="Classes 1 à 8 actives"
                trend="100% DGI"
                trendPositive={true}
                badgeText="Loi 9-88"
                icon={BookOpen}
              />

              <KpiCard
                dir={dir}
                titleAr="الشركات التابعة والهولدينغ"
                titleFr="Sociétés du Holding Actives"
                value={String(stats.companiesCount)}
                unit={companyInfo.currency}
                subtitleAr={companyInfo.city}
                subtitleFr={companyInfo.city}
                trend="Actif"
                trendPositive={true}
                badgeText={companyInfo.code}
                icon={Building2}
              />

              <KpiCard
                dir={dir}
                titleAr="المستخدمون وصلاحيات RBAC"
                titleFr="Utilisateurs & Rôles RBAC"
                value={`${stats.usersCount} / ${stats.rolesCount}`}
                unit={`${stats.permissionsCount} Perms`}
                subtitleAr="حماية الصلاحيات الصارمة"
                subtitleFr="Contrôle RBAC strict"
                trend="Zero-Trust"
                trendPositive={true}
                badgeText="NextAuth v5"
                icon={Users}
              />

              <KpiCard
                dir={dir}
                titleAr="سجلات التدقيق الأمني"
                titleFr="Événements Journal d'Audit"
                value={String(stats.auditLogsCount)}
                unit="Logs"
                subtitleAr="تتبع فوري للعمليات"
                subtitleFr="Traçabilité temps réel"
                trend="Sécurisé"
                trendPositive={true}
                badgeText="OWASP OK"
                icon={ShieldCheck}
              />
            </section>

            {/* CGNC Classes 1-8 & Moroccan TVA Legal Matrix */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Moroccan CGNC 8 Classes Breakdown */}
              <section className="lg:col-span-2 rounded-2xl bg-slate-900/90 border border-slate-800 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-white">
                      {isRtl
                        ? "هيكل المخطط المحاسبي العام المغربي (CGNC - الأقسام 1 إلى 8)"
                        : "Architecture du Plan Comptable Marocain (CGNC - Classes 1 à 8)"}
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {isRtl
                        ? "توزيع الحسابات الرسمية المزروعة في قاعدة بيانات PostgreSQL"
                        : "Répartition des comptes officiels enregistrés dans PostgreSQL"}
                    </p>
                  </div>
                  <span className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-300">
                    {stats.cgncAccountsCount} {isRtl ? "حساب" : "comptes"}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                  {cgncClasses.map((cls) => (
                    <div
                      key={cls.classNumber}
                      className="rounded-xl bg-slate-950/90 border border-slate-800/90 p-3.5 hover:border-emerald-500/40 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 font-mono text-xs font-bold text-emerald-300">
                          {isRtl ? `القسم ${cls.classNumber}` : `Classe ${cls.classNumber}`}
                        </span>
                        <span className="font-mono text-sm font-extrabold text-white tabular-nums">
                          {cls.count}
                        </span>
                      </div>
                      <p className="mt-2.5 text-xs font-medium text-slate-200 line-clamp-2">
                        {isRtl ? cls.labelAr : cls.labelFr}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Moroccan DGI TVA Compliance Card */}
              <section className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Scale className="h-4 w-4 text-emerald-400" />
                    <h2 className="text-base font-bold text-white">
                      {isRtl ? "نسب الضريبة على القيمة المضافة (DGI)" : "Barème TVA Maroc (DGI)"}
                    </h2>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-400">CGI Maroc</span>
                </div>

                <div className="space-y-2.5">
                  {MOROCCAN_TVA_RATES.map((item) => (
                    <div
                      key={item.rate}
                      className="rounded-xl bg-slate-950/80 border border-slate-800/80 p-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">
                          {isRtl ? item.labelAr : item.labelFr}
                        </p>
                        <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                          CGNC: {item.cgnc}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300 tabular-nums">
                        {item.rate}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Recent Security Audit Logs */}
            <section className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-emerald-400" />
                  <h2 className="text-base font-bold text-white">
                    {isRtl
                      ? "سجل التدقيق الأمني الفوري (AuditLog)"
                      : "Journal d'Audit Sécurisé en Temps Réel (AuditLog)"}
                  </h2>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  PostgreSQL Live
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-start text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2.5 px-3 text-start font-medium">
                        {isRtl ? "العملية" : "Action"}
                      </th>
                      <th className="py-2.5 px-3 text-start font-medium">
                        {isRtl ? "الكيان" : "Entité"}
                      </th>
                      <th className="py-2.5 px-3 text-start font-medium">
                        {isRtl ? "المستخدم" : "Utilisateur"}
                      </th>
                      <th className="py-2.5 px-3 text-end font-medium">
                        {isRtl ? "التوقيت" : "Horodatage"}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {recentAudits.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-800/40">
                        <td className="py-2.5 px-3 font-mono font-semibold text-emerald-300">
                          {log.action}
                        </td>
                        <td className="py-2.5 px-3 text-slate-300">{log.entity}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-300">
                          {log.actorEmail}
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono text-slate-400 tabular-nums">
                          {log.createdAtIso}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
