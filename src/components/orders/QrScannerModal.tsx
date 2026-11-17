"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  Scan,
  PackageCheck,
  Truck,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  X,
  Volume2,
  VolumeX,
  Loader2,
  Sparkles,
  Keyboard,
} from "lucide-react";
import { scanQrOrderAction } from "@/actions/orders";
import { LaserScanLine } from "@/components/ui/MotionPrimitives";

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess?: (order: unknown) => void;
}

type ScanMode = "PACK_VERIFY" | "DRIVER_HANDOVER" | "RETURN_INTAKE";

export function QrScannerModal({ isOpen, onClose, onScanSuccess }: QrScannerModalProps) {
  const [scanMode, setScanMode] = useState<ScanMode>("PACK_VERIFY");
  const [manualCode, setManualCode] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: "SUCCESS" | "ERROR";
    message: string;
    details?: string;
  } | null>(null);

  // Driver assign fields for DRIVER_HANDOVER
  const [driverName, setDriverName] = useState("");
  const [driverPhone, setDriverPhone] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);
  const html5QrCodeRef = useRef<unknown>(null);
  const scannerContainerId = "html5-qr-video-region";

  // Web Audio API Synthesizer for high-performance zero-asset beeps
  const playBeep = useCallback((success: boolean) => {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (success) {
        // High upbeat chime (880Hz -> 1760Hz)
        osc.frequency.setValueAtTime(880, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1760, audioCtx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.15);
      } else {
        // Low error buzz (180Hz)
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(180, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.4, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.25);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.25);
      }
    } catch {
      // AudioContext not allowed or muted
    }
  }, [soundEnabled]);

  // Handle Scanning logic
  const handleProcessCode = useCallback(
    async (code: string) => {
      const cleanCode = code.trim();
      if (!cleanCode || isProcessing) return;

      setIsProcessing(true);
      setFeedback(null);

      try {
        const result = await scanQrOrderAction({
          qrTokenOrTracking: cleanCode,
          targetStage: scanMode,
          driverName: scanMode === "DRIVER_HANDOVER" ? driverName : undefined,
          driverPhone: scanMode === "DRIVER_HANDOVER" ? driverPhone : undefined,
          deviceInfo: cameraActive ? "Webcam Optical Scanner" : "USB Hardware Barcode Reader",
        });

        if (result.success && result.data) {
          playBeep(true);
          setFeedback({
            type: "SUCCESS",
            message: `Scan réussi : ${cleanCode}`,
            details:
              scanMode === "PACK_VERIFY"
                ? "Commande emballée • Stock et emballage déduits"
                : scanMode === "DRIVER_HANDOVER"
                ? "Colis remis au livreur • Statut en cours de livraison"
                : "Retour enregistré • Mise en quarantaine WMS",
          });
          onScanSuccess?.(result.data);
        } else {
          playBeep(false);
          setFeedback({
            type: "ERROR",
            message: result.error || "Transition de statut invalide",
          });
        }
      } catch (err) {
        playBeep(false);
        setFeedback({
          type: "ERROR",
          message: err instanceof Error ? err.message : "Erreur lors du traitement du scan",
        });
      } finally {
        setIsProcessing(false);
        setManualCode("");
        // Auto refocus on input for continuous USB barcode rapid-fire scanning
        setTimeout(() => {
          inputRef.current?.focus();
        }, 100);
      }
    },
    [cameraActive, driverName, driverPhone, isProcessing, onScanSuccess, playBeep, scanMode]
  );

  // Auto-focus the input whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
    }
  }, [isOpen]);

  // Camera scanner lifecycle
  useEffect(() => {
    let isMounted = true;

    async function startCamera() {
      if (!isOpen || !cameraActive || typeof window === "undefined") return;

      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (!isMounted) return;

        const scanner = new Html5Qrcode(scannerContainerId);
        html5QrCodeRef.current = scanner;

        await scanner.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          (decodedText) => {
            handleProcessCode(decodedText);
          },
          () => {
            // scan failure callback (silent on each frame)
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
  }, [cameraActive, handleProcessCode, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-xl rounded-2xl border border-white/[0.08] bg-[#0F1117]/95 p-6 shadow-2xl relative overflow-hidden text-white"
      >
        {/* Top Glowing Ambient Sheen */}
        <div
          className={`pointer-events-none absolute -top-20 left-1/4 w-80 h-32 blur-3xl transition-colors duration-500 ${
            feedback?.type === "SUCCESS"
              ? "bg-[#10B981]/30"
              : feedback?.type === "ERROR"
              ? "bg-[#F43F5E]/30"
              : "bg-[#FF3B1D]/20"
          }`}
        />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FF3B1D]/15 border border-[#FF3B1D]/30 text-[#FF3B1D]">
              <Scan className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>Scanner WMS &amp; Logistique</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/30">
                  Live COD Gateway
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Supporte douchette USB (clavier) &amp; Caméra / Webcam
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-2 rounded-xl border border-slate-700 bg-slate-800/80 text-slate-300 hover:text-white transition-colors"
              title={soundEnabled ? "Couper le son" : "Activer le bip sonore"}
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-500" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scan Mode Selector */}
        <div className="grid grid-cols-3 gap-2 mt-4 p-1.5 rounded-2xl bg-[#1E2538]/70 border border-[#384358]/80">
          <button
            type="button"
            onClick={() => setScanMode("PACK_VERIFY")}
            className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
              scanMode === "PACK_VERIFY"
                ? "bg-[#FFA586] text-[#1B1E2F] shadow-lg shadow-[#FFA586]/20 font-bold"
                : "text-slate-300 hover:bg-white/5"
            }`}
          >
            <PackageCheck className="h-4 w-4 mb-1" />
            <span>1. Emballage (Pack)</span>
          </button>

          <button
            type="button"
            onClick={() => setScanMode("DRIVER_HANDOVER")}
            className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
              scanMode === "DRIVER_HANDOVER"
                ? "bg-[#FFA586] text-[#1B1E2F] shadow-lg shadow-[#FFA586]/20 font-bold"
                : "text-slate-300 hover:bg-white/5"
            }`}
          >
            <Truck className="h-4 w-4 mb-1" />
            <span>2. Remise Livreur</span>
          </button>

          <button
            type="button"
            onClick={() => setScanMode("RETURN_INTAKE")}
            className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
              scanMode === "RETURN_INTAKE"
                ? "bg-rose-500 text-white shadow-lg shadow-rose-500/20 font-bold"
                : "text-slate-300 hover:bg-white/5"
            }`}
          >
            <RotateCcw className="h-4 w-4 mb-1" />
            <span>3. Audit Retour</span>
          </button>
        </div>

        {/* Handover Optional Fields (Driver Name & Phone) */}
        {scanMode === "DRIVER_HANDOVER" && (
          <div className="grid grid-cols-2 gap-3 mt-3 p-3 rounded-2xl bg-[#1E2538]/50 border border-[#384358]/60 text-xs">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Nom du Livreur / Agence</label>
              <input
                type="text"
                placeholder="ex. Yassine Tazi (Amana)"
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl bg-[#0B0F19] border border-[#384358] text-white text-xs focus:border-[#FFA586] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Tél Livreur (+212)</label>
              <input
                type="text"
                placeholder="0612345678"
                value={driverPhone}
                onChange={(e) => setDriverPhone(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl bg-[#0B0F19] border border-[#384358] text-white text-xs focus:border-[#FFA586] focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Camera Viewport or USB Scanner Indicator */}
        <div className="mt-4">
          {cameraActive ? (
            <div className="relative overflow-hidden rounded-2xl border border-white/[0.1] bg-black">
              <LaserScanLine />
              <div id={scannerContainerId} className="w-full h-64" />
              <button
                type="button"
                onClick={() => setCameraActive(false)}
                className="absolute top-2 right-2 px-2.5 py-1 rounded-lg bg-black/70 border border-slate-700 text-xs text-white hover:bg-black z-30"
              >
                Fermer Caméra
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-white/[0.08] bg-white/[0.02] text-center">
              <Keyboard className="h-10 w-10 text-slate-500 mb-2" />
              <p className="text-xs font-semibold text-slate-200">
                Prêt pour la douchette USB ou saisie manuelle
              </p>
              <p className="text-[11px] text-slate-400 mt-1 max-w-sm">
                Scannez le QR Code ou Code-Barres de l&apos;étiquette thermique. L&apos;entrée valide automatiquement à chaque bip.
              </p>
              <button
                type="button"
                onClick={() => setCameraActive(true)}
                className="mt-3 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] border border-white/[0.1] text-xs text-[#FF3B1D] hover:bg-white/[0.1] font-semibold transition-all cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Activer Webcam / Caméra</span>
              </button>
            </div>
          )}
        </div>

        {/* Live Input Field for USB Scanner */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleProcessCode(manualCode);
          }}
          className="mt-4 flex gap-2"
        >
          <div className="relative flex-1">
            <input
              ref={inputRef}
              type="text"
              autoFocus
              placeholder="Coller QR Token ou Réf (ex. MLH-XXXXXX)..."
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              className="w-full pl-3 pr-8 py-2.5 rounded-xl bg-[#0B0F19] border border-[#384358] text-sm text-white font-mono placeholder-slate-500 focus:border-[#FFA586] focus:ring-1 focus:ring-[#FFA586] focus:outline-none"
            />
            {isProcessing && (
              <Loader2 className="absolute right-3 top-3 h-4 w-4 text-[#FFA586] animate-spin" />
            )}
          </div>
          <button
            type="submit"
            disabled={isProcessing || !manualCode.trim()}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#B51A2B] to-[#FFA586] text-white text-xs font-bold shadow-lg disabled:opacity-50"
          >
            Valider
          </button>
        </form>

        {/* Instant Visual Feedback Banner */}
        <AnimatePresence>
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className={`mt-4 p-3.5 rounded-2xl flex items-start gap-3 text-xs ${
                feedback.type === "SUCCESS"
                  ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-200"
                  : "bg-rose-500/20 border border-rose-500/40 text-rose-200"
              }`}
            >
              {feedback.type === "SUCCESS" ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-bold">{feedback.message}</p>
                {feedback.details && (
                  <p className="text-[11px] opacity-80 mt-0.5">{feedback.details}</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <div className="mt-5 pt-3 border-t border-[#384358]/50 flex items-center justify-between text-[11px] text-slate-500 font-mono">
          <span className="flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-[#FFA586]" />
            WMS Scan-to-Pack Engine v4.0
          </span>
          <span>Protocole ZPL / Thermal ESC/POS</span>
        </div>
      </motion.div>
    </div>
  );
}
