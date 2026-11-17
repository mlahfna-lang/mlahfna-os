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
        return "Caméra IP";
      case "USB_WEBCAM":
        return "Webcam USB";
      case "RTSP_STREAM":
        return "Flux RTSP";
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.25 }}
      className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#384358] bg-[#242F49]/80 p-5 shadow-xl backdrop-blur-xl transition-all duration-300 hover:border-[#EF4444]/40 hover:shadow-2xl hover:shadow-[#EF4444]/5"
    >
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                {getTypeIcon()}
                <span>{getTypeLabel()}</span>
              </span>

              {/* Status Badge */}
              <div
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                  camera.isActive
                    ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                    : "border border-red-500/30 bg-red-500/10 text-red-400"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    camera.isActive ? "bg-emerald-400 animate-pulse" : "bg-red-400"
                  }`}
                />
                <span>{camera.isActive ? "En Ligne" : "Hors Ligne"}</span>
              </div>
            </div>

            <h4 className="mt-2.5 truncate text-base font-semibold text-white tracking-wide">
              {camera.name}
            </h4>

            <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#EF4444]" />
              <span className="truncate">{camera.location}</span>
            </div>
          </div>
        </div>

        {/* Video Feed Placeholder Area */}
        <div
          onClick={() => camera.isActive && onOpenLiveViewer(camera)}
          className={`relative mt-4 aspect-video w-full overflow-hidden rounded-2xl border transition-all ${
            camera.isActive
              ? "cursor-pointer border-[#384358] bg-[#121624] hover:border-[#EF4444]/60"
              : "border-red-950/40 bg-[#161219]"
          }`}
        >
          {camera.isActive ? (
            <>
              {/* Simulated CCTV Background & Grid */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
              <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#EF4444_1px,transparent_1px)] [background-size:16px_16px]" />

              {/* Scanlines effect */}
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px]" />

              {/* HUD Elements */}
              <div className="absolute left-3 top-3 flex items-center gap-2">
                <span className="flex items-center gap-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-mono text-red-400 backdrop-blur-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-ping" />
                  REC
                </span>
                <span className="rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-mono text-slate-300 backdrop-blur-sm">
                  1080p • 25 FPS
                </span>
              </div>

              <div className="absolute right-3 top-3">
                <span className="rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-mono text-emerald-400 backdrop-blur-sm">
                  LIVE RTSP
                </span>
              </div>

              {/* Center Play Button Overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white shadow-2xl backdrop-blur-md transition-colors group-hover:bg-[#EF4444] group-hover:text-[#1B1E2F]"
                >
                  <Play className="ml-0.5 h-5 w-5 fill-current" />
                </motion.div>
              </div>

              {/* Crosshair Overlay */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-30">
                <div className="h-8 w-8 border-l border-t border-white/50" />
                <div className="h-8 w-8 border-r border-b border-white/50" />
              </div>

              {/* Bottom Stream Info */}
              <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[10px] font-mono text-slate-300">
                <span className="truncate">
                  {camera.ipAddress
                    ? `${camera.ipAddress}:${camera.port || 554}`
                    : camera.streamUrl || "USB Native Video"}
                </span>
                <span className="shrink-0 text-slate-400">CH-01</span>
              </div>
            </>
          ) : (
            /* Offline State */
            <div className="flex h-full flex-col items-center justify-center p-4 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <p className="mt-2 text-xs font-semibold text-red-300">Signal Perdu / Hors Ligne</p>
              <p className="mt-0.5 text-[10px] text-slate-500">
                Activez la caméra pour rétablir la connexion
              </p>
            </div>
          )}
        </div>

        {/* Technical Metadata Bar */}
        <div className="mt-3.5 space-y-1 rounded-2xl border border-[#384358]/50 bg-[#1B1E2F]/60 p-2.5 text-[11px] font-mono text-slate-400">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Adresse IP:</span>
            <span className="text-slate-200">{camera.ipAddress || "N/A (Webcam Local)"}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Port / Auth:</span>
            <span className="text-slate-200">
              {camera.port ? `${camera.port} (RTSP)` : "USB Bridge"} {camera.username ? `• ${camera.username}` : ""}
            </span>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-4 flex items-center justify-between border-t border-[#384358]/60 pt-3">
        {/* Toggle Switch */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isToggling}
            onClick={() => onToggleStatus(camera.id, camera.isActive)}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
              camera.isActive ? "bg-emerald-500" : "bg-slate-700"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                camera.isActive ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
          <span className="text-[11px] font-medium text-slate-400">
            {camera.isActive ? "Actif" : "Inactif"}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5">
          {camera.isActive && (
            <button
              onClick={() => onOpenLiveViewer(camera)}
              title="Agrandir le flux"
              className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          )}

          <button
            onClick={() => onEdit(camera)}
            title="Modifier la caméra"
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-white/5 hover:text-[#EF4444]"
          >
            <Edit3 className="h-4 w-4" />
          </button>

          <button
            onClick={() => onDelete(camera.id, camera.name)}
            title="Supprimer la caméra"
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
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
    <div className="min-h-screen bg-[#1B1E2F] p-6 lg:p-8 text-white">
      {/* Toast Alert */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -20, x: "-50%" }}
            className={`fixed top-6 left-1/2 z-50 flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-2xl backdrop-blur-xl ${
              feedback.type === "success"
                ? "border-emerald-500/40 bg-emerald-500/20 text-emerald-300"
                : "border-red-500/40 bg-red-500/20 text-red-300"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-red-400" />
            )}
            <span>{feedback.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-7xl space-y-6">
        {/* ==================================================================== */}
        {/* HEADER SECTION */}
        {/* ==================================================================== */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#EF4444]/20 bg-[#EF4444]/10 text-[#EF4444]">
                <CameraIcon className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white lg:text-3xl">
                  Camera Control Room
                </h1>
                <p className="text-xs text-slate-400">
                  Surveillance vidéo en temps réel • Entrepôts, Ateliers & Quais Logistiques
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleManualRefresh}
              title="Rafraîchir les flux"
              className="flex items-center gap-2 rounded-2xl border border-[#384358] bg-[#242F49]/80 px-4 py-2.5 text-xs font-medium text-slate-300 shadow-md backdrop-blur-xl transition-all hover:bg-white/5 hover:text-white"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin text-[#EF4444]" : ""}`} />
              <span className="hidden sm:inline">Actualiser</span>
            </button>

            <button
              onClick={() => {
                setCameraToEdit(null);
                setIsModalOpen(true);
              }}
              className="flex items-center gap-2 rounded-2xl bg-[#EF4444] px-5 py-2.5 text-xs font-semibold text-[#1B1E2F] shadow-lg shadow-[#EF4444]/20 transition-all hover:bg-[#ff9773] active:scale-95"
            >
              <Plus className="h-4 w-4" />
              <span>+ Add Camera</span>
            </button>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* STATS TILES */}
        {/* ==================================================================== */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-3xl border border-[#384358] bg-[#242F49]/80 p-4 backdrop-blur-xl">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Total Caméras</span>
              <CameraIcon className="h-4 w-4 text-slate-500" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-white">
              {stats.total}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">Parc matériel connecté</div>
          </div>

          <div className="rounded-3xl border border-[#384358] bg-[#242F49]/80 p-4 backdrop-blur-xl">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Caméras En Ligne</span>
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-emerald-400">
              {stats.online}
            </div>
            <div className="mt-0.5 text-[11px] text-emerald-500/80">Flux actifs 100% opérationnels</div>
          </div>

          <div className="rounded-3xl border border-[#384358] bg-[#242F49]/80 p-4 backdrop-blur-xl">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Hors Ligne</span>
              <AlertTriangle className="h-4 w-4 text-red-400" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-red-400">
              {stats.offline}
            </div>
            <div className="mt-0.5 text-[11px] text-red-400/80">Vérifier alimentation / IP</div>
          </div>

          <div className="rounded-3xl border border-[#384358] bg-[#242F49]/80 p-4 backdrop-blur-xl">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Flux IP & RTSP</span>
              <Radio className="h-4 w-4 text-[#EF4444]" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-[#EF4444]">
              {stats.rtsp}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">Flux réseau distants</div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* FILTER & SEARCH CONTROLS */}
        {/* ==================================================================== */}
        <div className="flex flex-col gap-3 rounded-3xl border border-[#384358] bg-[#242F49]/60 p-4 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
          {/* Location Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "ALL", label: "Tous les Hubs" },
              { id: "Laâyoune", label: "Laâyoune Hub" },
              { id: "Marrakech", label: "Marrakech Atelier" },
              { id: "Casablanca", label: "Casablanca Crossdock" },
              { id: "Tanger", label: "Tanger Hub" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setLocationFilter(tab.id)}
                className={`rounded-2xl px-3.5 py-1.5 text-xs font-medium transition-all ${
                  locationFilter === tab.id
                    ? "bg-[#EF4444] text-[#1B1E2F] font-semibold shadow-md shadow-[#EF4444]/10"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="relative sm:w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Rechercher caméra, IP..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-2xl border border-[#384358] bg-[#1B1E2F] py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-[#EF4444] focus:outline-none focus:ring-1 focus:ring-[#EF4444]"
            />
          </div>
        </div>

        {/* ==================================================================== */}
        {/* CAMERA GRID */}
        {/* ==================================================================== */}
        {loading ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-3xl border border-[#384358] bg-[#242F49]/40 backdrop-blur-xl">
            <Loader2 className="h-8 w-8 animate-spin text-[#EF4444]" />
            <p className="mt-3 text-xs text-slate-400">Chargement des flux vidéo et caméras...</p>
          </div>
        ) : filteredCameras.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-3xl border border-[#384358] bg-[#242F49]/40 p-6 text-center backdrop-blur-xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-slate-400">
              <CameraIcon className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-white">Aucune caméra trouvée</h3>
            <p className="mt-1 text-xs text-slate-500">
              {searchQuery
                ? `Aucun appareil ne correspond à la recherche "${searchQuery}"`
                : "Commencez par ajouter une première caméra IP, webcam USB ou flux RTSP."}
            </p>
            <button
              onClick={() => {
                setCameraToEdit(null);
                setIsModalOpen(true);
              }}
              className="mt-4 flex items-center gap-2 rounded-2xl bg-[#EF4444] px-4 py-2 text-xs font-semibold text-[#1B1E2F]"
            >
              <Plus className="h-4 w-4" />
              <span>Ajouter une Caméra</span>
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
