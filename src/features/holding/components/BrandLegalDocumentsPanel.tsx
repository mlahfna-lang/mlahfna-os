"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  FileText,
  Upload,
  Eye,
  Trash2,
  ShieldCheck,
  X,
  Plus,
  AlertCircle,
  Download,
} from "lucide-react";
import {
  StaggeredContainer,
  StaggeredItem,
} from "@/components/ui/StaggeredAnimationEngine";
import { BRANDS_UPDATED_EVENT } from "@/lib/brands/holding-brands-store";

export type LegalDocCategory =
  | "OMPIC"
  | "M1"
  | "RC"
  | "CERTIFICAT_NEGATIF"
  | "PROCURATION"
  | "CUSTOM";

export interface BrandLegalDocument {
  id: string;
  brandId: string;
  category: LegalDocCategory;
  titleAr: string;
  titleFr: string;
  referenceNumber: string;
  issuedDate: string;
  fileSize: string;
  fileName: string;
  objectUrl?: string;
  status: "VERIFIED" | "PENDING_RENEWAL";
}

export const CATEGORY_LABELS: Record<LegalDocCategory, { ar: string; fr: string }> = {
  OMPIC: { ar: "شهادة تسجيل العلامة OMPIC", fr: "Certificat OMPIC" },
  M1: { ar: "التصريح القانوني M1 / Modèle J", fr: "Dépôt Modèle M1 / J" },
  RC: { ar: "السجل التجاري RC", fr: "Registre de Commerce (RC)" },
  CERTIFICAT_NEGATIF: { ar: "الشهادة السلبية", fr: "Certificat Négatif" },
  PROCURATION: { ar: "الوكالة القانونية", fr: "Procuration / Pouvoir" },
  CUSTOM: { ar: "وثيقة قانونية مخصصة", fr: "Document Légal Personnalisé" },
};

const BRAND_LEGAL_DOCS_STORAGE_KEY = "mlahfna_brand_legal_docs_v1";

export function loadAllCustomLegalDocs(): Record<string, BrandLegalDocument[]> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(BRAND_LEGAL_DOCS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, BrandLegalDocument[]>)
      : {};
  } catch {
    return {};
  }
}

export function addCustomLegalDocs(brandId: string, docs: BrandLegalDocument[]): void {
  if (typeof window === "undefined" || docs.length === 0) return;
  const all = loadAllCustomLegalDocs();
  const key = brandId.toLowerCase();
  const existing = all[key] ?? [];
  all[key] = [...docs, ...existing];
  window.localStorage.setItem(BRAND_LEGAL_DOCS_STORAGE_KEY, JSON.stringify(all));
  window.dispatchEvent(new CustomEvent(BRANDS_UPDATED_EVENT));
}

export function removeCustomLegalDoc(brandId: string, docId: string): void {
  if (typeof window === "undefined") return;
  const all = loadAllCustomLegalDocs();
  const key = brandId.toLowerCase();
  if (!all[key]) return;
  all[key] = all[key].filter((d) => d.id !== docId);
  window.localStorage.setItem(BRAND_LEGAL_DOCS_STORAGE_KEY, JSON.stringify(all));
}

