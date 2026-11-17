"use client";

import * as React from "react";
import {
  Zap,
  Bot,
  MessageSquare,
  Image as ImageIcon,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  Send,
} from "lucide-react";

interface N8nWorkflow {
  id: string;
  name: string;
  trigger: string;
  status: "ACTIVE" | "IDLE" | "ERROR";
  executions24h: number;
  successRatePct: number;
  lastExecuted: string;
}

const INITIAL_WORKFLOWS: N8nWorkflow[] = [
  {
    id: "wf-01",
    name: "Meta WhatsApp Order Instant Confirmation",
    trigger: "Webhook: POST /api/webhooks/orders/new",
    status: "ACTIVE",
    executions24h: 1420,
    successRatePct: 99.4,
    lastExecuted: "2 mins ago",
  },
  {
    id: "wf-02",
    name: "Ozon / Asmena Tracking Status Sync to Customer WhatsApp",
    trigger: "Cron: Every 15 mins (Tracking Webhook)",
    status: "ACTIVE",
    executions24h: 3840,
    successRatePct: 98.8,
    lastExecuted: "4 mins ago",
  },
  {
    id: "wf-03",
    name: "Automated WebP Hero SKU Image Optimization & Watermarking",
    trigger: "S3 / MinIO Object Created Event",
    status: "ACTIVE",
    executions24h: 120,
    successRatePct: 100,
    lastExecuted: "18 mins ago",
  },
  {
    id: "wf-04",
    name: "Abandoned Checkout Recovery Sequence (SMS + WhatsApp)",
    trigger: "Delayed Trigger: 45m post-abandonment",
    status: "ACTIVE",
    executions24h: 530,
    successRatePct: 96.2,
    lastExecuted: "7 mins ago",
  },
];

