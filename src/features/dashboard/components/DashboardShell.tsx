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
        {/* Top Executive Bar (ByZagid Locked 5-Tone Blue) */}
        <section className="crystal-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 py-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#052659]/20 border border-[#5483B3]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#5483B3]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {t("dashboard.badge")}
              </span>
              <span className="rounded-md bg-[#052659]/15 border border-[#5483B3]/25 px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                ICE: {companyInfo.ice}
              </span>
              <span className="rounded-md bg-[#052659]/15 border border-[#5483B3]/25 px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                IF: {companyInfo.ifNumber}
              </span>
              <span className="rounded-md bg-[#052659]/15 border border-[#5483B3]/25 px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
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
              className="inline-flex items-center gap-2 rounded-xl bg-[#052659]/20 hover:bg-[#052659]/35 border border-[#5483B3]/35 px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {locale === "ar" ? "عربي (RTL)" : locale === "fr" ? "Français (LTR)" : "English (LTR)"}
            </button>

            <button
              type="button"
              onClick={() => setShowSkeletonPreview((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#052659]/20 hover:bg-[#052659]/35 border border-[#5483B3]/35 px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#5483B3]" />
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
              <section className="lg:col-span-2 rounded-2xl bg-[#052659]/80 backdrop-blur-xl border border-[#5483B3]/25 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-[#C1E8FF]">
                      {isRtl
                        ? "هيكل المخطط المحاسبي العام المغربي (CGNC - الأقسام 1 إلى 8)"
                        : "Architecture du Plan Comptable Marocain (CGNC - Classes 1 à 8)"}
                    </h2>
                    <p className="text-xs text-[#7DA0CA] mt-0.5">
                      {isRtl
                        ? "توزيع الحسابات الرسمية المزروعة في قاعدة بيانات PostgreSQL"
                        : "Répartition des comptes officiels enregistrés dans PostgreSQL"}
                    </p>
                  </div>
                  <span className="rounded-lg bg-[#5483B3]/20 border border-[#5483B3]/40 px-2.5 py-1 font-mono text-xs font-semibold text-[#C1E8FF] tabular-nums">
                    {stats.cgncAccountsCount} {isRtl ? "حساب" : "comptes"}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                  {cgncClasses.map((cls) => (
                    <div
                      key={cls.classNumber}
                      className="rounded-xl bg-[#021024]/70 border border-[#5483B3]/20 p-3.5 hover:border-[#5483B3]/50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded-md bg-[#5483B3]/20 border border-[#5483B3]/40 px-2 py-0.5 font-mono text-xs font-bold text-[#C1E8FF]">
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
              <section className="rounded-2xl bg-[#052659]/80 backdrop-blur-xl border border-[#5483B3]/25 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Scale className="h-4 w-4 text-[#7DA0CA]" />
                    <h2 className="text-base font-bold text-[#C1E8FF]">
                      {isRtl ? "نسب الضريبة على القيمة المضافة (DGI)" : "Barème TVA Maroc (DGI)"}
                    </h2>
                  </div>
                  <span className="text-[11px] font-mono text-[#7DA0CA]">CGI Maroc</span>
                </div>

                <div className="space-y-2.5">
                  {MOROCCAN_TVA_RATES.map((item) => (
                    <div
                      key={item.rate}
                      className="rounded-xl bg-[#021024]/70 border border-[#5483B3]/20 p-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">
                          {isRtl ? item.labelAr : item.labelFr}
                        </p>
                        <p className="text-[10px] font-mono text-[#7DA0CA] mt-0.5">
                          CGNC: {item.cgnc}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-lg bg-[#5483B3]/20 border border-[#5483B3]/40 px-2.5 py-1 font-mono text-xs font-bold text-[#C1E8FF] tabular-nums">
                        {item.rate}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Recent Security Audit Logs */}
            <section className="rounded-2xl bg-[#052659]/80 backdrop-blur-xl border border-[#5483B3]/25 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#7DA0CA]" />
                  <h2 className="text-base font-bold text-[#C1E8FF]">
                    {isRtl
                      ? "سجل التدقيق الأمني الفوري (AuditLog)"
                      : "Journal d'Audit Sécurisé en Temps Réel (AuditLog)"}
                  </h2>
                </div>
                <span className="text-xs font-mono text-[#7DA0CA]">
                  PostgreSQL Live
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-start text-xs">
                  <thead>
                    <tr className="border-b border-[#5483B3]/20 text-[#7DA0CA]">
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
                  <tbody className="divide-y divide-[#5483B3]/20">
                    {recentAudits.map((log) => (
                      <tr key={log.id} className="hover:bg-[#5483B3]/10 transition-colors">
                        <td className="py-2.5 px-3 font-mono font-semibold text-[#C1E8FF]">
                          {log.action}
                        </td>
                        <td className="py-2.5 px-3 text-slate-300">{log.entity}</td>
                        <td className="py-2.5 px-3 font-mono text-[#7DA0CA]">
                          {log.actorEmail}
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono text-[#7DA0CA] tabular-nums">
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
