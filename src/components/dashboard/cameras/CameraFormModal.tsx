"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Camera as CameraIcon,
  Video,
  Radio,
  Server,
  Lock,
  User,
  Globe,
  MapPin,
  Check,
  AlertCircle,
  Loader2,
} from "lucide-react";
import {
  CameraType,
  CameraRecord,
  CameraInput,
} from "@/lib/actions/camera-actions";

interface CameraFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CameraInput) => Promise<{ success: boolean; error?: string }>;
  cameraToEdit?: CameraRecord | null;
}

interface CameraFormContentProps {
  cameraToEdit?: CameraRecord | null;
  onClose: () => void;
  onSubmit: (data: CameraInput) => Promise<{ success: boolean; error?: string }>;
}

function CameraFormContent({
  cameraToEdit,
  onClose,
  onSubmit,
}: CameraFormContentProps) {
  const isEditing = Boolean(cameraToEdit);

  const [name, setName] = useState(cameraToEdit?.name ?? "");
  const [location, setLocation] = useState(
    cameraToEdit?.location ?? "Laâyoune Logistics Hub"
  );
  const [type, setType] = useState<CameraType>(
    cameraToEdit?.type ?? "IP_CAMERA"
  );
  const [ipAddress, setIpAddress] = useState(
    cameraToEdit?.ipAddress ?? (cameraToEdit ? "" : "192.168.10.150")
  );
  const [port, setPort] = useState<number | string>(
    cameraToEdit?.port ?? 554
  );
  const [username, setUsername] = useState(
    cameraToEdit?.username ?? (cameraToEdit ? "" : "admin")
  );
  const [password, setPassword] = useState("");
  const [streamUrl, setStreamUrl] = useState(cameraToEdit?.streamUrl ?? "");
  const [isActive, setIsActive] = useState(cameraToEdit?.isActive ?? true);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage("Veuillez saisir un nom pour la caméra");
      return;
    }
    if (!location.trim()) {
      setErrorMessage("Veuillez spécifier l'emplacement de la caméra");
      return;
    }

    if (type === "IP_CAMERA" && !ipAddress.trim()) {
      setErrorMessage("L'adresse IP est obligatoire pour une caméra réseau");
      return;
    }

    if (type === "RTSP_STREAM" && !streamUrl.trim()) {
      setErrorMessage("L'URL de flux RTSP est obligatoire");
      return;
    }

    setLoading(true);

    try {
      const payload: CameraInput = {
        name: name.trim(),
        location: location.trim(),
        type,
        ipAddress: type === "IP_CAMERA" ? ipAddress.trim() : null,
        port: type === "IP_CAMERA" && port ? Number(port) : null,
        username: type === "IP_CAMERA" && username.trim() ? username.trim() : null,
        password: type === "IP_CAMERA" && password.trim() ? password.trim() : null,
        streamUrl: type === "RTSP_STREAM" ? streamUrl.trim() : streamUrl.trim() || null,
        isActive,
      };

      const res = await onSubmit(payload);
      if (!res.success) {
        setErrorMessage(res.error || "Une erreur est survenue lors de l'enregistrement");
      } else {
        onClose();
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Erreur inattendue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-[#0B0F19]/80 backdrop-blur-md"
      />

      {/* Modal Window */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 15 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-[#384358] bg-[#1E2538]/95 p-6 shadow-2xl backdrop-blur-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#384358]/60 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFA586]/10 text-[#FFA586] border border-[#FFA586]/20">
              <CameraIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">
                {isEditing ? "Modifier la Caméra" : "Ajouter une Nouvelle Caméra"}
              </h3>
              <p className="text-xs text-slate-400">
                {isEditing
                  ? "Mettez à jour les paramètres de transmission et d'accès"
                  : "Intégrez une caméra IP, webcam USB ou flux vidéo RTSP"}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={loading}
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 flex items-center gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
            <span>{errorMessage}</span>
          </motion.div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Camera Type Selector */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Type de Matériel / Flux
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setType("IP_CAMERA")}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-3 text-xs font-medium transition-all ${
                  type === "IP_CAMERA"
                    ? "border-[#FFA586] bg-[#FFA586]/10 text-[#FFA586]"
                    : "border-[#384358] bg-[#242F49]/40 text-slate-400 hover:border-slate-500 hover:text-white"
                }`}
              >
                <Server className="h-4 w-4" />
                <span>Caméra IP</span>
              </button>

              <button
                type="button"
                onClick={() => setType("USB_WEBCAM")}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-3 text-xs font-medium transition-all ${
                  type === "USB_WEBCAM"
                    ? "border-[#FFA586] bg-[#FFA586]/10 text-[#FFA586]"
                    : "border-[#384358] bg-[#242F49]/40 text-slate-400 hover:border-slate-500 hover:text-white"
                }`}
              >
                <Video className="h-4 w-4" />
                <span>Webcam USB</span>
              </button>

              <button
                type="button"
                onClick={() => setType("RTSP_STREAM")}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-3 text-xs font-medium transition-all ${
                  type === "RTSP_STREAM"
                    ? "border-[#FFA586] bg-[#FFA586]/10 text-[#FFA586]"
                    : "border-[#384358] bg-[#242F49]/40 text-slate-400 hover:border-slate-500 hover:text-white"
                }`}
              >
                <Radio className="h-4 w-4" />
                <span>Flux RTSP</span>
              </button>
            </div>
          </div>

          {/* Basic Info: Name & Location */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Nom de la Caméra
              </label>
              <div className="relative">
                <CameraIcon className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  required
                  placeholder="ex. Entrée Quai Chargement #1"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-2xl border border-[#384358] bg-[#242F49]/60 py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-[#FFA586] focus:outline-none focus:ring-1 focus:ring-[#FFA586]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Emplacement / Hub
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-2xl border border-[#384358] bg-[#242F49]/90 py-2.5 pl-9 pr-3 text-sm text-white focus:border-[#FFA586] focus:outline-none focus:ring-1 focus:ring-[#FFA586]"
                >
                  <option value="Laâyoune Logistics Hub">Laâyoune Logistics Hub</option>
                  <option value="Marrakech Guéliz Workshop">Marrakech Guéliz Workshop</option>
                  <option value="Casablanca Anfa Crossdock">Casablanca Anfa Crossdock</option>
                  <option value="Tanger Malabata Warehouse">Tanger Malabata Warehouse</option>
                  <option value="Dakhla Distribution Center">Dakhla Distribution Center</option>
                  <option value="Autre Emplacement">Autre Emplacement...</option>
                </select>
              </div>
            </div>
          </div>

          {/* DYNAMIC SECTION 1: IP CAMERA SETTINGS */}
          {type === "IP_CAMERA" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-3 rounded-2xl border border-[#384358]/60 bg-[#242F49]/30 p-3.5"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#FFA586]">
                <Globe className="h-3.5 w-3.5" />
                <span>Configuration Réseau Caméra IP</span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] text-slate-400">
                    Adresse IP
                  </label>
                  <input
                    type="text"
                    placeholder="192.168.1.100"
                    value={ipAddress}
                    onChange={(e) => setIpAddress(e.target.value)}
                    className="w-full rounded-xl border border-[#384358] bg-[#1B1E2F] px-3 py-2 text-xs font-mono text-white placeholder-slate-600 focus:border-[#FFA586] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    Port RTSP
                  </label>
                  <input
                    type="number"
                    placeholder="554"
                    value={port}
                    onChange={(e) => setPort(e.target.value)}
                    className="w-full rounded-xl border border-[#384358] bg-[#1B1E2F] px-3 py-2 text-xs font-mono text-white placeholder-slate-600 focus:border-[#FFA586] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    Nom d&apos;utilisateur
                  </label>
                  <div className="relative">
                    <User className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
                    <input
                      type="text"
                      placeholder="admin"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full rounded-xl border border-[#384358] bg-[#1B1E2F] py-2 pl-8 pr-3 text-xs text-white placeholder-slate-600 focus:border-[#FFA586] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    Mot de passe
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
                    <input
                      type="password"
                      placeholder={isEditing ? "(Inchangé si vide)" : "••••••••"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-[#384358] bg-[#1B1E2F] py-2 pl-8 pr-3 text-xs text-white placeholder-slate-600 focus:border-[#FFA586] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] text-slate-400">
                  URL de Flux RTSP Personnalisée (Optionnel)
                </label>
                <input
                  type="text"
                  placeholder="rtsp://admin:pass@192.168.1.100:554/h264Preview_01_main"
                  value={streamUrl}
                  onChange={(e) => setStreamUrl(e.target.value)}
                  className="w-full rounded-xl border border-[#384358] bg-[#1B1E2F] px-3 py-2 text-xs font-mono text-slate-300 placeholder-slate-600 focus:border-[#FFA586] focus:outline-none"
                />
                <p className="mt-1 text-[10px] text-slate-500">
                  Si laissé vide, l&apos;URL RTSP sera automatiquement synthétisée avec l&apos;IP, le port et les identifiants.
                </p>
              </div>
            </motion.div>
          )}

          {/* DYNAMIC SECTION 2: RTSP STREAM SETTINGS */}
          {type === "RTSP_STREAM" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-2.5 rounded-2xl border border-[#384358]/60 bg-[#242F49]/30 p-3.5"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#FFA586]">
                <Radio className="h-3.5 w-3.5" />
                <span>Flux Vidéo RTSP Direct</span>
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-slate-400">
                  URL Complète du Flux (RTSP / HLS / WebRTC)
                </label>
                <input
                  type="text"
                  required
                  placeholder="rtsp://video.warehouse.mlahfna.internal:8554/live/dock1"
                  value={streamUrl}
                  onChange={(e) => setStreamUrl(e.target.value)}
                  className="w-full rounded-xl border border-[#384358] bg-[#1B1E2F] px-3 py-2 text-xs font-mono text-white placeholder-slate-600 focus:border-[#FFA586] focus:outline-none"
                />
              </div>
            </motion.div>
          )}

          {/* DYNAMIC SECTION 3: USB WEBCAM INFO */}
          {type === "USB_WEBCAM" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300"
            >
              <div className="flex items-center gap-2 font-medium">
                <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>Détection Automatique Plug-and-Play</span>
              </div>
              <p className="mt-1 text-[11px] text-emerald-200/80">
                Cette caméra sera reconnue directement via l&apos;API navigateur WebRTC / MediaDevices du poste de travail local (ex. Scanner de quai ou poste emballage).
              </p>
            </motion.div>
          )}

          {/* Status Switch */}
          <div className="flex items-center justify-between rounded-2xl border border-[#384358]/60 bg-[#242F49]/40 p-3">
            <div>
              <span className="text-xs font-medium text-white">Activer Immédiatement</span>
              <p className="text-[11px] text-slate-400">
                Mettre la caméra en ligne dans la salle de contrôle
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsActive(!isActive)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                isActive ? "bg-emerald-500" : "bg-slate-700"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  isActive ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {/* Modal Actions */}
          <div className="mt-6 flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-2xl border border-[#384358] px-4 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/5"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-2xl bg-[#FFA586] px-5 py-2.5 text-xs font-semibold text-[#1B1E2F] shadow-lg shadow-[#FFA586]/20 transition-all hover:bg-[#ff9773] active:scale-95 disabled:opacity-50"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isEditing ? "Enregistrer les Modifications" : "Connecter la Caméra"}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export function CameraFormModal({
  isOpen,
  onClose,
  onSubmit,
  cameraToEdit,
}: CameraFormModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <CameraFormContent
        key={cameraToEdit?.id ?? "new"}
        cameraToEdit={cameraToEdit}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    </AnimatePresence>
  );
}
