"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  Camera,
  CameraOff,
  QrCode,
  CheckCircle2,
  AlertTriangle,
  X,
  ArrowLeft,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  Factory,
  Check,
  AlertOctagon,
  Sparkles,
  Scissors,
  Layers,
  Wrench,
  CheckSquare,
  Package,
} from "lucide-react";
import {
  USINE_STAGES,
  type UsineStage,
  type UsineWorkOrder,
} from "@/features/usine/usine-engine";

// Default batch lookup for instant tablet UI response
const PRESET_BATCHES: Record<string, {
  ordreDeFabId: string;
  brandCode: string;
  outputSku: string;
  name: string;
  currentStage: UsineStage;
  targetQty: number;
  completedQty: number;
  spec: string;
}> = {
  "OF-2026-001": {
    ordreDeFabId: "OF-2026-001",
    brandCode: "MLAHFNA",
    outputSku: "MLH-MLF-SOI-0001",
    name: "ملحفة حرير ملكي أزرق سماوي",
    currentStage: "ASSEMBLY",
    targetQty: 120,
    completedQty: 40,
    spec: "Standard Fabric (Rolls)",
  },
  "OF-2026-002": {
    ordreDeFabId: "OF-2026-002",
    brandCode: "DÔU",
    outputSku: "DOU-LED-PRO-0012",
    name: "إضاءة ليد معمارية دقيقة 24V",
    currentStage: "ASSEMBLY",
    targetQty: 80,
    completedQty: 20,
    spec: "Size M/L (Standard)",
  },
  "OF-2026-003": {
    ordreDeFabId: "OF-2026-003",
    brandCode: "SABR",
    outputSku: "SAB-ABY-EMB-008",
    name: "عباية حرير كريب مطرزة يدوياً",
    currentStage: "QUALITY",
    targetQty: 50,
    completedQty: 15,
    spec: "Size S/M (Standard)",
  },
};

const STATIONS: { id: UsineStage; labelAr: string; labelEn: string; icon: React.ElementType }[] = [
  { id: "CUT", labelAr: "الفصالة والقص", labelEn: "CUTTING", icon: Scissors },
  { id: "ASSEMBLY", labelAr: "الخياطة والتجميع", labelEn: "ASSEMBLY / SEWING", icon: Layers },
  { id: "QUALITY", labelAr: "مراقبة الجودة", labelEn: "QUALITY CONTROL", icon: CheckSquare },
  { id: "PACKING", labelAr: "التعبئة والتغليف", labelEn: "PACKING", icon: Package },
  { id: "WMS_READY", labelAr: "تسليم المستودع WMS", labelEn: "WMS READY", icon: Sparkles },
];

const PREDEFINED_DEFECTS = [
  {
    id: "FABRIC_FLAW",
    titleAr: "عيب قماش أو تمزق",
    titleEn: "Fabric Flaw / Tear",
    desc: "نسيج تالف، خيوط مشدودة، أو بقع صباغة",
  },
  {
    id: "MACHINE_ERROR",
    titleAr: "عطل ماكينة وتوقف",
    titleEn: "Machine Error / Jam",
    desc: "انقطاع خيط المكوك أو انحراف إبرة الخياطة",
  },
  {
    id: "STITCH_DEFECT",
    titleAr: "عيب خياطة أو درزة",
    titleEn: "Stitch / Hemming Defect",
    desc: "غرز غير مستقيمة أو تفكك الحاشية الجانبية",
  },
  {
    id: "DIMENSION_MISMATCH",
    titleAr: "اختلاف المقاسات (Standard Sizing)",
    titleEn: "Dimension Mismatch",
    desc: "قياس القطعة أصغر أو أكبر من مواصفات الدفعة",
  },
];