const INITIAL_LEGAL_DOCS: Record<string, BrandLegalDocument[]> = {
  mlahfna: [
    {
      id: "doc-mlh-1",
      brandId: "mlahfna",
      category: "OMPIC",
      titleAr: "شهادة تسجيل العلامة التجارية — ملاحفنا",
      titleFr: "Certificat d'Enregistrement OMPIC — MLAHFNA",
      referenceNumber: "OMPIC-MA-248910",
      issuedDate: "2024-03-14",
      fileSize: "1.4 MB",
      fileName: "OMPIC_MLAHFNA_248910.pdf",
      status: "VERIFIED",
    },
    {
      id: "doc-mlh-2",
      brandId: "mlahfna",
      category: "RC",
      titleAr: "مستخرج السجل التجاري (Modèle J)",
      titleFr: "Extrait Registre de Commerce (RC)",
      referenceNumber: "RC-CAS-589211",
      issuedDate: "2025-01-10",
      fileSize: "840 KB",
      fileName: "RC_MLAHFNA_589211.pdf",
      status: "VERIFIED",
    },
    {
      id: "doc-mlh-3",
      brandId: "mlahfna",
      category: "M1",
      titleAr: "استمارة التصريح الضريبي والقانوني M1",
      titleFr: "Déclaration Modèle M1",
      referenceNumber: "M1-2025-0084",
      issuedDate: "2025-02-05",
      fileSize: "620 KB",
      fileName: "M1_MLAHFNA_2025.pdf",
      status: "VERIFIED",
    },
  ],
  muqam: [
    {
      id: "doc-mqm-1",
      brandId: "muqam",
      category: "OMPIC",
      titleAr: "شهادة تسجيل العلامة — مقام (MUQAM)",
      titleFr: "Certificat OMPIC — MUQAM",
      referenceNumber: "OMPIC-MA-261044",
      issuedDate: "2024-07-22",
      fileSize: "1.2 MB",
      fileName: "OMPIC_MUQAM_261044.pdf",
      status: "VERIFIED",
    },
    {
      id: "doc-mqm-2",
      brandId: "muqam",
      category: "CERTIFICAT_NEGATIF",
      titleAr: "الشهادة السلبية المعتمدة — مقام",
      titleFr: "Certificat Négatif OMPIC",
      referenceNumber: "CN-2024-99182",
      issuedDate: "2024-06-15",
      fileSize: "410 KB",
      fileName: "CERT_NEGATIF_MUQAM.pdf",
      status: "VERIFIED",
    },
  ],
  dou: [
    {
      id: "doc-dou-1",
      brandId: "dou",
      category: "OMPIC",
      titleAr: "شهادة تسجيل العلامة — دُو (DÔU)",
      titleFr: "Certificat OMPIC — DÔU",
      referenceNumber: "OMPIC-MA-274519",
      issuedDate: "2024-11-08",
      fileSize: "1.1 MB",
      fileName: "OMPIC_DOU_274519.pdf",
      status: "VERIFIED",
    },
    {
      id: "doc-dou-2",
      brandId: "dou",
      category: "RC",
      titleAr: "السجل التجاري — دُو للإنارة الكهربائية",
      titleFr: "Registre de Commerce — DÔU",
      referenceNumber: "RC-CAS-612044",
      issuedDate: "2025-01-19",
      fileSize: "780 KB",
      fileName: "RC_DOU_612044.pdf",
      status: "VERIFIED",
    },
  ],
  "le-reem": [
    {
      id: "doc-lrm-1",
      brandId: "le-reem",
      category: "OMPIC",
      titleAr: "شهادة تسجيل العلامة — لو ريم (LE REEM)",
      titleFr: "Certificat OMPIC — LE REEM",
      referenceNumber: "OMPIC-MA-250112",
      issuedDate: "2024-04-12",
      fileSize: "1.3 MB",
      fileName: "OMPIC_LEREEM_250112.pdf",
      status: "VERIFIED",
    },
  ],
  sabr: [
    {
      id: "doc-sbr-1",
      brandId: "sabr",
      category: "OMPIC",
      titleAr: "شهادة تسجيل العلامة — صبر (SABR)",
      titleFr: "Certificat OMPIC — SABR",
      referenceNumber: "OMPIC-MA-255890",
      issuedDate: "2024-05-19",
      fileSize: "1.1 MB",
      fileName: "OMPIC_SABR_255890.pdf",
      status: "VERIFIED",
    },
  ],
  arzi: [
    {
      id: "doc-arz-1",
      brandId: "arzi",
      category: "OMPIC",
      titleAr: "شهادة تسجيل العلامة — أرزي (ARZI)",
      titleFr: "Certificat OMPIC — ARZI",
      referenceNumber: "OMPIC-MA-259301",
      issuedDate: "2024-08-03",
      fileSize: "950 KB",
      fileName: "OMPIC_ARZI_259301.pdf",
      status: "VERIFIED",
    },
  ],
  cervid: [
    {
      id: "doc-crv-1",
      brandId: "cervid",
      category: "PROCURATION",
      titleAr: "وكالة التمثيل والتوزيع القانونية — سيرفيد",
      titleFr: "Procuration Légale — CERVID",
      referenceNumber: "PROC-2025-0412",
      issuedDate: "2025-01-25",
      fileSize: "530 KB",
      fileName: "PROCURATION_CERVID.pdf",
      status: "VERIFIED",
    },
  ],
};

