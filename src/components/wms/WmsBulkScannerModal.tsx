"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Camera,
  CameraOff,
  ScanLine,
  CheckCircle2,
  AlertTriangle,
  X,
  Trash2,
  Plus,
  ArrowRight,
  Layers,
  Sparkles,
  RotateCcw,
  Volume2,
  VolumeX,
  Check,
  Send,
  Boxes,
  Barcode,
  Mic,
  Minus,
} from "lucide-react";
import { FloatingVoiceAssistantButton } from "./FloatingVoiceAssistantButton";

export interface RecognizedBarcodeBox {
  rawValue: string;
  format: string;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface WmsBulkScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (codes: string[]) => void;
}

export function WmsBulkScannerModal({
  isOpen,
  onClose,
  onSuccess,
}: WmsBulkScannerModalProps) {
  // Screen mode: CAMERA_SCANNING vs REVIEW_LIST
  const [viewMode, setViewMode] = useState<"CAMERA" | "REVIEW">("CAMERA");

  // Accumulated captured codes (Set for uniqueness, array for display)
  const [scannedCodes, setScannedCodes] = useState<string[]>([]);
  const [activeBoxes, setActiveBoxes] = useState<RecognizedBarcodeBox[]>([]);
  const [manualCodeInput, setManualCodeInput] = useState("");
  const [batchQuantity, setBatchQuantity] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [submissionFeedback, setSubmissionFeedback] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Web Audio Synthesizer for multi-barcode beep
  const playBeep = useCallback(
    (count = 1) => {
      if (!soundEnabled || typeof window === "undefined") return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const now = ctx.currentTime;

        for (let i = 0; i < Math.min(count, 4); i++) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.type = "sine";
          osc.frequency.setValueAtTime(1046.5 + i * 180, now + i * 0.08); // C6 arpeggio
          gain.gain.setValueAtTime(0.25, now + i * 0.08);
          gain.gain.linearRampToValueAtTime(0.01, now + i * 0.08 + 0.07);

          osc.start(now + i * 0.08);
          osc.stop(now + i * 0.08 + 0.07);
        }
      } catch {
        // Audio muted or not allowed
      }
    },
    [soundEnabled]
  );

  // Initialize and run Camera Stream with Multi-Barcode Detector Frame Processor
  useEffect(() => {
    let isRunning = true;

    async function initCamera() {
      if (!isOpen || viewMode !== "CAMERA") return;

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        if (!isRunning) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }

        // Check for Native Web BarcodeDetector with multi-code capability
        const BarcodeDetectorClass = (window as unknown as { BarcodeDetector?: any }).BarcodeDetector;

        if (BarcodeDetectorClass) {
          const detector = new BarcodeDetectorClass({
            formats: ["qr_code", "code_128", "code_39", "ean_13", "data_matrix"],
          });

          const processFrame = async () => {
            if (!isRunning || !videoRef.current || videoRef.current.readyState < 2) {
              if (isRunning) animFrameRef.current = requestAnimationFrame(processFrame);
              return;
            }

            try {
              // DETECT MULTIPLE CODES SIMULTANEOUSLY IN ONE FRAME
              const detections: any[] = await detector.detect(videoRef.current);

              if (detections && detections.length > 0) {
                const videoEl = videoRef.current;
                const vWidth = videoEl.videoWidth || 1280;
                const vHeight = videoEl.videoHeight || 720;

                const boxes: RecognizedBarcodeBox[] = detections.map((det) => ({
                  rawValue: det.rawValue || "UNKNOWN",
                  format: det.format || "qr_code",
                  boundingBox: {
                    x: (det.boundingBox.x / vWidth) * 100,
                    y: (det.boundingBox.y / vHeight) * 100,
                    width: (det.boundingBox.width / vWidth) * 100,
                    height: (det.boundingBox.height / vHeight) * 100,
                  },
                }));

                setActiveBoxes(boxes);

                // Add any newly discovered codes to the collection
                let newFound = 0;
                setScannedCodes((prev) => {
                  const set = new Set(prev);
                  detections.forEach((d) => {
                    const clean = (d.rawValue || "").trim();
                    if (clean && !set.has(clean)) {
                      set.add(clean);
                      newFound++;
                    }
                  });
                  return Array.from(set);
                });

                if (newFound > 0) {
                  playBeep(detections.length);
                }
              } else {
                setActiveBoxes([]);
              }
            } catch {
              // Frame dropped, proceed to next frame
            }

            if (isRunning) {
              animFrameRef.current = requestAnimationFrame(processFrame);
            }
          };

          animFrameRef.current = requestAnimationFrame(processFrame);
        } else {
          // Fallback Simulation for environments without experimental BarcodeDetector
          console.info("Native BarcodeDetector not exposed; multi-scanner fallback running.");
        }
      } catch (err) {
        console.warn("Camera init failed:", err);
      }
    }

    if (isOpen && viewMode === "CAMERA") {
      initCamera();
    }

    return () => {
      isRunning = false;
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [isOpen, viewMode, playBeep]);

  // Handle removing misread code in Review Mode
  const handleRemoveCode = (codeToRemove: string) => {
    setScannedCodes((prev) => prev.filter((c) => c !== codeToRemove));
  };

  // Handle manual code addition in case of unreadable damaged barcode
  const handleAddManualCode = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = manualCodeInput.trim().toUpperCase();
    if (!clean) return;

    if (!scannedCodes.includes(clean)) {
      setScannedCodes((prev) => [clean, ...prev]);
      playBeep(1);
    }
    setManualCodeInput("");
  };

  // Submit bulk array to backend
  const handleConfirmAndSubmit = async () => {
    if (scannedCodes.length === 0 || isSubmitting) return;

    setIsSubmitting(true);
    setSubmissionFeedback(null);

    try {
      const res = await fetch("/api/wms/bulk-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scanned_codes: scannedCodes,
          quantity: batchQuantity,
          target_stage: "WMS_INTAKE",
          device_id: "ZEBRA_HANDHELD_01",
          location: "Entrepôt Ain Sebaa",
        }),
      });

      const json = await res.json();
      if (json.success) {
        setSubmissionFeedback({
          success: true,
          message: `تم اعتماد وتسجيل ${scannedCodes.length} كود (الكمية: ${batchQuantity}) بنجاح في نظام WMS ✓`,
        });
        playBeep(3);
        
        // Voice TTS Feedback requested by user:
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance("Carton received successfully. Next.");
          utterance.lang = "en-US";
          utterance.rate = 1.05;
          window.speechSynthesis.speak(utterance);
        }

        onSuccess?.(scannedCodes);

        // Auto close after brief celebration
        setTimeout(() => {
          onClose();
          setScannedCodes([]);
          setViewMode("CAMERA");
          setSubmissionFeedback(null);
        }, 1800);
      } else {
        setSubmissionFeedback({
          success: false,
          message: json.error || "خطأ أثناء تسجيل الحزمة في الخادم",
        });
      }
    } catch {
      setSubmissionFeedback({
        success: false,
        message: "فشل الاتصال بخادم WMS الرئيسي",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Simulated rapid multi-scan trigger for testing without physical camera feed
  const simulateMultiScanBurst = () => {
    const burst = [
      `SSCC-001-${Math.floor(1000 + Math.random() * 9000)}`,
      `SSCC-002-${Math.floor(1000 + Math.random() * 9000)}`,
      `OF-2026-${Math.floor(100 + Math.random() * 900)}`,
      `MLH-MLF-${Math.floor(1000 + Math.random() * 9000)}`,
    ];

    setScannedCodes((prev) => Array.from(new Set([...burst, ...prev])));
    setActiveBoxes([
      { rawValue: burst[0], format: "code_128", boundingBox: { x: 15, y: 25, width: 32, height: 20 } },
      { rawValue: burst[1], format: "code_128", boundingBox: { x: 55, y: 25, width: 32, height: 20 } },
      { rawValue: burst[2], format: "qr_code", boundingBox: { x: 20, y: 55, width: 25, height: 25 } },
      { rawValue: burst[3], format: "qr_code", boundingBox: { x: 60, y: 55, width: 25, height: 25 } },
    ]);
    playBeep(4);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 select-none font-sans">
      <div className="relative w-full max-w-2xl rounded-3xl bg-[#052659] border-2 border-[#5483B3]/40 shadow-2xl flex flex-col overflow-hidden max-h-[92vh]">
        {/* =================================================================== */}
        {/* TOP MODAL HEADER & MODE SWITCHER */}
        {/* =================================================================== */}
        <div className="p-4 sm:p-5 border-b border-[#5483B3]/30 bg-[#021024]/80 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#00F0FF]/15 border border-[#00F0FF]/40 flex items-center justify-center text-[#00F0FF] shadow-[0_0_15px_#00F0FF30]">
              <ScanLine className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-white font-mono">
                  ماسح الباركود الجماعي (Bulk Multi-Scanner)
                </h3>
                <span className="text-[10px] font-mono font-bold text-[#00F0FF] bg-[#00F0FF]/15 px-2 py-0.5 rounded-full border border-[#00F0FF]/30">
                  MULTI-DETECT
                </span>
              </div>
              <p className="text-xs text-[#7DA0CA] font-mono">
                التقاط أكواد QR متعددة و SSCC في لقطة واحدة متزامنة
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Dynamic Quantity Controller (Synced with Voice Command "Quantity 10") */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#021024] border border-[#5483B3]/40">
              <span className="text-[10px] font-mono text-[#7DA0CA] font-bold">QTY:</span>
              <button
                type="button"
                onClick={() => setBatchQuantity((q) => Math.max(1, q - 1))}
                className="h-6 w-6 rounded bg-[#052659] hover:bg-[#5483B3]/30 text-[#C1E8FF] flex items-center justify-center text-xs cursor-pointer"
                title="Decrease quantity"
              >
                <Minus className="h-3 w-3" />
              </button>
              <input
                type="number"
                min="1"
                value={batchQuantity}
                onChange={(e) => setBatchQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-8 text-center font-mono font-bold text-xs bg-transparent text-[#00F0FF] outline-none tabular-nums"
              />
              <button
                type="button"
                onClick={() => setBatchQuantity((q) => q + 1)}
                className="h-6 w-6 rounded bg-[#052659] hover:bg-[#5483B3]/30 text-[#C1E8FF] flex items-center justify-center text-xs cursor-pointer"
                title="Increase quantity"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              className="h-10 w-10 rounded-xl bg-[#021024] border border-[#5483B3]/40 flex items-center justify-center text-[#C1E8FF] hover:bg-[#5483B3]/20 transition-all cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-[#7DA0CA]" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-10 w-10 rounded-xl bg-[#021024] border border-[#5483B3]/40 flex items-center justify-center text-[#C1E8FF] hover:bg-[#FF0055]/20 hover:border-[#FF0055] transition-all cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* =================================================================== */}
        {/* VIEW 1: LIVE CAMERA WITH GLOWING NEON BOUNDING BOXES */}
        {/* =================================================================== */}
        {viewMode === "CAMERA" ? (
          <div className="flex-1 flex flex-col justify-between overflow-hidden p-4 sm:p-5 space-y-4">
            {/* Live Camera Viewport Area */}
            <div className="relative w-full aspect-video min-h-[300px] sm:min-h-[380px] rounded-2xl bg-[#021024] border-2 border-[#00F0FF]/50 overflow-hidden flex items-center justify-center shadow-[0_0_30px_rgba(0,240,255,0.2)]">
              {/* WebRTC Video Element */}
              <video
                ref={videoRef}
                playsInline
                muted
                className="w-full h-full object-cover"
              />

              {/* Laser Scan Guide Grid Lines */}
              <div className="absolute inset-0 border border-[#00F0FF]/20 pointer-events-none grid grid-cols-3 grid-rows-3">
                <div className="border-b border-r border-[#00F0FF]/15" />
                <div className="border-b border-r border-[#00F0FF]/15" />
                <div className="border-b border-[#00F0FF]/15" />
                <div className="border-b border-r border-[#00F0FF]/15" />
                <div className="border-b border-r border-[#00F0FF]/25 bg-[#00F0FF]/5" />
                <div className="border-b border-[#00F0FF]/15" />
                <div className="border-r border-[#00F0FF]/15" />
                <div className="border-r border-[#00F0FF]/15" />
                <div />
              </div>

              {/* DYNAMIC NEON GLOWING BOUNDING BOXES OVER EACH DETECTED CODE */}
              {activeBoxes.map((box, idx) => (
                <div
                  key={`${box.rawValue}-${idx}`}
                  style={{
                    left: `${box.boundingBox.x}%`,
                    top: `${box.boundingBox.y}%`,
                    width: `${box.boundingBox.width}%`,
                    height: `${box.boundingBox.height}%`,
                  }}
                  className="absolute z-20 border-2 border-[#00FF9D] bg-[#00FF9D]/15 rounded-lg shadow-[0_0_20px_#00FF9D80] animate-pulse pointer-events-none transition-all duration-150 flex items-start justify-start p-1"
                >
                  <span className="text-[10px] font-mono font-black text-[#021024] bg-[#00FF9D] px-1.5 py-0.5 rounded shadow">
                    {box.rawValue}
                  </span>
                </div>
              ))}

              {/* HUD Live Detection Counter Overlay */}
              <div className="absolute top-3 left-3 z-20 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#021024]/85 border border-[#00F0FF]/40 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-[#00FF9D] animate-ping" />
                <span className="text-xs font-mono font-black text-[#00F0FF]">
                  {scannedCodes.length} CODES CAPTURED
                </span>
              </div>

              {/* Simulation Testing Tooltip */}
              <button
                type="button"
                onClick={simulateMultiScanBurst}
                className="absolute bottom-3 left-3 z-20 px-3 py-1.5 rounded-xl bg-[#052659]/90 border border-[#5483B3]/40 text-[#C1E8FF] hover:bg-[#00F0FF]/20 text-[11px] font-mono font-bold cursor-pointer transition-all"
              >
                + محاكاة التقاط 4 أكواد معاً (Test Multi-Burst)
              </button>
            </div>

            {/* Bottom Controls Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <div className="text-xs font-mono text-[#7DA0CA]">
                <span>المسار المحدد: </span>
                <span className="text-[#C1E8FF] font-bold">WMS DÉPÔT CENTRAL AIN SEBAA</span>
              </div>

              {/* Review List CTA Button */}
              <button
                type="button"
                disabled={scannedCodes.length === 0}
                onClick={() => setViewMode("REVIEW")}
                className="w-full sm:w-auto h-13 px-6 rounded-2xl bg-gradient-to-r from-[#00F0FF] to-[#10B981] hover:brightness-110 active:scale-95 text-[#021024] font-mono text-sm font-black flex items-center justify-center gap-3 transition-all cursor-pointer shadow-[0_0_20px_rgba(0,240,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>مراجعة القائمة ({scannedCodes.length} كود)</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          /* =================================================================== */
          /* VIEW 2: REVIEW LIST SCREEN (DELETE MISREADS, ADD MANUAL, CONFIRM)   */
          /* =================================================================== */
          <div className="flex-1 flex flex-col justify-between overflow-hidden p-4 sm:p-5 space-y-4">
            {/* Feedback Message */}
            {submissionFeedback && (
              <div
                className={`p-4 rounded-2xl border flex items-center gap-3 font-mono text-xs font-bold ${
                  submissionFeedback.success
                    ? "bg-[#10B981]/20 border-[#10B981] text-[#10B981]"
                    : "bg-[#FF0055]/20 border-[#FF0055] text-[#FF0055]"
                }`}
              >
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>{submissionFeedback.message}</span>
              </div>
            )}

            {/* Manual Code Input Bar */}
            <form onSubmit={handleAddManualCode} className="flex gap-2">
              <input
                type="text"
                value={manualCodeInput}
                onChange={(e) => setManualCodeInput(e.target.value)}
                placeholder="إضافة كود يدوي في حال تلف الباركود..."
                className="flex-1 h-12 px-4 rounded-xl bg-[#021024] border border-[#5483B3]/40 font-mono text-xs text-white placeholder:text-[#7DA0CA]/50 focus:border-[#00F0FF] outline-none"
              />
              <button
                type="submit"
                className="h-12 px-5 rounded-xl bg-[#5483B3] hover:bg-[#7DA0CA] text-[#021024] font-mono text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <Plus className="h-4 w-4" />
                <span>إضافة</span>
              </button>
            </form>

            {/* List of Captured Barcodes */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[320px]">
              {scannedCodes.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-[#021024]/60 border border-[#5483B3]/25 font-mono text-xs text-[#7DA0CA]">
                  القائمة فارغة. اضغط على "استئناف المسح" لالتقاط الأكواد.
                </div>
              ) : (
                scannedCodes.map((code, index) => (
                  <div
                    key={`${code}-${index}`}
                    className="p-3.5 rounded-xl bg-[#021024] border border-[#5483B3]/30 flex items-center justify-between gap-3 font-mono hover:border-[#00F0FF]/40 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-[#7DA0CA] font-bold w-6">
                        #{String(index + 1).padStart(2, "0")}
                      </span>
                      <Barcode className="h-5 w-5 text-[#00F0FF]" />
                      <span className="text-xs font-black text-white">{code}</span>
                    </div>

                    {/* Single-tap delete misread code button */}
                    <button
                      type="button"
                      onClick={() => handleRemoveCode(code)}
                      className="h-8 w-8 rounded-lg bg-[#FF0055]/15 hover:bg-[#FF0055]/30 border border-[#FF0055]/40 text-[#FF0055] flex items-center justify-center transition-all cursor-pointer"
                      title="حذف هذا الكود المقروء خطأ"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Review Screen Footer Actions */}
            <div className="pt-3 border-t border-[#5483B3]/30 flex flex-wrap items-center justify-between gap-3">
              {/* Back to Camera to scan more */}
              <button
                type="button"
                onClick={() => setViewMode("CAMERA")}
                className="h-12 px-5 rounded-xl bg-[#021024] border border-[#5483B3]/40 text-[#C1E8FF] hover:bg-[#5483B3]/20 font-mono text-xs font-bold flex items-center gap-2 cursor-pointer transition-all"
              >
                <Camera className="h-4 w-4 text-[#00F0FF]" />
                <span>استئناف المسح بالكاميرا</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setScannedCodes([])}
                  disabled={scannedCodes.length === 0}
                  className="h-12 px-4 rounded-xl bg-transparent border border-[#FF0055]/40 text-[#FF0055] hover:bg-[#FF0055]/10 font-mono text-xs font-bold cursor-pointer disabled:opacity-40"
                >
                  تفريغ الكل
                </button>

                {/* Final Submit to Backend POST /api/wms/bulk-scan */}
                <button
                  type="button"
                  disabled={scannedCodes.length === 0 || isSubmitting}
                  onClick={handleConfirmAndSubmit}
                  className="h-12 px-6 rounded-xl bg-gradient-to-r from-emerald-500 to-[#10B981] hover:brightness-110 active:scale-95 text-[#021024] font-mono text-xs font-black flex items-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.4)] cursor-pointer disabled:opacity-50"
                >
                  <Send className="h-4 w-4 stroke-[2.5]" />
                  <span>
                    {isSubmitting ? "جاري الإرسال..." : `تأكيد وإرسال (${scannedCodes.length} كود)`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Floating Glowing Microphone Assistant (Voice Commands: "Receive", "Confirm", "Quantity 10") */}
        <FloatingVoiceAssistantButton
          onReceive={() => {
            setViewMode("CAMERA");
          }}
          onConfirm={() => {
            if (scannedCodes.length > 0) {
              handleConfirmAndSubmit();
            }
          }}
          onQuantityChange={(qty) => {
            setBatchQuantity(qty);
          }}
          onClear={() => {
            setScannedCodes([]);
          }}
          onCancel={() => {
            onClose();
          }}
          customConfirmationSpeech="Carton received successfully. Next."
        />
      </div>
    </div>
  );
}