export function AutomationEngine() {
  const [workflows, setWorkflows] = React.useState<N8nWorkflow[]>(INITIAL_WORKFLOWS);

  // WhatsApp Sandbox Simulator
  const [testPhoneNumber, setTestPhoneNumber] = React.useState("+212 661-234567");
  const [testCustomerName, setTestCustomerName] = React.useState("Lalla Fatima Zahra");
  const [testItem, setTestItem] = React.useState("Mlahfa Ghaz Ghlid (Bleu Nuit)");
  const [whatsappSimulationLog, setWhatsappSimulationLog] = React.useState<string | null>(null);
  const [isSending, setIsSending] = React.useState(false);

  // Image Processing Pipeline Simulator
  const [imageCompressionQuality, setImageCompressionQuality] = React.useState(85);
  const [isProcessingImage, setIsProcessingImage] = React.useState(false);
  const [imageProcessedResult, setImageProcessedResult] = React.useState<{
    originalSizeKb: number;
    webpSizeKb: number;
    savedPct: number;
    dimensions: string;
  } | null>(null);

  const handleSimulateWhatsAppMessage = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    setWhatsappSimulationLog(null);

    setTimeout(() => {
      setIsSending(false);
      setWhatsappSimulationLog(
        `[n8n ➔ Meta Cloud API]: Template message 'order_confirmation_v2' successfully dispatched to ${testPhoneNumber}. WhatsApp Message ID: wamid.HBgLMjEyNjYxMjM0NTY3FQIAERgSMzAyOTgx... Order ref #MLH-COD-8910 verified.`
      );
    }, 900);
  };

  const handleSimulateImagePipeline = () => {
    setIsProcessingImage(true);
    setTimeout(() => {
      setIsProcessingImage(false);
      const original = 4200; // 4.2 MB
      const webp = Math.round(original * (imageCompressionQuality / 100) * 0.18);
      setImageProcessedResult({
        originalSizeKb: original,
        webpSizeKb: webp,
        savedPct: Math.round(((original - webp) / original) * 100),
        dimensions: "1600 x 2400 (4.50m aspect ratio portrait)",
      });
    }, 800);
  };

  const toggleWorkflowStatus = (id: string) => {
    setWorkflows((prev) =>
      prev.map((wf) =>
        wf.id === id
          ? { ...wf, status: wf.status === "ACTIVE" ? "IDLE" : "ACTIVE" }
          : wf
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Banner KPI */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Zap className="w-3.5 h-3.5 text-[#EF4444]" />
              Automations n8n
            </span>
            <span className="text-emerald-400 font-mono">100% Up</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white">4 <span className="text-xs text-gray-500 font-normal">Active Flows</span></div>
          <p className="text-xs text-gray-400 mt-1">5,910 executions in last 24h</p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
              Meta WhatsApp API
            </span>
            <span className="text-emerald-400 font-mono">Tier 2 Verified</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white">99.4% <span className="text-xs text-gray-500 font-normal">Delivery Rate</span></div>
          <p className="text-xs text-gray-400 mt-1">Average delivery latency: 1.2s</p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <ImageIcon className="w-3.5 h-3.5 text-[#EF4444]" />
              WebP Pipeline
            </span>
            <span className="text-[#EF4444] font-mono">Auto-Watermark</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white">82% <span className="text-xs text-gray-500 font-normal">Bandwidth Saved</span></div>
          <p className="text-xs text-gray-400 mt-1">Fixed SKU image specifications</p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Bot className="w-3.5 h-3.5 text-[#EF4444]" />
              AI Agent Health
            </span>
            <span className="text-[#EF4444] font-mono">Autonomous</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white">0 <span className="text-xs text-emerald-400 font-normal">Uncaught Failures</span></div>
          <p className="text-xs text-gray-400 mt-1">Self-healing retry &amp; backoff enabled</p>
        </div>
      </div>

      {/* SECTION 1: N8N ACTIVE WORKFLOWS REGISTER */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#EF4444]" />
              n8n Event-Driven Automation Pipelines
            </h3>
            <p className="text-xs text-gray-400">
              Webhooks for Meta Cloud API, automated courier status polling, and background tasks.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded bg-[#EF4444]/10 border border-[#EF4444]/20 text-[#EF4444] text-xs font-mono">
            n8n Instance v1.38.2 Online
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className="bg-[#0b0f19] text-gray-400 uppercase font-mono text-[11px] border-b border-gray-800">
              <tr>
                <th className="py-2.5 px-3">Pipeline Name</th>
                <th className="py-2.5 px-3">Trigger Contract</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Executions (24h)</th>
                <th className="py-2.5 px-3 text-right">Success Rate</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800 font-mono">
              {workflows.map((wf) => (
                <tr key={wf.id} className="hover:bg-gray-800/40">
                  <td className="py-3 px-3 font-sans font-medium text-white flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-[#EF4444]" />
                    {wf.name}
                  </td>
                  <td className="py-3 px-3 text-gray-400 font-mono text-[11px]">{wf.trigger}</td>
                  <td className="py-3 px-3">
                    {wf.status === "ACTIVE" ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        ACTIVE (LIVE)
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-gray-800 text-gray-400">
                        PAUSED
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right text-gray-200">{wf.executions24h.toLocaleString()}</td>
                  <td className="py-3 px-3 text-right font-bold text-emerald-400">{wf.successRatePct}%</td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => toggleWorkflowStatus(wf.id)}
                      className={`px-3 py-1 rounded text-xs font-semibold font-sans transition ${
                        wf.status === "ACTIVE"
                          ? "bg-gray-800 hover:bg-gray-700 text-gray-300"
                          : "bg-[#EF4444] hover:bg-[#EF4444]/15 text-black"
                      }`}
                    >
                      {wf.status === "ACTIVE" ? "Pause Flow" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 2: LIVE SIMULATORS (WHATSAPP DISPATCH & WEBP OPTIMIZATION) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Simulator 1: WhatsApp Bot Ingestion */}
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-800">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              Meta WhatsApp Business Cloud API Simulator
            </h3>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
              HSM Template Mode
            </span>
          </div>

          <form onSubmit={handleSimulateWhatsAppMessage} className="space-y-3 text-xs">
            <div>
              <label className="text-gray-400 block mb-1">Customer Phone Number (Morocco canonical +212):</label>
              <input
                type="text"
                value={testPhoneNumber}
                onChange={(e) => setTestPhoneNumber(e.target.value)}
                className="w-full px-3 py-2 bg-[#0b0f19] border border-gray-700 rounded-lg text-white font-mono focus:outline-none focus:border-[#EF4444]"
              />
            </div>

            <div>
              <label className="text-gray-400 block mb-1">Customer Name:</label>
              <input
                type="text"
                value={testCustomerName}
                onChange={(e) => setTestCustomerName(e.target.value)}
                className="w-full px-3 py-2 bg-[#0b0f19] border border-gray-700 rounded-lg text-white focus:outline-none focus:border-[#EF4444]"
              />
            </div>

            <div>
              <label className="text-gray-400 block mb-1">Purchased SKU / Mlahfa Item:</label>
              <input
                type="text"
                value={testItem}
                onChange={(e) => setTestItem(e.target.value)}
                className="w-full px-3 py-2 bg-[#0b0f19] border border-gray-700 rounded-lg text-white focus:outline-none focus:border-[#EF4444]"
              />
            </div>

            <button
              type="submit"
              disabled={isSending}
              className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-bold rounded-lg text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-emerald-500/20"
            >
              {isSending ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Dispatching payload...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> Trigger WhatsApp Confirmation
                </>
              )}
            </button>
          </form>

          {whatsappSimulationLog && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-xs font-mono text-emerald-300">
              <div className="flex items-center gap-1.5 font-bold mb-1">
                <CheckCircle2 className="w-4 h-4" /> Delivery Acknowledged
              </div>
              <p className="text-[11px] text-gray-300 leading-relaxed">{whatsappSimulationLog}</p>
            </div>
          )}
        </div>

        {/* Simulator 2: WebP Image Optimization Pipeline */}
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-800">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-[#EF4444]" />
              Automated WebP Image Pipeline &amp; SKU Sizing
            </h3>
            <span className="text-[10px] font-mono text-[#EF4444] bg-[#EF4444]/10 px-2 py-0.5 rounded">
              Fixed Dimensions 4.50m
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <p className="text-gray-400">
              Automatically converts raw studio TIFF/PNG images to lossy WebP, applies the discrete MLAHFNA watermarking seal, and generates standard aspect ratios.
            </p>

            <div>
              <div className="flex justify-between text-gray-300 mb-1">
                <span>WebP Quality Compression:</span>
                <span className="font-mono text-[#EF4444] font-bold">{imageCompressionQuality}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="95"
                value={imageCompressionQuality}
                onChange={(e) => setImageCompressionQuality(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                <span>50% (Max Compression)</span>
                <span>85% (Optimal)</span>
                <span>95% (Lossless Detail)</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSimulateImagePipeline}
              disabled={isProcessingImage}
              className="w-full py-2.5 bg-[#EF4444] hover:bg-[#EF4444]/15 disabled:opacity-50 text-black font-bold rounded-lg text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-[#EF4444]/20"
            >
              {isProcessingImage ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Compressing Studio Asset...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" /> Run Pipeline on Sample Fabric Asset
                </>
              )}
            </button>

            {imageProcessedResult && (
              <div className="p-3 bg-[#EF4444]/10 border border-[#EF4444]/20 rounded-lg text-xs font-mono text-[#EF4444] space-y-1">
                <div className="flex items-center justify-between text-white font-bold">
                  <span>Compression Ratio:</span>
                  <span className="text-emerald-400">-{imageProcessedResult.savedPct}% Size Reduction</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Original TIFF:</span>
                  <span>{imageProcessedResult.originalSizeKb} KB</span>
                </div>
                <div className="flex justify-between text-emerald-400 font-bold">
                  <span>Optimized WebP:</span>
                  <span>{imageProcessedResult.webpSizeKb} KB</span>
                </div>
                <div className="flex justify-between text-gray-400 text-[10px]">
                  <span>Applied Dimensions:</span>
                  <span>{imageProcessedResult.dimensions}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
