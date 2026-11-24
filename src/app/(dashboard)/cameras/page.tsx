"use client";

import React, { useState, useEffect, useMemo, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera as CameraIcon,
  Plus,
  Play,
  Trash2,
  Edit3,
  Server,
  Video,
  Radio,
  MapPin,
  Maximize2,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ZoomIn,
  ZoomOut,
  X,
} from "lucide-react";
import {
  getCameras,
  addCamera,
  updateCamera,
  deleteCamera,
  toggleCameraStatus,
  CameraRecord,
  CameraInput,
} from "@/lib/actions/camera-actions";
import { CameraFormModal } from "@/components/dashboard/cameras/CameraFormModal";

// ============================================================================
// CAMERA CARD COMPONENT
// ============================================================================

interface CameraCardProps {
  camera: CameraRecord;
  onEdit: (camera: CameraRecord) => void;
  onDelete: (id: string, name: string) => void;
  onToggleStatus: (id: string, currentStatus: boolean) => void;
  onOpenLiveViewer: (camera: CameraRecord) => void;
  isToggling?: boolean;
}

function CameraCard({
  camera,
  onEdit,
  onDelete,
  onToggleStatus,
  onOpenLiveViewer,
  isToggling,
}: CameraCardProps) {
  const getTypeIcon = () => {
    switch (camera.type) {
      case "IP_CAMERA":
        return <Server className="h-3.5 w-3.5 text-[#EF4444]" />;
      case "USB_WEBCAM":
        return <Video className="h-3.5 w-3.5 text-emerald-400" />;
      case "RTSP_STREAM":
        return <Radio className="h-3.5 w-3.5 text-[#EF4444]" />;
    }
  };

  const getTypeLabel = () => {
    switch (camera.type) {
      case "IP_CAMERA":
        return "IP Camera";
      case "USB_WEBCAM":
        return "USB Webcam";
      case "RTSP_STREAM":
        return "RTSP Stream";
    }
  };

  const getWarehouseZoneBadge = () => {
    const loc = `${camera.name} ${camera.location}`.toLowerCase();
    if (loc.includes("fifo") || loc.includes("rack") || loc.includes("dépôt")) {
      return "منطقة رفوف FIFO";
    }
    if (loc.includes("pack") || loc.includes("colis") || loc.includes("quai")) {
      return "محطة Scan-to-Pack والشحن";
    }
    return "منطقة استلام الكراتين والمستودع";
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.2 }}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.07] bg-[#121418]/80 p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] backdrop-blur-md transition-all duration-200 hover:border-[#4C621A]/40 hover:bg-[#1A1D24]/90"
    >
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                dir="ltr"
                className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-mono font-medium text-slate-300"
              >
                {getTypeIcon()}
                <span>{getTypeLabel()}</span>
              </span>

              <span className="rounded-full bg-[#151C08]/50 border border-[#4C621A]/40 px-2.5 py-0.5 text-[11px] font-medium text-[#D8EB8A]">
                {getWarehouseZoneBadge()}
              </span>

              {/* Status Badge */}
              <div
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                  camera.isActive
                    ? "border border-[#10B981]/35 bg-[#10B981]/15 text-[#10B981]"
                    : "border border-[#EF4444]/35 bg-[#EF4444]/15 text-[#EF4444]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    camera.isActive ? "bg-[#10B981] animate-pulse" : "bg-[#EF4444]"
                  }`}
                />
                <span>{camera.isActive ? "متصل • مباشر" : "غير متصل"}</span>
              </div>
            </div>

            <h4 dir="auto" className="mt-2.5 truncate text-base font-semibold text-white">
              {camera.name}
            </h4>

            <div className="mt-1 flex items-center gap-1.5 text-xs text-white/70">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#D8EB8A]" />
              <span dir="auto" className="truncate">{camera.location}</span>
            </div>
          </div>
        </div>

        {/* Video Feed Area */}
        <div
          onClick={() => camera.isActive && onOpenLiveViewer(camera)}
          className={`relative mt-4 aspect-video w-full overflow-hidden rounded-xl border transition-all ${
            camera.isActive
              ? "cursor-pointer border-white/[0.1] bg-[#0B0B0C] hover:border-[#10B981]/50"
              : "border-[#EF4444]/25 bg-[#0B0B0C]/90"
          }`}
        >
          {camera.isActive ? (
            <>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
              <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#10B981_1px,transparent_1px)] [background-size:16px_16px]" />

              {/* HUD Elements */}
              <div className="absolute left-3 top-3 flex items-center gap-2">
                <span
                  dir="ltr"
                  className="flex items-center gap-1 rounded-md bg-black/70 border border-white/10 px-2 py-0.5 text-[10px] font-mono text-[#10B981] tabular-nums"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] animate-pulse" />
                  LIVE • 1080p • 25 FPS
                </span>
              </div>

              <div className="absolute right-3 top-3">
                <span
                  dir="ltr"
                  className="rounded-md bg-black/70 border border-white/10 px-2 py-0.5 text-[10px] font-mono text-[#D8EB8A]"
                >
                  RTSP
                </span>
              </div>

              {/* Center Play Button Overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white shadow-xl backdrop-blur-md transition-colors group-hover:bg-[#4C621A]">
                  <Play className="ml-0.5 h-4 w-4 fill-current" />
                </div>
              </div>

              {/* Bottom Stream Info */}
              <div
                dir="ltr"
                className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[10px] font-mono text-white/75 tabular-nums"
              >
                <span className="truncate">
                  {camera.ipAddress
                    ? `${camera.ipAddress}:${camera.port || 554}`
                    : camera.streamUrl || "USB Direct Stream"}
                </span>
                <span className="shrink-0 text-[#10B981]">ONLINE</span>
              </div>
            </>
          ) : (
            /* Clean Inactive Stream Empty State */
            <div className="flex h-full flex-col items-center justify-center p-4 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <p className="mt-2 text-xs font-semibold text-[#EF4444]">
                البث غير نشط حالياً
              </p>
              <p className="mt-0.5 text-[11px] text-white/60">
                فعّل مفتاح الكاميرا بالأسفل لاستئناف المراقبة المباشرة
              </p>
            </div>
          )}
        </div>

        {/* Technical Metadata Bar */}
        <div
          dir="ltr"
          className="mt-3.5 rounded-xl border border-white/[0.06] bg-[#0B0B0C]/80 px-3 py-2 text-[11px] font-mono text-white/70 flex items-center justify-between tabular-nums"
        >
          <span>IP: {camera.ipAddress || "Local USB"}</span>
          <span>Port: {camera.port ? `${camera.port} (RTSP)` : "USB"}</span>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isToggling}
            onClick={() => onToggleStatus(camera.id, camera.isActive)}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
              camera.isActive ? "bg-[#10B981]" : "bg-white/20"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                camera.isActive ? "-translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
          <span className="text-[11px] font-medium text-white/70">
            {camera.isActive ? "مفعلة" : "متوقفة"}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {camera.isActive && (
            <button
              onClick={() => onOpenLiveViewer(camera)}
              title="تكبير البث المباشر"
              className="rounded-xl p-2 text-white/70 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          )}

          <button
            onClick={() => onEdit(camera)}
            title="تعديل إعدادات الكاميرا"
            className="rounded-xl p-2 text-white/70 transition-colors hover:bg-white/10 hover:text-[#D8EB8A] cursor-pointer"
          >
            <Edit3 className="h-4 w-4" />
          </button>

          <button
            onClick={() => onDelete(camera.id, camera.name)}
            title="حذف الكاميرا"
            className="rounded-xl p-2 text-white/70 transition-colors hover:bg-[#EF4444]/15 hover:text-[#EF4444] cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================================
// LIVE STREAM VIEWER MODAL
// ============================================================================

interface LiveViewerModalProps {
  camera: CameraRecord | null;
  onClose: () => void;
}

function LiveViewerModal({ camera, onClose }: LiveViewerModalProps) {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleDateString("fr-FR", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!camera) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#0B0F19]/90 backdrop-blur-md"
        />

        {/* Video Cockpit Container */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-[#384358] bg-[#1B1E2F] shadow-2xl"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between border-b border-[#384358] bg-[#242F49]/90 px-5 py-3.5">
            <div className="flex items-center gap-3">
              <span className="flex h-3 w-3 items-center justify-center">
                <span className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-white">{camera.name}</h3>
                <p className="text-[11px] text-slate-400">
                  {camera.location} • {camera.type}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-xs font-mono text-emerald-400">
                {currentTime}
              </span>
              <button
                onClick={onClose}
                className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Main Feed Simulator */}
          <div className="relative aspect-video w-full overflow-hidden bg-black">
            {/* Scanlines & Crosshair */}
            <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.3)_50%)] bg-[length:100%_4px]" />

            {/* Simulated Live Video Scene with Motion */}
            <div
              style={{ transform: `scale(${zoomLevel})` }}
              className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 via-[#182033] to-[#0d121d] transition-transform duration-300"
            >
              {/* Warehouse Floor Wireframe Representation */}
              <div className="relative h-4/5 w-4/5 rounded-2xl border border-dashed border-white/20 p-6 flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <div className="rounded border border-emerald-400/50 bg-emerald-500/10 p-2 text-[11px] font-mono text-emerald-300">
                    <div>AI VISION: ACTIVÉE</div>
                    <div className="text-[10px] text-slate-400">Objet détecté: Palette Tissus #482</div>
                  </div>
                  <div className="rounded border border-[#EF4444]/50 bg-[#EF4444]/10 p-2 text-[11px] font-mono text-[#EF4444]">
                    <div>RTSP STREAMING</div>
                    <div className="text-[10px] text-slate-400">Latence: 42ms • Débit: 3.8 Mb/s</div>
                  </div>
                </div>

                {/* Target box */}
                <div className="relative mx-auto h-32 w-48 rounded-xl border-2 border-emerald-400/80 bg-emerald-400/5 p-2 flex flex-col justify-between">
                  <span className="text-[9px] font-mono uppercase text-emerald-400 bg-black/60 px-1 py-0.5 self-start rounded">
                    Zone Déchargement (98.4%)
                  </span>
                  <span className="text-[9px] font-mono text-slate-400 self-end">ID: TRK-941</span>
                </div>

                <div className="text-center text-xs font-mono text-slate-500">
                  MLAHFNA OS • FLUX SÉCURISÉ TEMPS RÉEL • CRYPTAGE AES-256
                </div>
              </div>
            </div>

            {/* Overlaid HUD Controls */}
            <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between rounded-2xl border border-[#384358]/80 bg-[#1B1E2F]/80 p-2.5 backdrop-blur-md">
              <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                <span className="text-[#EF4444]">SOURCE:</span>
                <span className="truncate max-w-xs text-slate-400">
                  {camera.streamUrl || `rtsp://${camera.ipAddress}:554`}
                </span>
              </div>

              {/* PTZ Zoom Controls */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-400">Zoom: {zoomLevel.toFixed(1)}x</span>
                <button
                  onClick={() => setZoomLevel((z) => Math.min(z + 0.25, 2.5))}
                  className="rounded-lg border border-[#384358] bg-[#242F49] p-1.5 text-slate-300 hover:text-white"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setZoomLevel((z) => Math.max(z - 0.25, 1))}
                  className="rounded-lg border border-[#384358] bg-[#242F49] p-1.5 text-slate-300 hover:text-white"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

// ============================================================================
// MAIN PAGE COMPONENT
// ============================================================================

export default function CamerasPage() {
  const [, startTransition] = useTransition();

  const [cameras, setCameras] = useState<CameraRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [locationFilter, setLocationFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [cameraToEdit, setCameraToEdit] = useState<CameraRecord | null>(null);
  const [activeLiveCamera, setActiveLiveCamera] = useState<CameraRecord | null>(null);

  // Toast feedback state
  const [feedback, setFeedback] = useState<{ message: string; type: "success" | "error" } | null>(
    null
  );

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setFeedback({ message, type });
    setTimeout(() => setFeedback(null), 4000);
  };

  // Load cameras on mount and when locationFilter changes
  useEffect(() => {
    let isCancelled = false;
    getCameras(locationFilter).then((res) => {
      if (!isCancelled) {
        if (res.success) {
          setCameras(res.data);
        } else {
          showToast(res.error, "error");
        }
        setLoading(false);
      }
    }).catch(() => {
      if (!isCancelled) {
        showToast("Impossible de joindre le serveur", "error");
        setLoading(false);
      }
    });

    return () => {
      isCancelled = true;
    };
  }, [locationFilter]);

  const handleManualRefresh = () => {
    setLoading(true);
    getCameras(locationFilter).then((res) => {
      if (res.success) {
        setCameras(res.data);
      } else {
        showToast(res.error, "error");
      }
      setLoading(false);
    }).catch(() => {
      showToast("Impossible de joindre le serveur", "error");
      setLoading(false);
    });
  };

  // Handle Add or Edit Submission
  const handleModalSubmit = async (data: CameraInput) => {
    if (cameraToEdit) {
      const res = await updateCamera({ id: cameraToEdit.id, ...data });
      if (res.success) {
        showToast(res.message || "Caméra mise à jour");
        setCameras((prev) =>
          prev.map((c) => (c.id === cameraToEdit.id ? res.data : c))
        );
        return { success: true };
      }
      return { success: false, error: res.error };
    } else {
      const res = await addCamera(data);
      if (res.success) {
        showToast(res.message || "Caméra ajoutée avec succès");
        setCameras((prev) => [res.data, ...prev]);
        return { success: true };
      }
      return { success: false, error: res.error };
    }
  };

  // Handle Toggle Active/Inactive
  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    setTogglingId(id);
    const newStatus = !currentStatus;

    // Optimistic UI update
    setCameras((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isActive: newStatus } : c))
    );

    startTransition(async () => {
      const res = await toggleCameraStatus(id, newStatus);
      setTogglingId(null);
      if (res.success) {
        showToast(res.message || "Statut de la caméra mis à jour");
      } else {
        // Revert on failure
        setCameras((prev) =>
          prev.map((c) => (c.id === id ? { ...c, isActive: currentStatus } : c))
        );
        showToast(res.error || "Échec de la modification du statut", "error");
      }
    });
  };

  // Handle Delete
  const handleDeleteCamera = async (id: string, name: string) => {
    if (!confirm(`Confirmez-vous la suppression de la caméra "${name}" ?`)) return;

    startTransition(async () => {
      const res = await deleteCamera(id);
      if (res.success) {
        setCameras((prev) => prev.filter((c) => c.id !== id));
        showToast(res.message || "Caméra supprimée avec succès");
      } else {
        showToast(res.error || "Impossible de supprimer la caméra", "error");
      }
    });
  };

  // Filtered cameras based on search query
  const filteredCameras = useMemo(() => {
    return cameras.filter((c) => {
      const matchSearch =
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.ipAddress && c.ipAddress.includes(searchQuery)) ||
        c.type.toLowerCase().includes(searchQuery.toLowerCase());
      return matchSearch;
    });
  }, [cameras, searchQuery]);

  // Quick statistics
  const stats = useMemo(() => {
    const total = cameras.length;
    const online = cameras.filter((c) => c.isActive).length;
    const offline = total - online;
    const rtsp = cameras.filter((c) => c.type === "RTSP_STREAM" || c.type === "IP_CAMERA").length;
    return { total, online, offline, rtsp };
  }, [cameras]);

  return (
    <div className="min-h-screen bg-[#0B0B0C] p-4 sm:p-6 text-white font-sans leading-relaxed">
      {/* Toast Alert */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -20, x: "-50%" }}
            className={`fixed top-6 left-1/2 z-50 flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-2xl backdrop-blur-xl ${
              feedback.type === "success"
                ? "border-[#10B981]/40 bg-[#10B981]/20 text-[#10B981]"
                : "border-[#EF4444]/40 bg-[#EF4444]/20 text-[#EF4444]"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-[#EF4444]" />
            )}
            <span>{feedback.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-7xl space-y-5">
        {/* ==================================================================== */}
        {/* HEADER SECTION */}
        {/* ==================================================================== */}
        <div className="rounded-2xl bg-[#121418]/80 backdrop-blur-md border border-white/[0.07] p-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#151C08] to-[#4C621A] border border-[#D8EB8A]/30 text-[#D8EB8A]">
              <CameraIcon className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold text-white">
                  غرف المراقبة والكاميرات
                </h1>
                <span
                  dir="ltr"
                  className="rounded-full bg-[#10B981]/15 border border-[#10B981]/35 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-[#10B981] tabular-nums"
                >
                  RTSP • FIFO • QR
                </span>
              </div>
              <p className="text-xs text-white/65 mt-0.5">
                مراقبة حية لرفوف FIFO، بوابة استلام الكراتين، ومحطة التحضير Scan-to-Pack
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleManualRefresh}
              title="تحديث حالة الكاميرات"
              className="flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#0B0B0C] px-3.5 py-2 text-xs font-medium text-white/80 transition-all hover:border-white/25 hover:text-white cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-[#D8EB8A]" : ""}`} />
              <span>تحديث</span>
            </button>

            <button
              onClick={() => {
                setCameraToEdit(null);
                setIsModalOpen(true);
              }}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-[#4C621A] to-[#151C08] px-4 py-2 text-xs font-semibold text-white shadow-[0_0_18px_rgba(164,198,57,0.35)] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>+ إضافة كاميرا</span>
            </button>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* STATS TILES */}
        {/* ==================================================================== */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/[0.07] bg-[#121418]/80 p-4 backdrop-blur-md">
            <div className="flex items-center justify-between text-xs text-white/70">
              <span>إجمالي الكاميرات</span>
              <CameraIcon className="h-4 w-4 text-[#D8EB8A]" />
            </div>
            <div dir="ltr" className="mt-2 text-2xl font-bold font-mono text-white tabular-nums">
              {stats.total}
            </div>
            <div className="mt-0.5 text-[11px] text-white/55">مربوطة بالمستودعات والفروع</div>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#121418]/80 p-4 backdrop-blur-md">
            <div className="flex items-center justify-between text-xs text-white/70">
              <span>متصلة ومباشرة</span>
              <span className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
            </div>
            <div dir="ltr" className="mt-2 text-2xl font-bold font-mono text-[#10B981] tabular-nums">
              {stats.online}
            </div>
            <div className="mt-0.5 text-[11px] text-[#10B981]/85">بث حي نشط 100%</div>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#121418]/80 p-4 backdrop-blur-md">
            <div className="flex items-center justify-between text-xs text-white/70">
              <span>غير متصلة</span>
              <AlertTriangle className="h-4 w-4 text-[#EF4444]" />
            </div>
            <div dir="ltr" className="mt-2 text-2xl font-bold font-mono text-[#EF4444] tabular-nums">
              {stats.offline}
            </div>
            <div className="mt-0.5 text-[11px] text-[#EF4444]/85">بانتظار التفعيل أو فحص الشبكة</div>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#121418]/80 p-4 backdrop-blur-md">
            <div className="flex items-center justify-between text-xs text-white/70">
              <span>بث الشبكة (IP / RTSP)</span>
              <Radio className="h-4 w-4 text-[#D8EB8A]" />
            </div>
            <div dir="ltr" className="mt-2 text-2xl font-bold font-mono text-[#D8EB8A] tabular-nums">
              {stats.rtsp}
            </div>
            <div className="mt-0.5 text-[11px] text-white/55">مناطق FIFO و Scan-to-Pack</div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* FILTER & SEARCH CONTROLS */}
        {/* ==================================================================== */}
        <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-[#121418]/80 p-4 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
          {/* Location Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "ALL", label: "كل المستودعات والمناطق" },
              { id: "Laâyoune", label: "مستودع العيون" },
              { id: "Marrakech", label: "مشغل مراكش" },
              { id: "Casablanca", label: "مستودع الدار البيضاء FIFO" },
              { id: "Tanger", label: "محطة طنجة" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setLocationFilter(tab.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  locationFilter === tab.id
                    ? "bg-gradient-to-l from-[#4C621A] to-[#151C08] text-white font-semibold"
                    : "bg-[#0B0B0C] border border-white/[0.07] text-white/70 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="relative sm:w-64">
            <Search className="absolute right-3 top-2.5 h-4 w-4 text-white/55" />
            <input
              type="text"
              placeholder="بحث باسم الكاميرا، المنطقة، IP..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-white/[0.08] bg-[#0B0B0C] py-2 pr-9 pl-3 text-xs text-white placeholder-white/50 focus:border-[#4C621A] focus:outline-none"
            />
          </div>
        </div>

        {/* ==================================================================== */}
        {/* CAMERA GRID */}
        {/* ==================================================================== */}
        {loading ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-[#121418]/60 backdrop-blur-md">
            <Loader2 className="h-8 w-8 animate-spin text-[#4C621A]" />
            <p className="mt-3 text-xs text-white/70">جاري تحميل كاميرات المستودعات ومناطق FIFO...</p>
          </div>
        ) : filteredCameras.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-[#121418]/60 p-6 text-center backdrop-blur-md">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-white/60">
              <CameraIcon className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-white">لا توجد كاميرات مطابقة</h3>
            <p className="mt-1 text-xs text-white/60">
              {searchQuery
                ? `لم يتم العثور على كاميرا تطابق "${searchQuery}"`
                : "أضف كاميرا جديدة لمراقبة رفوف FIFO أو محطة Scan-to-Pack."}
            </p>
            <button
              onClick={() => {
                setCameraToEdit(null);
                setIsModalOpen(true);
              }}
              className="mt-4 flex items-center gap-2 rounded-xl bg-gradient-to-l from-[#4C621A] to-[#151C08] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>+ إضافة كاميرا</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {filteredCameras.map((camera) => (
                <CameraCard
                  key={camera.id}
                  camera={camera}
                  onEdit={(c) => {
                    setCameraToEdit(c);
                    setIsModalOpen(true);
                  }}
                  onDelete={handleDeleteCamera}
                  onToggleStatus={handleToggleStatus}
                  onOpenLiveViewer={(c) => setActiveLiveCamera(c)}
                  isToggling={togglingId === camera.id}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* ==================================================================== */}
      {/* ADD / EDIT CAMERA MODAL */}
      {/* ==================================================================== */}
      <CameraFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setCameraToEdit(null);
        }}
        onSubmit={handleModalSubmit}
        cameraToEdit={cameraToEdit}
      />

      {/* ==================================================================== */}
      {/* LIVE FULLSCREEN COCKPIT MODAL */}
      {/* ==================================================================== */}
      <LiveViewerModal
        camera={activeLiveCamera}
        onClose={() => setActiveLiveCamera(null)}
      />
    </div>
  );
}