export function UsineTabletOperatorClient() {
  const [workerId, setWorkerId] = useState("W-042 [فاطمة الزهراء]");
  const [station, setStation] = useState<UsineStage>("ASSEMBLY");
  const [lotQrCode, setLotQrCode] = useState("OF-2026-001");
  const [manualInput, setManualInput] = useState("");
  const [currentBatch, setCurrentBatch] = useState(PRESET_BATCHES["OF-2026-001"]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [defectModalOpen, setDefectModalOpen] = useState(false);
  const [selectedDefect, setSelectedDefect] = useState<string>("FABRIC_FLAW");

  // Notifications
  const [statusToast, setStatusToast] = useState<{
    type: "SUCCESS" | "DEFECT" | "ERROR";
    message: string;
    subtext?: string;
  } | null>(null);

  const [sourcingAlerts, setSourcingAlerts] = useState<
    Array<{
      componentSku: string;
      nameAr: string;
      availableMaterialQty: number;
      reorderThresholdQty: number;
      unit: string;
    }>
  >([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const html5QrCodeRef = useRef<unknown>(null);
  const scannerContainerId = "usine-tablet-camera-viewport";

  // Audio synthesizer for glove-friendly audible feedback
  const playBeep = useCallback(
    (type: "SUCCESS" | "DEFECT" | "ERROR") => {
      if (!soundEnabled || typeof window === "undefined") return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        if (type === "SUCCESS") {
          // Cheerful high double beep
          osc.type = "sine";
          osc.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
          osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1); // A5
          gain.gain.setValueAtTime(0.3, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.22);
          osc.start();
          osc.stop(ctx.currentTime + 0.22);
        } else if (type === "DEFECT") {
          // Warning tone
          osc.type = "triangle";
          osc.frequency.setValueAtTime(440, ctx.currentTime);
          osc.frequency.setValueAtTime(330, ctx.currentTime + 0.1);
          gain.gain.setValueAtTime(0.4, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.3);
          osc.start();
          osc.stop(ctx.currentTime + 0.3);
        } else {
          // Low error buzz
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(160, ctx.currentTime);
          gain.gain.setValueAtTime(0.5, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.35);
          osc.start();
          osc.stop(ctx.currentTime + 0.35);
        }
      } catch {
        // AudioContext not permitted or muted
      }
    },
    [soundEnabled]
  );

  // Fullscreen toggle for true kiosk tablet experience
  const toggleFullscreen = () => {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  // QR Scanning & Batch Selection Handler
  const handleSelectLot = useCallback((code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setLotQrCode(clean);

    if (PRESET_BATCHES[clean]) {
      setCurrentBatch(PRESET_BATCHES[clean]);
      setStation(PRESET_BATCHES[clean].currentStage);
    } else {
      // Dynamic fallback for custom lot numbers scanned via QR
      setCurrentBatch((prev) => ({
        ...prev,
        ordreDeFabId: clean,
        outputSku: clean.startsWith("OF-") ? `MLH-${clean}` : clean,
      }));
    }

    setStatusToast({
      type: "SUCCESS",
      message: `تم التعرف على الدفعة: ${clean}`,
      subtext: "جاهز لتسجيل إتمام المحطة أو فحص الجودة",
    });
    playBeep("SUCCESS");
  }, [playBeep]);

  // Core API Submission (COMPLETE STATION or REPORT DEFECT)
  const submitStationAction = async (action: "COMPLETE" | "REPORT_DEFECT", defectReason?: string) => {
    if (isProcessing) return;
    setIsProcessing(true);
    setStatusToast(null);

    try {
      const payload = {
        lot_qr_code: lotQrCode,
        station: station,
        worker_id: workerId,
        action: action,
        ...(defectReason ? { defect_reason: defectReason } : {}),
      };

      const res = await fetch("/api/usine/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (json.success) {
        if (action === "COMPLETE") {
          // Increment locally
          setCurrentBatch((prev) => ({
            ...prev,
            completedQty: Math.min(prev.completedQty + 1, prev.targetQty),
          }));
          playBeep("SUCCESS");
          setStatusToast({
            type: "SUCCESS",
            message: "تم إتمام المحطة بنجاح ✓",
            subtext: `الدفعة: ${lotQrCode} • المحطة: ${station} • العامل: ${workerId}`,
          });
        } else {
          playBeep("DEFECT");
          setStatusToast({
            type: "DEFECT",
            message: "تم تسجيل العيب في سجل الجودة ⚠️",
            subtext: `السبب: ${defectReason ?? "غير محدد"} • الدفعة: ${lotQrCode}`,
          });
          setDefectModalOpen(false);
        }

        // Handle sourcing alerts
        const alerts = json.sourcing_alerts || json.data?.sourcingAlerts || [];
        if (alerts.length > 0) {
          setSourcingAlerts(alerts);
        } else {
          setSourcingAlerts([]);
        }
      } else {
        playBeep("ERROR");
        setStatusToast({
          type: "ERROR",
          message: "تعذر تسجيل العملية",
          subtext: json.error || "خطأ في الاتصال بالخادم",
        });
      }
    } catch {
      playBeep("ERROR");
      setStatusToast({
        type: "ERROR",
        message: "فشل في الاتصال بشبكة المصنع",
        subtext: "يرجى التحقق من اتصال الواي فاي في ورشة التصنيع",
      });
    } finally {
      setIsProcessing(false);
      // Auto refocus on barcode input
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  };

  // Camera QR Reader Lifecycle
  useEffect(() => {
    let isMounted = true;

    async function startCamera() {
      if (!cameraActive || typeof window === "undefined") return;

      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (!isMounted) return;

        const scanner = new Html5Qrcode(scannerContainerId);
        html5QrCodeRef.current = scanner;

        await scanner.start(
          { facingMode: "environment" },
          {
            fps: 12,
            qrbox: { width: 260, height: 260 },
          },
          (decodedText) => {
            handleSelectLot(decodedText);
            setCameraActive(false);
          },
          () => {
            // Frame scan failure callback (silent)
          }
        );
      } catch (err) {
        console.warn("Camera start failed:", err);
        setCameraActive(false);
      }
    }

    if (cameraActive) {
      startCamera();
    } else if (html5QrCodeRef.current) {
      const scanner = html5QrCodeRef.current as {
        stop: () => Promise<void>;
        clear: () => void;
      };
      scanner
        .stop()
        .then(() => scanner.clear())
        .catch(() => {});
      html5QrCodeRef.current = null;
    }

    return () => {
      isMounted = false;
      if (html5QrCodeRef.current) {
        const scanner = html5QrCodeRef.current as {
          stop: () => Promise<void>;
          clear: () => void;
        };
        scanner
          .stop()
          .then(() => scanner.clear())
          .catch(() => {});
        html5QrCodeRef.current = null;
      }
    };
  }, [cameraActive, handleSelectLot]);

  // Keep hardware barcode scanner input focused
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const progressPercent = Math.round(
    (currentBatch.completedQty / currentBatch.targetQty) * 100
  );

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-brand-canvas text-brand-ice flex flex-col justify-between select-none overflow-x-hidden font-sans p-3 sm:p-6"
    >
      {/* 1. TOP HEADER & KIOSK STATUS BAR */}
      <header className="rounded-2xl bg-brand-surface border border-brand-muted/30 p-3 sm:p-4 shadow-2xl flex flex-wrap items-center justify-between gap-3">
        {/* Left: Identity & Back */}
        <div className="flex items-center gap-3">
          <Link
            href="/usine"
            className="min-h-[56px] min-w-[56px] px-4 rounded-xl bg-brand-canvas hover:bg-brand-primary/20 border border-brand-muted/40 text-brand-ice flex items-center justify-center gap-2 font-bold transition-all cursor-pointer"
            title="الرجوع إلى لوحة المصنع"
          >
            <ArrowLeft className="h-6 w-6 text-brand-ice" />
            <span className="hidden md:inline text-sm">الخروج من التابلت</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <div className="h-12 w-12 rounded-xl bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center text-brand-ice">
              <Factory className="h-6 w-6 text-brand-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  شاشة المشغل الميدانية (Tablet Kiosk)
                </h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-black bg-semantic-success/20 text-semantic-success border border-semantic-success/40">
                  LIVE
                </span>
              </div>
              <p className="text-xs text-brand-muted">
                محطات تصنيع MLAHFNA SARL AU • تسجيل فوري ومقاوم للقفازات
              </p>
            </div>
          </div>
        </div>

        {/* Center / Right: Worker Chip, Audio, Fullscreen Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Worker ID Chip (Touch target min 56px) */}
          <div className="min-h-[56px] px-4 rounded-xl bg-brand-canvas border border-brand-muted/40 flex items-center gap-3">
            <span className="text-xs text-brand-muted font-bold">العامل المشغل:</span>
            <input
              type="text"
              value={workerId}
              onChange={(e) => setWorkerId(e.target.value)}
              className="font-mono text-sm sm:text-base font-black text-brand-ice bg-transparent border-none focus:outline-none w-36 sm:w-48 text-start"
              placeholder="معرف المشغل"
            />
          </div>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="min-h-[56px] min-w-[56px] rounded-xl bg-brand-canvas border border-brand-muted/40 text-brand-ice flex items-center justify-center hover:bg-brand-primary/20 transition-all cursor-pointer"
            title={soundEnabled ? "كتم التنبيه الصوتي" : "تفعيل التنبيه الصوتي"}
          >
            {soundEnabled ? (
              <Volume2 className="h-6 w-6 text-brand-ice" />
            ) : (
              <VolumeX className="h-6 w-6 text-brand-muted" />
            )}
          </button>

          {/* Fullscreen Kiosk Mode Toggle */}
          <button
            type="button"
            onClick={toggleFullscreen}
            className="min-h-[56px] min-w-[56px] rounded-xl bg-brand-canvas border border-brand-muted/40 text-brand-ice flex items-center justify-center hover:bg-brand-primary/20 transition-all cursor-pointer"
            title="ملء الشاشة"
          >
            {isFullscreen ? (
              <Minimize2 className="h-6 w-6 text-brand-ice" />
            ) : (
              <Maximize2 className="h-6 w-6 text-brand-ice" />
            )}
          </button>
        </div>
      </header>

      {/* 2. SOURCING ALERTS BANNER (FABRIC / INVENTORY SHORTAGE WARNING) */}
      {sourcingAlerts.length > 0 && (
        <div className="my-3 rounded-2xl bg-semantic-warning/20 border-2 border-semantic-warning p-4 shadow-xl flex items-center justify-between gap-4 animate-pulse">
          <div className="flex items-center gap-3.5">
            <AlertTriangle className="h-8 w-8 text-semantic-warning shrink-0" />
            <div>
              <h3 className="text-base sm:text-lg font-black text-semantic-warning">
                ⚠️ تنبيه نقص المواد الأولية (Sourcing Low-Stock Alert)
              </h3>
              <div className="text-xs sm:text-sm text-brand-ice font-medium space-y-1">
                {sourcingAlerts.map((alt, idx) => (
                  <p key={idx}>
                    {alt.nameAr} ({alt.componentSku}) — متبقي في المخزن:{" "}
                    <span className="font-mono font-black text-semantic-warning">
                      {alt.availableMaterialQty} {alt.unit}
                    </span>{" "}
                    (الحد الأدنى الحرج: {alt.reorderThresholdQty} {alt.unit})
                  </p>
                ))}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSourcingAlerts([])}
            className="min-h-[56px] min-w-[56px] rounded-xl bg-brand-canvas/60 text-brand-ice flex items-center justify-center hover:bg-brand-canvas"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      )}

      {/* 3. STATUS FEEDBACK TOAST BANNER */}
      {statusToast && (
        <div
          className={`my-3 rounded-2xl border-2 p-4 shadow-2xl flex items-center justify-between gap-4 transition-all ${
            statusToast.type === "SUCCESS"
              ? "bg-semantic-success/20 border-semantic-success text-semantic-success"
              : statusToast.type === "DEFECT"
              ? "bg-semantic-danger/20 border-semantic-danger text-semantic-danger"
              : "bg-semantic-danger/30 border-semantic-danger text-white"
          }`}
        >
          <div className="flex items-center gap-3">
            {statusToast.type === "SUCCESS" ? (
              <CheckCircle2 className="h-8 w-8 shrink-0 text-semantic-success" />
            ) : (
              <AlertOctagon className="h-8 w-8 shrink-0 text-semantic-danger" />
            )}
            <div>
              <p className="text-lg sm:text-xl font-black">{statusToast.message}</p>
              {statusToast.subtext && (
                <p className="text-xs sm:text-sm text-brand-ice/90 font-mono">
                  {statusToast.subtext}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStatusToast(null)}
            className="min-h-[56px] min-w-[56px] rounded-xl bg-brand-canvas/40 flex items-center justify-center"
          >
            <X className="h-6 w-6 text-brand-ice" />
          </button>
        </div>
      )}

      {/* 4. MAIN WORKSPACE GRID */}
      <main className="my-4 grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 items-stretch">
        {/* LEFT COLUMN (lg:col-span-5): SCANNER & BATCH PRESETS */}
        <section className="lg:col-span-5 rounded-3xl bg-brand-surface border border-brand-muted/30 p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-2xl">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <QrCode className="h-6 w-6 text-brand-primary" />
                <h2 className="text-lg font-black text-white">مسح كود الدفعة (Lot QR)</h2>
              </div>
              <span className="text-xs font-mono font-bold text-brand-muted">
                CAM / LASER GUN
              </span>
            </div>

            {/* Critical Scanner Input for Hardware Laser Guns */}
            <div className="mb-4 space-y-1.5">
              <label className="text-xs sm:text-sm font-black text-brand-ice flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <QrCode className="h-4 w-4 text-brand-primary" />
                  <span>أدخل كود QR (Scanner Input):</span>
                </span>
                <span className="text-[10px] font-mono text-brand-muted">
                  جاهز لالتقاط المسح الآلي
                </span>
              </label>
              <div className="relative">
                <input
                  ref={inputRef}
                  type="text"
                  value={manualInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    setManualInput(val);
                    if (val.trim().length >= 4) {
                      handleSelectLot(val);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleSelectLot(manualInput);
                      setManualInput("");
                    }
                  }}
                  placeholder="أدخل كود QR أو امسح بمسدس الباركود..."
                  className="w-full min-h-[56px] px-4 rounded-xl bg-brand-canvas border-2 border-brand-primary/60 focus:border-semantic-success font-mono text-lg font-black text-brand-ice placeholder:text-brand-muted/40 transition-colors"
                />
              </div>
            </div>

            {/* Camera Viewport / Placeholder */}
            <div className="relative overflow-hidden rounded-2xl bg-brand-canvas border-2 border-dashed border-brand-muted/40 min-h-[220px] sm:min-h-[260px] flex flex-col items-center justify-center p-4">
              {cameraActive ? (
                <div
                  id={scannerContainerId}
                  className="w-full h-full min-h-[240px] rounded-xl overflow-hidden"
                />
              ) : (
                <div className="text-center space-y-3">
                  <div className="mx-auto h-16 w-16 rounded-2xl bg-brand-surface border border-brand-muted/30 flex items-center justify-center">
                    <Camera className="h-8 w-8 text-brand-muted" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-brand-ice">
                      كاميرا التابلت أو ماسح الباركود اللاسلكي
                    </p>
                    <p className="text-xs text-brand-muted">
                      قم بتوجيه الكاميرا إلى كود الـ QR المطبوع على تذكرة الـ Lot
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Camera Control Button (Touch Target min 56px) */}
            <div className="mt-3">
              <button
                type="button"
                onClick={() => setCameraActive((prev) => !prev)}
                className={`w-full min-h-[56px] rounded-xl font-black text-base flex items-center justify-center gap-3 transition-all cursor-pointer ${
                  cameraActive
                    ? "bg-semantic-danger text-white"
                    : "bg-brand-primary text-brand-canvas hover:brightness-110"
                }`}
              >
                {cameraActive ? (
                  <>
                    <CameraOff className="h-6 w-6" />
                    <span>إيقاف تشغيل الكاميرا</span>
                  </>
                ) : (
                  <>
                    <Camera className="h-6 w-6" />
                    <span>تشغيل كاميرا التابلت للمسح (Scan QR)</span>
                  </>
                )}
              </button>
            </div>

            {/* Hardware Scanner Manual Input with Laser Auto-Catch */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSelectLot(manualInput);
                setManualInput("");
              }}
              className="mt-4 space-y-2"
            >
              <label className="text-xs font-bold text-brand-muted block">
                مسح بالماسح الضوئي (USB/BT Laser Gun) أو إدخال يدوي:
              </label>
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  placeholder="OF-2026-001..."
                  className="flex-1 min-h-[56px] px-4 rounded-xl bg-brand-canvas border border-brand-muted/40 font-mono text-lg font-black text-brand-ice focus:border-brand-primary focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[56px] px-6 rounded-xl bg-brand-primary text-brand-canvas font-black text-base cursor-pointer hover:brightness-110 transition-all"
                >
                  تأكيد
                </button>
              </div>
            </form>
          </div>

          {/* Quick Batch Selector Chips (min-h-[56px] touch target) */}
          <div className="space-y-2 pt-2 border-t border-brand-muted/20">
            <span className="text-xs font-bold text-brand-muted block">
              اختيار سريع للدفعات التجريبية النشطة:
            </span>
            <div className="grid grid-cols-3 gap-2">
              {Object.keys(PRESET_BATCHES).map((code) => {
                const b = PRESET_BATCHES[code];
                const isSelected = lotQrCode === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleSelectLot(code)}
                    className={`min-h-[56px] p-2 rounded-xl text-xs font-black font-mono flex flex-col items-center justify-center transition-all cursor-pointer border ${
                      isSelected
                        ? "bg-brand-primary/30 border-brand-primary text-white shadow-lg"
                        : "bg-brand-canvas/70 border-brand-muted/30 text-brand-ice hover:bg-brand-canvas"
                    }`}
                  >
                    <span>{code}</span>
                    <span className="text-[10px] text-brand-muted font-sans">{b.brandCode}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN (lg:col-span-7): ACTIVE BATCH & MASSIVE WORKER ACTIONS */}
        <section className="lg:col-span-7 rounded-3xl bg-brand-surface border border-brand-muted/30 p-5 sm:p-6 flex flex-col justify-between gap-6 shadow-2xl">
          {/* Station Selector Bar (Touch targets min-h-[56px]) */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-brand-muted">المحطة الحالية المستهدفة:</span>
              <span className="font-mono text-xs font-black text-brand-primary uppercase">
                STATION: {station}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {STATIONS.map((st) => {
                const Icon = st.icon;
                const isCurrent = station === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStation(st.id)}
                    className={`min-h-[56px] px-3 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2.5 transition-all cursor-pointer border ${
                      isCurrent
                        ? "bg-brand-primary text-brand-canvas border-brand-ice shadow-xl font-black"
                        : "bg-brand-canvas/80 border-brand-muted/30 text-brand-ice hover:bg-brand-canvas"
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <div className="text-start leading-tight">
                      <div>{st.labelAr}</div>
                      <div className="text-[10px] opacity-75 font-mono">{st.labelEn}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Current Batch Info Card (Huge JetBrains Mono Numbers) */}
          <div className="rounded-2xl bg-brand-canvas border-2 border-brand-muted/40 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-muted/20 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-brand-primary/20 text-brand-ice border border-brand-primary/40 font-mono">
                  {currentBatch.brandCode}
                </span>
                <span className="text-xs text-brand-muted font-mono">
                  {currentBatch.ordreDeFabId}
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-brand-muted">
                مواصفات: {currentBatch.spec}
              </span>
            </div>

            <div>
              <p className="text-xs text-brand-muted font-bold">كود المنتج SKU:</p>
              <h2 className="font-mono text-2xl sm:text-4xl font-black text-brand-ice tracking-wider break-all tabular-nums">
                {currentBatch.outputSku}
              </h2>
              <p className="text-sm sm:text-base font-bold text-white mt-1">
                {currentBatch.name}
              </p>
            </div>

            {/* Progress Counter & Bar */}
            <div className="space-y-2 pt-2">
              <div className="flex items-baseline justify-between font-mono tabular-nums">
                <span className="text-xs font-bold text-brand-muted font-sans">
                  إنجاز الدفعة:
                </span>
                <span className="text-2xl sm:text-3xl font-black text-white">
                  {currentBatch.completedQty}{" "}
                  <span className="text-sm text-brand-muted">/ {currentBatch.targetQty} PCS</span>
                </span>
              </div>
              <div className="w-full h-4 rounded-full bg-brand-surface overflow-hidden border border-brand-muted/30">
                <div
                  className="h-full bg-gradient-to-r from-brand-primary to-semantic-success transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* 5. MASSIVE ACTION BUTTONS */}
          <div className="space-y-3 pt-2">
            {/* HUGE COMPLETE BUTTON */}
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => submitStationAction("COMPLETE")}
              className="w-full h-20 sm:h-24 min-h-[72px] rounded-2xl bg-semantic-success hover:brightness-110 active:scale-[0.98] text-brand-canvas font-black text-2xl sm:text-3xl shadow-2xl flex items-center justify-center gap-4 transition-all cursor-pointer uppercase tracking-wider disabled:opacity-50"
            >
              <Check className="h-8 w-8 stroke-[3]" />
              <span>
                {isProcessing ? "جاري التسجيل..." : `COMPLETE STATION (إتمام ${station})`}
              </span>
            </button>

            {/* SECONDARY RED REPORT DEFECT BUTTON */}
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => setDefectModalOpen(true)}
              className="w-full min-h-[56px] rounded-2xl bg-semantic-danger/90 hover:bg-semantic-danger active:scale-[0.98] text-white font-black text-lg sm:text-xl shadow-xl flex items-center justify-center gap-3 transition-all cursor-pointer disabled:opacity-50"
            >
              <AlertTriangle className="h-6 w-6" />
              <span>REPORT DEFECT (تسجيل عيب في القطعة)</span>
            </button>
          </div>
        </section>
      </main>

      {/* 6. DEFECT SELECTION MODAL (TOUCH OPTIMIZED, PREDEFINED REASONS) */}
      {defectModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-3xl bg-brand-surface border-2 border-semantic-danger/40 p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-brand-muted/20 pb-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-semantic-danger/20 border border-semantic-danger/40 flex items-center justify-center text-semantic-danger">
                  <AlertOctagon className="h-7 w-7" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white">تسجيل عيب جودة (Report Defect)</h3>
                  <p className="text-xs text-brand-muted">
                    اختر سبب الخلل لمنع إدخال سجلات فارغة وحساب التكلفة الضائعة
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDefectModalOpen(false)}
                className="min-h-[56px] min-w-[56px] rounded-xl bg-brand-canvas text-brand-ice flex items-center justify-center"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* 4 Predefined Reasons (Touch targets min-h-[56px]) */}
            <div className="space-y-3">
              {PREDEFINED_DEFECTS.map((df) => {
                const isSelected = selectedDefect === df.id;
                return (
                  <button
                    key={df.id}
                    type="button"
                    onClick={() => setSelectedDefect(df.id)}
                    className={`w-full min-h-[56px] p-4 rounded-2xl border text-start flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? "bg-semantic-danger/25 border-semantic-danger text-white shadow-lg"
                        : "bg-brand-canvas border-brand-muted/30 text-brand-ice hover:bg-brand-canvas/80"
                    }`}
                  >
                    <div>
                      <div className="text-base font-black">{df.titleAr}</div>
                      <div className="text-xs text-brand-muted font-mono">{df.titleEn}</div>
                      <div className="text-xs text-brand-ice/80 mt-1">{df.desc}</div>
                    </div>
                    <div
                      className={`h-6 w-6 rounded-full border-2 flex items-center justify-center ${
                        isSelected
                          ? "border-semantic-danger bg-semantic-danger"
                          : "border-brand-muted"
                      }`}
                    >
                      {isSelected && <div className="h-2.5 w-2.5 rounded-full bg-white" />}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Modal Actions */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDefectModalOpen(false)}
                className="min-h-[56px] rounded-xl bg-brand-canvas border border-brand-muted/40 font-bold text-brand-ice hover:bg-brand-canvas/70 cursor-pointer"
              >
                إلغاء التراجع
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => submitStationAction("REPORT_DEFECT", selectedDefect)}
                className="min-h-[56px] rounded-xl bg-semantic-danger text-white font-black text-lg hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
              >
                {isProcessing ? "جاري الإرسال..." : "تأكيد تسجيل العيب"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. FOOTER BAR */}
      <footer className="mt-2 text-center text-xs font-mono text-brand-muted flex flex-wrap items-center justify-between gap-2 px-2">
        <span>MLAHFNA HOLDING OS • FACTORY FLOOR OPERATOR TERMINAL</span>
        <span className="tabular-nums">IP: LOCAL-KIOSK • V2.4-STABLE</span>
      </footer>
    </div>
  );
}