export function BrandLegalDocumentsPanel({
  brandId,
  brandName,
  brandNameAr,
}: {
  brandId: string;
  brandName: string;
  brandNameAr: string;
}) {
  const [docsByBrand, setDocsByBrand] =
    useState<Record<string, BrandLegalDocument[]>>(INITIAL_LEGAL_DOCS);
  const [customDocs, setCustomDocs] = useState<BrandLegalDocument[]>([]);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [uploadCategory, setUploadCategory] = useState<LegalDocCategory>("OMPIC");
  const [uploadRef, setUploadRef] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<BrandLegalDocument | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const sync = () => {
      const all = loadAllCustomLegalDocs();
      setCustomDocs(all[brandId.toLowerCase()] ?? []);
    };
    sync();
    window.addEventListener(BRANDS_UPDATED_EVENT, sync);
    return () => window.removeEventListener(BRANDS_UPDATED_EVENT, sync);
  }, [brandId]);

  const brandDocs = [...customDocs, ...(docsByBrand[brandId] ?? [])];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setUploadError("يرجى اختيار ملف بصيغة PDF فقط.");
      return;
    }

    const sizeMb = file.size / (1024 * 1024);
    const formattedSize =
      sizeMb >= 1 ? `${sizeMb.toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`;

    const objectUrl = URL.createObjectURL(file);
    const catInfo = CATEGORY_LABELS[uploadCategory];
    const newDoc: BrandLegalDocument = {
      id: `doc-${Date.now()}`,
      brandId,
      category: uploadCategory,
      titleAr: `${catInfo.ar} — ${brandNameAr}`,
      titleFr: `${catInfo.fr} — ${brandName}`,
      referenceNumber: uploadRef.trim() || `${uploadCategory}-${Date.now().toString().slice(-6)}`,
      issuedDate: new Date().toISOString().slice(0, 10),
      fileSize: formattedSize,
      fileName: file.name,
      objectUrl,
      status: "VERIFIED",
    };

    addCustomLegalDocs(brandId, [newDoc]);

    setUploadRef("");
    setShowUploadForm(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDownloadDoc = (doc: BrandLegalDocument) => {
    if (doc.objectUrl) {
      const a = document.createElement("a");
      a.href = doc.objectUrl;
      a.download = doc.fileName;
      a.click();
      return;
    }
    const content = [
      "MLAHFNA HOLDING OS — ARCHIVE LÉGALE OFFICIELLE",
      `Brand: ${brandName} (${brandNameAr})`,
      `Category: ${doc.category}`,
      `Title (AR): ${doc.titleAr}`,
      `Title (FR): ${doc.titleFr}`,
      `Reference: ${doc.referenceNumber}`,
      `Issued Date: ${doc.issuedDate}`,
      `File Name: ${doc.fileName}`,
      `Status: ${doc.status}`,
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = doc.fileName.replace(/\.pdf$/i, "-record.txt");
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = (doc: BrandLegalDocument) => {
    if (doc.objectUrl && doc.objectUrl.startsWith("blob:")) {
      URL.revokeObjectURL(doc.objectUrl);
    }
    removeCustomLegalDoc(brandId, doc.id);
    setCustomDocs((prev) => prev.filter((d) => d.id !== doc.id));
    setDocsByBrand((prev) => ({
      ...prev,
      [brandId]: (prev[brandId] ?? []).filter((d) => d.id !== doc.id),
    }));
    if (previewDoc?.id === doc.id) {
      setPreviewDoc(null);
    }
  };

  return (
    <div className="rounded-2xl bg-[#121418] border border-[#242F49] p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242F49] pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>الخزينة القانونية ووثائق OMPIC ({brandName})</span>
              <span className="text-[10px] font-mono bg-[#22C55E]/15 border border-[#22C55E]/40 text-[#22C55E] px-2 py-0.5 rounded-full tabular-nums">
                {brandDocs.length} PDF
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              شهادات تسجيل العلامة (OMPIC)، تصاريح M1، السجل التجاري (RC)، الشهادة السلبية، والوكالات القانونية
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowUploadForm((prev) => !prev);
            setUploadError(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-4 py-2 text-xs font-bold text-white cursor-pointer shadow-lg shadow-[#EF4444]/20 transition-all"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>رفع وثيقة PDF جديدة</span>
        </button>
      </div>

      {/* Upload Form */}
      {showUploadForm && (
        <div className="rounded-xl bg-[#1B1E2F] border border-[#242F49] p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                نوع الوثيقة القانونية
              </label>
              <select
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value as LegalDocCategory)}
                className="w-full rounded-xl bg-[#121418] border border-[#242F49] px-3 py-2 text-xs text-white focus:border-[#EF4444] focus:outline-none"
              >
                {Object.entries(CATEGORY_LABELS).map(([key, labels]) => (
                  <option key={key} value={key} className="bg-[#121418] text-white">
                    {labels.ar}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                المرجع / رقم التسجيل (OMPIC / RC)
              </label>
              <input
                type="text"
                value={uploadRef}
                onChange={(e) => setUploadRef(e.target.value)}
                placeholder="مثال: OMPIC-MA-284910"
                className="w-full rounded-xl bg-[#121418] border border-[#242F49] px-3 py-2 text-xs font-mono text-white placeholder:text-slate-500 focus:border-[#EF4444] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                ملف PDF
              </label>
              <label className="flex items-center justify-center gap-2 w-full rounded-xl bg-[#121418] border border-dashed border-[#EF4444]/60 hover:border-[#EF4444] px-3 py-2 text-xs font-bold text-white cursor-pointer transition-colors">
                <Upload className="h-3.5 w-3.5 text-[#EF4444]" />
                <span>اختر ملف PDF...</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {uploadError && (
            <div className="flex items-center gap-2 text-xs text-[#EF4444]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}
        </div>
      )}

      {/* Documents List (Staggered 80ms) */}
      {brandDocs.length === 0 ? (
        <div className="rounded-xl bg-[#1B1E2F]/50 border border-[#242F49] p-6 text-center text-xs text-slate-400">
          لا توجد وثائق PDF مسجلة حالياً لـ {brandName}. اضغط على &quot;رفع وثيقة PDF جديدة&quot; لإضافة ملف.
        </div>
      ) : (
        <StaggeredContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {brandDocs.map((doc) => (
            <StaggeredItem
              key={doc.id}
              className="rounded-xl bg-[#1B1E2F] border border-[#242F49] hover:border-[#EF4444]/50 p-3.5 flex flex-col justify-between gap-3 transition-all"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30">
                    {doc.category}
                  </span>
                  <span className="text-[10px] font-mono text-[#22C55E] font-bold">
                    VERIFIED
                  </span>
                </div>

                <div className="flex items-start gap-2 pt-1">
                  <FileText className="h-4 w-4 text-[#EF4444] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{doc.titleAr}</p>
                    <p dir="ltr" className="text-[10px] font-mono text-slate-400 truncate tabular-nums text-start">
                      {doc.referenceNumber} • {doc.issuedDate} • {doc.fileSize}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#242F49] text-[11px]">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(doc)}
                    className="inline-flex items-center gap-1 font-bold text-white hover:text-[#EF4444] cursor-pointer transition-colors"
                  >
                    <Eye className="h-3.5 w-3.5 text-[#EF4444]" />
                    <span>معاينة</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadDoc(doc)}
                    className="inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer transition-colors"
                  >
                    <Download className="h-3.5 w-3.5 text-[#22C55E]" />
                    <span>تحميل</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(doc)}
                  className="inline-flex items-center gap-1 text-slate-400 hover:text-[#EF4444] cursor-pointer transition-colors"
                  title="حذف الوثيقة"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>حذف</span>
                </button>
              </div>
            </StaggeredItem>
          ))}
        </StaggeredContainer>
      )}

      {/* Center Preview Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={() => setPreviewDoc(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
          />
          <div className="relative z-10 w-[92vw] max-w-4xl bg-[#121418] border border-[#242F49] rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 fade-in duration-200 flex flex-col max-h-[88vh]">
            <div className="bg-[#1B1E2F] border-b border-[#242F49] px-5 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <FileText className="h-5 w-5 text-[#EF4444]" />
                <div>
                  <h4 className="text-sm font-bold text-white">{previewDoc.titleAr}</h4>
                  <p dir="ltr" className="text-[11px] font-mono text-slate-400 tabular-nums text-start">
                    {previewDoc.fileName} • {previewDoc.referenceNumber}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {previewDoc.objectUrl && (
                  <a
                    href={previewDoc.objectUrl}
                    download={previewDoc.fileName}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#121418] border border-[#242F49] hover:border-[#22C55E] px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <Download className="h-3.5 w-3.5 text-[#22C55E]" />
                    <span>تحميل</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 rounded-xl bg-[#121418] border border-[#242F49] hover:border-[#EF4444] text-slate-300 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="p-5 overflow-y-auto flex-1">
              {previewDoc.objectUrl ? (
                <iframe
                  src={previewDoc.objectUrl}
                  title={previewDoc.titleFr}
                  className="w-full h-[68vh] rounded-xl border border-[#242F49] bg-white"
                />
              ) : (
                <div className="rounded-xl bg-[#1B1E2F] border border-[#242F49] p-6 space-y-4 text-xs">
                  <div className="flex items-center justify-between border-b border-[#242F49] pb-3">
                    <span className="font-mono font-bold text-[#EF4444] text-sm">
                      ROYAUME DU MAROC — ARCHIVE LÉGALE OFFICIELLE
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#22C55E]/15 border border-[#22C55E]/40 text-[#22C55E] font-mono font-bold">
                      VERIFIED
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono">
                    <div className="p-3 rounded-xl bg-[#121418] border border-[#242F49]">
                      <span className="text-[10px] text-slate-400 block">MARQUE / BRAND</span>
                      <span className="text-white font-bold">{brandName} ({brandNameAr})</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#121418] border border-[#242F49]">
                      <span className="text-[10px] text-slate-400 block">RÉFÉRENCE / N° DÉPÔT</span>
                      <span className="text-white font-bold tabular-nums">{previewDoc.referenceNumber}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#121418] border border-[#242F49]">
                      <span className="text-[10px] text-slate-400 block">CATÉGORIE</span>
                      <span className="text-white font-bold">{previewDoc.titleFr}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#121418] border border-[#242F49]">
                      <span className="text-[10px] text-slate-400 block">DATE D&apos;ÉMISSION</span>
                      <span className="text-white font-bold tabular-nums">{previewDoc.issuedDate}</span>
                    </div>
                  </div>
                  <p className="text-slate-400 leading-relaxed pt-2">
                    هذا السجل القانوني محفوظ ومؤمن ضمن خزينة العلامات التجارية لمجموعة ملاحفنا القابضة. يمكنك أيضاً رفع نسخة PDF ممسوحة ضوئياً لعرضها مباشرة هنا.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
