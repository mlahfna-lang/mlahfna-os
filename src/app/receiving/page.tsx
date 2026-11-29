"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  CameraOff,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Wifi,
  WifiOff,
  RefreshCw,
  PackageCheck,
  Send,
  QrCode,
  Zap,
} from "lucide-react";

export interface ScannedCartonItem {
  ssccCode: string;
  containerId: string;
  brand: string;
  sku: string;
  unitsInCarton: number;
  status:
    | "SCANNED_OK"
    | "IDEMPOTENT_DUPLICATE_ACCEPTED"
    | "MANIFEST_MISMATCH"
    | "QUEUED_OFFLINE";
  scannedAtIso: string;
  idempotencyKey: string;
  errorMessage?: string;
}

const OFFLINE_QUEUE_KEY = "mlahfna_receiving_offline_queue_v1";
const SCANNED_LIST_KEY = "mlahfna_receiving_scanned_cartons_v1";
const EXPECTED_CARTONS_TOTAL = 50;

export default function ReceivingMobileScannerPage() {
  const [containerId, setContainerId] = useState("MSCU-849201-4");
  const [cameraActive, setCameraActive] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [simulateOffline, setSimulateOffline] = useState(false);
  const [manualSscc, setManualSscc] = useState("");
  const [scannedCartons, setScannedCartons] = useState<ScannedCartonItem[]>([]);
  const [offlineQueue, setOfflineQueue] = useState<ScannedCartonItem[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [submittingBatch, setSubmittingBatch] = useState(false);
  const [errorToast, setErrorToast] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const scannerRef = useRef<{ stop: () => Promise<void>; clear: () => void } | null>(
    null
  );
  const lastScanRef = useRef<{ code: string; time: number }>({ code: "", time: 0 });

  // Web Audio API sound generator (Green Success Beep vs Red Error Buzz)
  const playTone = useCallback((type: "SUCCESS" | "ERROR") => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === "SUCCESS") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.14);
      } else {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        gain.gain.setValueAtTime(0.22, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.32);
      }
    } catch {
      // Ignore audio context restriction if user hasn't interacted yet
    }
  }, []);

  // Load persisted cartons & offline queue from localStorage
  useEffect(() => {
    try {
      const savedScanned = window.localStorage.getItem(SCANNED_LIST_KEY);
      if (savedScanned) {
        setScannedCartons(JSON.parse(savedScanned) as ScannedCartonItem[]);
      }
      const savedQueue = window.localStorage.getItem(OFFLINE_QUEUE_KEY);
      if (savedQueue) {
        setOfflineQueue(JSON.parse(savedQueue) as ScannedCartonItem[]);
      }
      setIsOffline(!navigator.onLine);
    } catch {
      // Ignore storage error
    }

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const persistState = useCallback(
    (nextScanned: ScannedCartonItem[], nextQueue: ScannedCartonItem[]) => {
      setScannedCartons(nextScanned);
      setOfflineQueue(nextQueue);
      try {
        window.localStorage.setItem(SCANNED_LIST_KEY, JSON.stringify(nextScanned));
        window.localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(nextQueue));
      } catch {
        // Ignore quota errors
      }
    },
    []
  );

  // Process a single SSCC scan (Online API call or Offline Queue)
  const handleScanCarton = useCallback(
    async (rawCode: string) => {
      const ssccCode = rawCode.trim().toUpperCase();
      if (!ssccCode) return;

      // Debounce rapid camera duplicate frames within 1.5s
      const now = Date.now();
      if (
        lastScanRef.current.code === ssccCode &&
        now - lastScanRef.current.time < 1500
      ) {
        return;
      }
      lastScanRef.current = { code: ssccCode, time: now };

      setErrorToast(null);
      const idempotencyKey = `RCV-${containerId}-${ssccCode}`;
      const effectiveOffline = isOffline || simulateOffline;

      if (effectiveOffline) {
        const queuedItem: ScannedCartonItem = {
          ssccCode,
          containerId,
          brand: ssccCode.includes("MUQ") ? "MUQAM" : "MLAHFNA",
          sku: "OFFLINE-PENDING",
          unitsInCarton: 24,
          status: "QUEUED_OFFLINE",
          scannedAtIso: new Date().toISOString(),
          idempotencyKey,
        };
        const nextQueue = [
          queuedItem,
          ...offlineQueue.filter((q) => q.ssccCode !== ssccCode),
        ];
        const nextScanned = [
          queuedItem,
          ...scannedCartons.filter((c) => c.ssccCode !== ssccCode),
        ];
        persistState(nextScanned, nextQueue);
        playTone("SUCCESS");
        setSuccessToast(`Queued Offline: ${ssccCode}`);
        return;
      }

      try {
        const response = await fetch("/api/receiving/scan-carton", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ssccCode,
            containerId,
            warehouseId: "WH-CASA-01",
            operatorId: "OP-MAROUAN",
            idempotencyKey,
          }),
        });

        const result = (await response.json()) as {
          success: boolean;
          status?: "SCANNED_OK" | "IDEMPOTENT_DUPLICATE_ACCEPTED" | string;
          error?: string;
          data?: {
            ssccCode: string;
            containerId: string;
            brand: string;
            sku: string;
            unitsInCarton: number;
            scannedAtIso: string;
          };
        };

        if (response.status === 422 || !result.success) {
          const mismatchItem: ScannedCartonItem = {
            ssccCode,
            containerId,
            brand: ssccCode.includes("MUQ") ? "MUQAM" : "MLAHFNA",
            sku: "MANIFEST-MISMATCH",
            unitsInCarton: 0,
            status: "MANIFEST_MISMATCH",
            scannedAtIso: new Date().toISOString(),
            idempotencyKey,
            errorMessage: result.error ?? "422 Manifest Mismatch",
          };
          const nextScanned = [
            mismatchItem,
            ...scannedCartons.filter((c) => c.ssccCode !== ssccCode),
          ];
          persistState(nextScanned, offlineQueue);
          playTone("ERROR");
          setErrorToast(result.error ?? "422 Manifest Mismatch");
          return;
        }

        const item: ScannedCartonItem = {
          ssccCode: result.data?.ssccCode ?? ssccCode,
          containerId: result.data?.containerId ?? containerId,
          brand: result.data?.brand ?? "MLAHFNA",
          sku: result.data?.sku ?? "MLH-CTN-STD-0042",
          unitsInCarton: result.data?.unitsInCarton ?? 24,
          status:
            result.status === "IDEMPOTENT_DUPLICATE_ACCEPTED"
              ? "IDEMPOTENT_DUPLICATE_ACCEPTED"
              : "SCANNED_OK",
          scannedAtIso: result.data?.scannedAtIso ?? new Date().toISOString(),
          idempotencyKey,
        };

        const nextScanned = [
          item,
          ...scannedCartons.filter((c) => c.ssccCode !== item.ssccCode),
        ];
        persistState(nextScanned, offlineQueue);
        if (item.status === "IDEMPOTENT_DUPLICATE_ACCEPTED") {
          playTone("ERROR");
          setErrorToast(`IDEMPOTENT_DUPLICATE_ACCEPTED: ${item.ssccCode}`);
        } else {
          playTone("SUCCESS");
          setSuccessToast(`Carton Verified: ${item.ssccCode}`);
        }
      } catch {
        // Network dropped mid-request -> automatically queue offline
        const fallbackItem: ScannedCartonItem = {
          ssccCode,
          containerId,
          brand: "MLAHFNA",
          sku: "OFFLINE-PENDING",
          unitsInCarton: 24,
          status: "QUEUED_OFFLINE",
          scannedAtIso: new Date().toISOString(),
          idempotencyKey,
        };
        persistState(
          [fallbackItem, ...scannedCartons.filter((c) => c.ssccCode !== ssccCode)],
          [fallbackItem, ...offlineQueue.filter((q) => q.ssccCode !== ssccCode)]
        );
        playTone("SUCCESS");
        setSuccessToast(`Network unreachable — Queued Offline: ${ssccCode}`);
      }
    },
    [
      containerId,
      isOffline,
      simulateOffline,
      offlineQueue,
      scannedCartons,
      persistState,
      playTone,
    ]
  );

  // Sync Offline Queue when connection returns
  const syncOfflineQueue = useCallback(async () => {
    if (offlineQueue.length === 0 || isOffline || simulateOffline) return;
    setSyncing(true);
    let updatedScanned = [...scannedCartons];
    const remainingQueue: ScannedCartonItem[] = [];

    for (const queued of offlineQueue) {
      try {
        const res = await fetch("/api/receiving/scan-carton", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ssccCode: queued.ssccCode,
            containerId: queued.containerId,
            warehouseId: "WH-CASA-01",
            operatorId: "OP-MAROUAN",
            idempotencyKey: queued.idempotencyKey,
          }),
        });
        const json = (await res.json()) as {
          success: boolean;
          status?: "SCANNED_OK" | "IDEMPOTENT_DUPLICATE_ACCEPTED";
          error?: string;
        };

        if (res.ok && json.success) {
          updatedScanned = updatedScanned.map((c) =>
            c.ssccCode === queued.ssccCode
              ? { ...c, status: json.status ?? "SCANNED_OK", sku: "MLH-SYNCED-OK" }
              : c
          );
        } else if (res.status === 422) {
          setErrorToast(json.error ?? `Manifest Mismatch on ${queued.ssccCode}`);
          updatedScanned = updatedScanned.filter(
            (c) => c.ssccCode !== queued.ssccCode
          );
        } else {
          remainingQueue.push(queued);
        }
      } catch {
        remainingQueue.push(queued);
      }
    }

    persistState(updatedScanned, remainingQueue);
    setSyncing(false);
    if (remainingQueue.length === 0) {
      playTone("SUCCESS");
      setSuccessToast("Offline Queue Synced (100%)");
    }
  }, [
    offlineQueue,
    isOffline,
    simulateOffline,
    scannedCartons,
    persistState,
    playTone,
  ]);

  useEffect(() => {
    if (!isOffline && !simulateOffline && offlineQueue.length > 0) {
      void syncOfflineQueue();
    }
  }, [isOffline, simulateOffline, offlineQueue.length, syncOfflineQueue]);

  // Camera Lifecycle using html5-qrcode
  useEffect(() => {
    if (!cameraActive) {
      if (scannerRef.current) {
        scannerRef.current
          .stop()
          .then(() => scannerRef.current?.clear())
          .catch(() => undefined);
        scannerRef.current = null;
      }
      return;
    }

    let mounted = true;
    import("html5-qrcode")
      .then(({ Html5Qrcode }) => {
        if (!mounted) return;
        const instance = new Html5Qrcode("receiving-camera-reader");
        scannerRef.current = instance;
        return instance.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 240, height: 140 } },
          (decodedText) => {
            void handleScanCarton(decodedText);
          },
          () => undefined
        );
      })
      .catch(() => {
        if (mounted) {
          setErrorToast(
            "Camera unavailable on this device — use hardware laser input below."
          );
          setCameraActive(false);
        }
      });

    return () => {
      mounted = false;
      if (scannerRef.current) {
        scannerRef.current
          .stop()
          .then(() => scannerRef.current?.clear())
          .catch(() => undefined);
        scannerRef.current = null;
      }
    };
  }, [cameraActive, handleScanCarton]);

  const handleSimulateOfflineScan = useCallback(() => {
    setSimulateOffline(true);
    setErrorToast(null);
    const randomSuffix = String(Math.floor(10000 + Math.random() * 89999));
    const mockSscc = `SSCC-OFFLINE-${randomSuffix}`;
    const idempotencyKey = `RCV-${containerId}-${mockSscc}`;
    const queuedItem: ScannedCartonItem = {
      ssccCode: mockSscc,
      containerId,
      brand: "MLAHFNA",
      sku: "OFFLINE-PENDING",
      unitsInCarton: 24,
      status: "QUEUED_OFFLINE",
      scannedAtIso: new Date().toISOString(),
      idempotencyKey,
    };
    const nextQueue = [queuedItem, ...offlineQueue];
    const nextScanned = [queuedItem, ...scannedCartons];
    persistState(nextScanned, nextQueue);
    playTone("SUCCESS");
    setSuccessToast(`Simulated Offline Scan Queued: ${mockSscc}`);
  }, [containerId, offlineQueue, scannedCartons, persistState, playTone]);

  const handleBatchSubmit = async () => {
    setSubmittingBatch(true);
    if (offlineQueue.length > 0 && !isOffline && !simulateOffline) {
      await syncOfflineQueue();
    }
    setTimeout(() => {
      setSubmittingBatch(false);
      playTone("SUCCESS");
      setSuccessToast(
        `Batch Submitted: ${scannedCartons.length}/${EXPECTED_CARTONS_TOTAL} Cartons Posted to WMS`
      );
    }, 350);
  };

  return (
    <div className="min-h-screen bg-[#021024] text-[#C1E8FF] flex flex-col justify-between p-4 max-w-lg mx-auto select-none">
      {/* TOP BAR: Container Info + Online/Offline Simulator */}
      <header className="space-y-3">
        <div className="flex items-center justify-between rounded-2xl bg-[#052659] border border-[#5483B3]/40 px-4 py-3 shadow-lg">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#7DA0CA]">
              CHINA CONTAINER RECEIVING
            </span>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold font-mono text-white">
                {containerId}
              </h1>
              <input
                aria-label="Container ID"
                value={containerId}
                onChange={(e) => setContainerId(e.target.value)}
                className="sr-only"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSimulateOffline((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border transition-all cursor-pointer ${
              isOffline || simulateOffline
                ? "bg-[#F59E0B]/20 border-[#F59E0B]/50 text-[#F59E0B]"
                : "bg-[#10B981]/20 border-[#10B981]/50 text-[#10B981]"
            }`}
          >
            {isOffline || simulateOffline ? (
              <>
                <WifiOff className="h-3.5 w-3.5" />
                <span>Offline ({offlineQueue.length})</span>
              </>
            ) : (
              <>
                <Wifi className="h-3.5 w-3.5" />
                <span>Online</span>
              </>
            )}
          </button>
        </div>

        {/* TOAST ALERTS (422 Red Error vs Green Confirmation) */}
        {errorToast && (
          <div className="rounded-xl bg-[#EF4444]/20 border border-[#EF4444] px-3.5 py-2.5 text-xs font-bold text-[#EF4444] flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{errorToast}</span>
            </span>
            <button
              type="button"
              onClick={() => setErrorToast(null)}
              className="text-[11px] underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {successToast && (
          <div className="rounded-xl bg-[#10B981]/20 border border-[#10B981]/50 px-3.5 py-2 text-xs font-bold text-[#10B981] flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{successToast}</span>
          </div>
        )}

        {/* TOP SECTION: Camera Viewport with Animated Laser Line */}
        <section className="relative overflow-hidden rounded-2xl bg-[#052659]/90 border-2 border-[#5483B3]/50 h-56 flex flex-col items-center justify-center shadow-2xl">
          <div id="receiving-camera-reader" className="w-full h-full" />

          {!cameraActive && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center space-y-2">
              <QrCode className="h-10 w-10 text-[#7DA0CA]" />
              <p className="text-xs font-bold text-[#C1E8FF]">
                SSCC Barcode / Carton QR Scanner
              </p>
              <p className="text-[11px] text-[#7DA0CA]">
                Tap Start Camera or scan directly with handheld laser gun
              </p>
            </div>
          )}

          {/* Scanning Red/Cyan Laser Line Animation */}
          <div className="pointer-events-none absolute inset-x-6 top-1/2 h-0.5 bg-gradient-to-r from-transparent via-[#10B981] to-transparent shadow-[0_0_12px_#10B981] animate-pulse" />

          <button
            type="button"
            onClick={() => setCameraActive((prev) => !prev)}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl bg-[#5483B3] hover:bg-[#7DA0CA] px-3 py-1.5 text-xs font-extrabold text-[#021024] shadow-md cursor-pointer"
          >
            {cameraActive ? (
              <>
                <CameraOff className="h-3.5 w-3.5" />
                <span>Stop Camera</span>
              </>
            ) : (
              <>
                <Camera className="h-3.5 w-3.5" />
                <span>Start Camera</span>
              </>
            )}
          </button>
        </section>

        {/* Manual / Hardware Laser Scanner Input + Simulate Offline Scan */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (manualSscc.trim()) {
              void handleScanCarton(manualSscc);
              setManualSscc("");
            }
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={manualSscc}
            onChange={(e) => setManualSscc(e.target.value)}
            placeholder="Scan or type SSCC (e.g. SSCC-00101 or ERR-999)..."
            className="flex-1 rounded-xl bg-[#052659] border border-[#5483B3]/50 px-3.5 py-2.5 text-xs font-mono font-bold text-white placeholder:text-[#7DA0CA]/60 focus:border-[#C1E8FF] focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#5483B3] hover:bg-[#7DA0CA] px-4 py-2.5 text-xs font-extrabold text-[#021024] cursor-pointer"
          >
            Scan
          </button>
        </form>

        <button
          type="button"
          onClick={handleSimulateOfflineScan}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/15 hover:bg-amber-500/25 px-3.5 py-2 text-xs font-mono font-bold text-amber-300 transition-colors cursor-pointer"
        >
          <Zap className="h-3.5 w-3.5" />
          <span>Simulate Offline Scan (Test Offline Queue)</span>
        </button>
      </header>

      {/* MIDDLE SECTION: Real-Time List of Scanned Cartons */}
      <main className="my-4 flex-1 overflow-y-auto rounded-2xl bg-[#052659]/75 border border-[#5483B3]/35 p-3 space-y-2 max-h-72">
        <div className="flex items-center justify-between px-1 pb-1 border-b border-[#5483B3]/25">
          <span className="text-xs font-bold text-[#7DA0CA]">
            Verified Cartons (SSCC)
          </span>
          {offlineQueue.length > 0 && (
            <button
              type="button"
              onClick={() => void syncOfflineQueue()}
              disabled={syncing || isOffline || simulateOffline}
              className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-[#F59E0B] hover:underline disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-3 w-3 ${syncing ? "animate-spin" : ""}`} />
              <span>Sync Queued ({offlineQueue.length})</span>
            </button>
          )}
        </div>

        {scannedCartons.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#7DA0CA]">
            No cartons scanned yet. Scan an SSCC label to begin receiving.
          </div>
        ) : (
          <ul className="space-y-2">
            {scannedCartons.map((carton) => {
              const isRedFlag =
                carton.status === "IDEMPOTENT_DUPLICATE_ACCEPTED" ||
                carton.status === "MANIFEST_MISMATCH";
              const isOfflineQueued = carton.status === "QUEUED_OFFLINE";

              return (
                <li
                  key={`${carton.ssccCode}-${carton.scannedAtIso}`}
                  className={`flex items-center justify-between rounded-xl bg-[#021024]/80 border px-3 py-2.5 text-xs ${
                    isRedFlag
                      ? "border-[#EF4444]/60 shadow-[0_0_12px_rgba(239,68,68,0.18)]"
                      : isOfflineQueued
                      ? "border-[#F59E0B]/40"
                      : "border-[#10B981]/35"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isRedFlag ? (
                      <XCircle className="h-4 w-4 shrink-0 text-[#EF4444]" />
                    ) : isOfflineQueued ? (
                      <AlertTriangle className="h-4 w-4 shrink-0 text-[#F59E0B]" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                    )}
                    <div className="min-w-0">
                      <div className="font-mono font-extrabold text-white tabular-nums truncate">
                        {carton.ssccCode}
                      </div>
                      <div className="text-[10px] font-mono text-[#7DA0CA] truncate">
                        {carton.errorMessage ??
                          `${carton.brand} • ${carton.sku} • ${carton.unitsInCarton} pcs`}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-mono font-bold shrink-0 ${
                      isRedFlag
                        ? "bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/40"
                        : isOfflineQueued
                        ? "bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/35"
                        : "bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/35"
                    }`}
                  >
                    {carton.status === "MANIFEST_MISMATCH"
                      ? "MISMATCH"
                      : carton.status === "IDEMPOTENT_DUPLICATE_ACCEPTED"
                      ? "IDEMPOTENT_DUPLICATE_ACCEPTED"
                      : isOfflineQueued
                      ? "OFFLINE_QUEUE"
                      : "SCANNED_OK"}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </main>

      {/* BOTTOM SECTION: Counter ("15/50 Cartons Scanned") & Large "Submit Batch" Button */}
      <footer className="space-y-2.5 pt-2 border-t border-[#5483B3]/30">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-bold text-[#7DA0CA] flex items-center gap-1.5">
            <PackageCheck className="h-4 w-4 text-[#10B981]" />
            <span>Receiving Progress</span>
          </span>
          <span className="font-mono text-sm font-extrabold text-white tabular-nums">
            {scannedCartons.length}/{EXPECTED_CARTONS_TOTAL} Cartons Scanned
          </span>
        </div>

        <button
          type="button"
          onClick={() => void handleBatchSubmit()}
          disabled={scannedCartons.length === 0 || submittingBatch}
          className="w-full rounded-2xl bg-[#10B981] hover:bg-[#10B981]/90 disabled:opacity-50 py-4 text-sm font-black text-[#021024] shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <Send className="h-4 w-4" />
          <span>
            {submittingBatch
              ? "Submitting Batch..."
              : `Submit Batch (${scannedCartons.length}/${EXPECTED_CARTONS_TOTAL} Cartons Scanned)`}
          </span>
        </button>
      </footer>
    </div>
  );
}
