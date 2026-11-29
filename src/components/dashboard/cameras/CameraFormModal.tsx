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
        className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-[#5483B3]/30 bg-[#052659]/95 p-6 shadow-2xl backdrop-blur-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#5483B3]/20 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#021024]/70 text-[#C1E8FF] border border-[#5483B3]/30">
              <CameraIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                {isEditing ? "Modifier la Caméra" : "Ajouter une Nouvelle Caméra"}
              </h3>
              <p className="text-xs text-[#7DA0CA]">
                {isEditing
                  ? "Mettez à jour les paramètres de transmission et d'accès"
                  : "Intégrez une caméra IP, webcam USB ou flux vidéo RTSP"}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={loading}
            className="rounded-xl p-2 text-[#7DA0CA] transition-colors hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 flex items-center gap-2 rounded-2xl border border-[#EF4444]/30 bg-[#EF4444]/10 p-3 text-xs text-[#EF4444]"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-[#EF4444]" />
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
                className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-3 text-xs font-bold transition-all ${
                  type === "IP_CAMERA"
                    ? "border-[#5483B3] bg-[#5483B3] text-white shadow-md shadow-[#5483B3]/25"
                    : "border-[#5483B3]/25 bg-[#021024]/60 text-[#7DA0CA] hover:border-[#5483B3]/50 hover:text-white"
                }`}
              >
                <Server className="h-4 w-4" />
                <span>Caméra IP</span>
              </button>

              <button
                type="button"
                onClick={() => setType("USB_WEBCAM")}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-3 text-xs font-bold transition-all ${
                  type === "USB_WEBCAM"
                    ? "border-[#5483B3] bg-[#5483B3] text-white shadow-md shadow-[#5483B3]/25"
                    : "border-[#5483B3]/25 bg-[#021024]/60 text-[#7DA0CA] hover:border-[#5483B3]/50 hover:text-white"
                }`}
              >
                <Video className="h-4 w-4" />
                <span>Webcam USB</span>
              </button>

              <button
                type="button"
                onClick={() => setType("RTSP_STREAM")}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-3 text-xs font-bold transition-all ${
                  type === "RTSP_STREAM"
                    ? "border-[#5483B3] bg-[#5483B3] text-white shadow-md shadow-[#5483B3]/25"
                    : "border-[#5483B3]/25 bg-[#021024]/60 text-[#7DA0CA] hover:border-[#5483B3]/50 hover:text-white"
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
                <CameraIcon className="absolute left-3 top-3 h-4 w-4 text-[#7DA0CA]" />
                <input
                  type="text"
                  required
                  placeholder="ex. Entrée Quai Chargement #1"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-2xl border border-[#5483B3]/30 bg-[#021024]/80 py-2.5 pl-9 pr-3 text-sm text-white placeholder-[#7DA0CA] focus:border-[#5483B3] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Emplacement / Hub
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-[#7DA0CA]" />
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-2xl border border-[#5483B3]/30 bg-[#021024]/90 py-2.5 pl-9 pr-3 text-sm text-white focus:border-[#5483B3] focus:outline-none"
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
              className="space-y-3 rounded-2xl border border-[#5483B3]/25 bg-[#021024]/60 p-3.5"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#C1E8FF]">
                <Globe className="h-3.5 w-3.5 text-[#5483B3]" />
                <span>Configuration Réseau Caméra IP</span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] text-[#7DA0CA]">
                    Adresse IP
                  </label>
                  <input
                    type="text"
                    placeholder="192.168.1.100"
                    value={ipAddress}
                    onChange={(e) => setIpAddress(e.target.value)}
                    className="w-full rounded-xl border border-[#5483B3]/30 bg-[#021024]/80 px-3 py-2 text-xs font-mono text-white placeholder-[#7DA0CA] focus:border-[#5483B3] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-[#7DA0CA]">
                    Port RTSP
                  </label>
                  <input
                    type="number"
                    placeholder="554"
                    value={port}
                    onChange={(e) => setPort(e.target.value)}
                    className="w-full rounded-xl border border-[#5483B3]/30 bg-[#021024]/80 px-3 py-2 text-xs font-mono text-white placeholder-[#7DA0CA] focus:border-[#5483B3] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] text-[#7DA0CA]">
                    Nom d&apos;utilisateur
                  </label>
                  <div className="relative">
                    <User className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#7DA0CA]" />
                    <input
                      type="text"
                      placeholder="admin"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full rounded-xl border border-[#5483B3]/30 bg-[#021024]/80 py-2 pl-8 pr-3 text-xs text-white placeholder-[#7DA0CA] focus:border-[#5483B3] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-[#7DA0CA]">
                    Mot de passe
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#7DA0CA]" />
                    <input
                      type="password"
                      placeholder={isEditing ? "(Inchangé si vide)" : "••••••••"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-[#5483B3]/30 bg-[#021024]/80 py-2 pl-8 pr-3 text-xs text-white placeholder-[#7DA0CA] focus:border-[#5483B3] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] text-[#7DA0CA]">
                  URL de Flux RTSP Personnalisée (Optionnel)
                </label>
                <input
                  type="text"
                  placeholder="rtsp://admin:pass@192.168.1.100:554/h264Preview_01_main"
                  value={streamUrl}
                  onChange={(e) => setStreamUrl(e.target.value)}
                  className="w-full rounded-xl border border-[#5483B3]/30 bg-[#021024]/80 px-3 py-2 text-xs font-mono text-slate-300 placeholder-[#7DA0CA] focus:border-[#5483B3] focus:outline-none"
                />
                <p className="mt-1 text-[10px] text-[#7DA0CA]">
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
              className="space-y-2.5 rounded-2xl border border-[#5483B3]/25 bg-[#021024]/60 p-3.5"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#C1E8FF]">
                <Radio className="h-3.5 w-3.5 text-[#5483B3]" />
                <span>Flux Vidéo RTSP Direct</span>
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-[#7DA0CA]">
                  URL Complète du Flux (RTSP / HLS / WebRTC)
                </label>
                <input
                  type="text"
                  required
                  placeholder="rtsp://video.warehouse.mlahfna.internal:8554/live/dock1"
                  value={streamUrl}
                  onChange={(e) => setStreamUrl(e.target.value)}
                  className="w-full rounded-xl border border-[#5483B3]/30 bg-[#021024]/80 px-3 py-2 text-xs font-mono text-white placeholder-[#7DA0CA] focus:border-[#5483B3] focus:outline-none"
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
              className="rounded-2xl border border-[#10B981]/30 bg-[#10B981]/10 p-3 text-xs text-[#10B981]"
            >
              <div className="flex items-center gap-2 font-medium">
                <Check className="h-4 w-4 shrink-0 text-[#10B981]" />
                <span>Détection Automatique Plug-and-Play</span>
              </div>
              <p className="mt-1 text-[11px] text-[#10B981]/80">
                Cette caméra sera reconnue directement via l&apos;API navigateur WebRTC / MediaDevices du poste de travail local (ex. Scanner de quai ou poste emballage).
              </p>
            </motion.div>
          )}

          {/* Status Switch */}
          <div className="flex items-center justify-between rounded-2xl border border-[#5483B3]/20 bg-[#021024]/60 p-3">
            <div>
              <span className="text-xs font-medium text-white">Activer Immédiatement</span>
              <p className="text-[11px] text-[#7DA0CA]">
                Mettre la caméra en ligne dans la salle de contrôle
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsActive(!isActive)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                isActive ? "bg-[#10B981]" : "bg-[#021024] border border-[#5483B3]/40"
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
              className="rounded-2xl border border-[#5483B3]/30 px-4 py-2.5 text-xs font-bold text-[#7DA0CA] transition-colors hover:bg-white/5 hover:text-white"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-2xl bg-[#5483B3] hover:bg-[#7DA0CA] px-5 py-2.5 text-xs font-black text-[#021024] shadow-lg shadow-[#5483B3]/25 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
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
