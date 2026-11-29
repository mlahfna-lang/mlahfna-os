"use client";

import React, { useState, useMemo, useCallback } from "react";
import {
  ReactFlow,
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Edge,
  type Node,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import {
  Cpu,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Search,
  CheckCircle2,
  Lock,
  Key,
  X,
  Send,
  Thermometer,
  Activity,
  Bot,
  MessageSquare,
  FileText,
  Layers,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";

import { SupplierNode } from "@/components/trace/nodes/SupplierNode";
import { ContainerNode } from "@/components/trace/nodes/ContainerNode";
import { FactoryNode } from "@/components/trace/nodes/FactoryNode";
import { CustomerNode } from "@/components/trace/nodes/CustomerNode";

// Register custom node types
const nodeTypes = {
  supplierNode: SupplierNode,
  containerNode: ContainerNode,
  factoryNode: FactoryNode,
  customerNode: CustomerNode,
};

// Initial nodes data
const INITIAL_NODES: Node[] = [
  {
    id: "node-supplier",
    type: "supplierNode",
    position: { x: 50, y: 160 },
    data: {
      title: "Supplier",
      supplierName: "Ayoub Ait Fkir",
      originCountry: "Chine",
      city: "Ningbo",
      materialSku: "RAW-SOIE-STD",
      lotNumber: "LOT-CN-2026-881",
      certified: true,
      isRecalled: false,
    },
  },
  {
    id: "node-container",
    type: "containerNode",
    position: { x: 380, y: 160 },
    data: {
      containerNumber: "TGHU-882031-4",
      vesselName: "CMA CGM Tanger",
      billOfLading: "BL-CN-MA-2026-904",
      customsDum: "DUM #904812",
      tempC: 21.4,
      humidityPct: 46,
      status: "CLEARED",
      isRecalled: false,
    },
  },
  {
    id: "node-factory",
    type: "factoryNode",
    position: { x: 720, y: 160 },
    data: {
      factoryName: "Atelier Sapino (Ain Sebaa)",
      stageName: "ASSEMBLY & QC",
      ordreDeFabId: "OF-2026-001",
      tailorName: "Brahim T. (Chef d'Atelier)",
      quantityProcessed: 120,
      qualityPassed: true,
      dimensionsSpec: "Standard Fabric (Rolls)",
      isRecalled: false,
    },
  },
  {
    id: "node-customer",
    type: "customerNode",
    position: { x: 1060, y: 160 },
    data: {
      customerName: "فاطمة الزهراء (Fatima Z.)",
      phoneMasked: "+212 6•• •• 49 12",
      destinationCity: "العيون (Laâyoune)",
      carrierName: "Ozon Express (Cathedis COD)",
      trackingNumber: "OZ-9941-2026",
      codAmountMad: 550,
      deliveryStatus: "DELIVERED",
      isRecalled: false,
    },
  },
];

const INITIAL_EDGES: Edge[] = [
  {
    id: "edge-sup-cont",
    source: "node-supplier",
    target: "node-container",
    animated: true,
    style: { stroke: "#00F0FF", strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color: "#00F0FF" },
  },
  {
    id: "edge-cont-fac",
    source: "node-container",
    target: "node-factory",
    animated: true,
    style: { stroke: "#5483B3", strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color: "#5483B3" },
  },
  {
    id: "edge-fac-cust",
    source: "node-factory",
    target: "node-customer",
    animated: true,
    style: { stroke: "#10B981", strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color: "#10B981" },
  },
];

const MOCK_LEDGER_EVENTS = [
  {
    id: "EVT-05-DELIVERY",
    stage: "LAST_MILE_DELIVERY",
    actor: "Brahim Oumghar (Ozon Express)",
    timestamp: "2026-11-28 14:10:00",
    blockHash: "0x88f2a1b94cde9017",
    merkleRoot: "0x88f2...e49a",
    status: "CONFIRMED_COD",
  },
  {
    id: "EVT-04-WMS_DISPATCH",
    stage: "SCAN_TO_PACK_DISPATCH",
    actor: "Karim M. (Ain Sebaa Hub)",
    timestamp: "2026-11-27 18:20:15",
    blockHash: "0x77c1d402aa1e3091",
    merkleRoot: "0x77c1...b810",
    status: "TAMPER_SEALED",
  },
  {
    id: "EVT-03-USINE_QC",
    stage: "USINE_QUALITY_QC",
    actor: "Amina K. (Sapino Quality)",
    timestamp: "2026-11-27 11:30:00",
    blockHash: "0x55d4918ef002c918",
    merkleRoot: "0x55d4...a112",
    status: "GRADE_A_PASSED",
  },
  {
    id: "EVT-02-CUSTOMS_CLEAR",
    stage: "CUSTOMS_PORTNET_CLEAR",
    actor: "Inspecteur Douane (Tanger-Med)",
    timestamp: "2026-11-25 09:12:00",
    blockHash: "0x33e9b110cd904812",
    merkleRoot: "0x33e9...0912",
    status: "SCANNER_VERT",
  },
  {
    id: "EVT-01-RAW_INGEST",
    stage: "RAW_MATERIAL_INTAKE",
    actor: "Ayoub Ait Fkir (Ningbo Mills)",
    timestamp: "2026-10-28 16:45:00",
    blockHash: "0x11a0cc7781b04921",
    merkleRoot: "0x11a0...8810",
    status: "GENESIS_BLOCK",
  },
];

export function ProductDnaWorkspaceClient() {
  const [nodes, setNodes, onNodesChange] = useNodesState(INITIAL_NODES);
  const [edges, setEdges, onEdgesChange] = useEdgesState(INITIAL_EDGES);

  // Recall Simulation & Draft Campaign State
  const [recallActive, setRecallActive] = useState(false);
  const [draftCampaignModalOpen, setDraftCampaignModalOpen] = useState(false);
  const [managerPin, setManagerPin] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [campaignApproved, setCampaignApproved] = useState(false);

  // AI Copilot Sidebar State
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<
    Array<{ sender: "user" | "copilot"; text: string; timestamp: string }>
  >([
    {
      sender: "copilot",
      text: "مرحباً بك في نظام الذكاء الاصطناعي لتتبع Product DNA. يمكنك سؤالي عن سلسلة التوريد، فحص تقلبات درجات الحرارة في الحاويات، أو فحص مخاطر التزييف.",
      timestamp: "17:30",
    },
  ]);

  // Toggle Recall Simulation Blast Radius
  const handleToggleRecallSimulation = useCallback(() => {
    const nextState = !recallActive;
    setRecallActive(nextState);

    // Update nodes styling for blast-radius visual feedback
    setNodes((prevNodes) =>
      prevNodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          isRecalled: nextState,
        },
      }))
    );

    // Update edges styling to glitch crimson
    setEdges((prevEdges) =>
      prevEdges.map((edge) => ({
        ...edge,
        style: {
          stroke: nextState ? "#FF0055" : edge.id.includes("sup") ? "#00F0FF" : edge.id.includes("cont") ? "#5483B3" : "#10B981",
          strokeWidth: nextState ? 3 : 2,
        },
      }))
    );

    if (nextState) {
      setDraftCampaignModalOpen(true);
    }
  }, [recallActive, setEdges, setNodes]);

  // Authorize Recall Campaign with Quality Manager PIN (Multi-Sig requirement)
  const handleAuthorizeRecallCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (managerPin === "2026" || managerPin === "9048") {
      setPinError(null);
      setCampaignApproved(true);
      setTimeout(() => {
        setDraftCampaignModalOpen(false);
      }, 1500);
    } else {
      setPinError("رمز التفويض الإداري PIN غير صحيح. يتطلب موافقة مدير الجودة (PIN: 2026).");
    }
  };

  // AI Copilot Send Message
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput.trim();
    setMessages((prev) => [
      ...prev,
      { sender: "user", text: userMsg, timestamp: "الآن" },
    ]);
    setChatInput("");

    setTimeout(() => {
      let botResponse = "تم فحص سجلات البلوكشين وتأكيد موثوقية الدفعة OF-2026-001.";
      const lower = userMsg.toLowerCase();
      if (lower.includes("حرارة") || lower.includes("temp") || lower.includes("iot")) {
        botResponse = "حساسات IoT سجلت متوسط درجة حرارة 21.4°C ورطوبة 46% داخل الحاوية TGHU-882031-4 طوال الرحلة البحرية، دون أي تجاوز لحدود السلامة.";
      } else if (lower.includes("أصل") || lower.includes("قطن") || lower.includes("قماش") || lower.includes("origin")) {
        botResponse = "تم استيراد قماش الحرير من Ningbo عبر المورد أيوب أيت فقير، بشهادة منشأ أصلية مسجلة في PortNet تحت رقم DUM #904812.";
      } else if (lower.includes("استرجاع") || lower.includes("recall") || lower.includes("عيب")) {
        botResponse = "في حال وجود خلل نسيجي، يمكنك النقر على 'RECALL SIMULATION' لاحتساب نطاق التأثير وعرض المسودة بانتظار توقيع مدير الجودة.";
      }

      setMessages((prev) => [
        ...prev,
        { sender: "copilot", text: botResponse, timestamp: "الآن" },
      ]);
    }, 700);
  };

  return (
    <div className="relative min-h-screen bg-[#021024] text-[#C1E8FF] flex flex-col overflow-hidden font-sans select-none">
      {/* SCANLINE CYBERPUNK OVERLAY */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,240,255,0.015)_1px,transparent_1px)] bg-[size:100%_4px] pointer-events-none z-10" />

      {/* ========================================================================= */}
      {/* 1. TOP COMMAND & TELEMETRY HUD BAR */}
      {/* ========================================================================= */}
      <header className="relative z-20 h-20 px-6 border-b border-[#5483B3]/30 bg-[#052659]/90 backdrop-blur-xl flex items-center justify-between gap-4 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-[#00F0FF]/15 border border-[#00F0FF]/50 flex items-center justify-center text-[#00F0FF] shadow-[0_0_15px_#00F0FF40]">
            <Cpu className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-white tracking-wider font-mono">
                PRODUCT DNA & TRACEABILITY
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40 font-mono">
                IMMUTABLE GRAPH
              </span>
            </div>
            <p className="text-xs text-[#7DA0CA] font-mono">
              SERIAL: <strong className="text-[#C1E8FF]">MLH-DNA-2026-X8849</strong> • LOT:{" "}
              <strong className="text-[#00F0FF]">OF-2026-001</strong>
            </p>
          </div>
        </div>

        {/* Global Controls & Actions */}
        <div className="flex items-center gap-3">
          {/* IoT Telemetry Readout */}
          <div className="hidden xl:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#021024]/80 border border-[#5483B3]/35 text-xs font-mono">
            <Thermometer className="h-4 w-4 text-[#00F0FF]" />
            <span className="text-[#7DA0CA]">IoT:</span>
            <span className="text-[#C1E8FF] font-bold">21.4°C • 46% RH</span>
          </div>

          {/* AI Copilot Toggle Button */}
          <button
            type="button"
            onClick={() => setCopilotOpen((prev) => !prev)}
            className={`h-11 px-4 rounded-xl border transition-all font-mono text-xs font-bold flex items-center gap-2 cursor-pointer ${
              copilotOpen
                ? "bg-[#8B5CF6] text-white border-[#8B5CF6] shadow-[0_0_20px_#8B5CF680]"
                : "bg-[#8B5CF6]/20 border-[#8B5CF6]/50 text-[#C1E8FF] hover:bg-[#8B5CF6]/30 shadow-[0_0_15px_#8B5CF640]"
            }`}
          >
            <Sparkles className="h-4 w-4 text-purple-300" />
            <span>AI COPILOT</span>
          </button>

          {/* PROMINENT RECALL SIMULATION BUTTON */}
          <button
            type="button"
            onClick={handleToggleRecallSimulation}
            className={`h-11 px-5 rounded-xl font-mono text-xs font-black tracking-wider flex items-center gap-2.5 transition-all cursor-pointer ${
              recallActive
                ? "bg-[#FF0055] text-white shadow-[0_0_25px_#FF005590] animate-pulse"
                : "bg-gradient-to-r from-[#FF0055] to-[#EF4444] text-white hover:brightness-110 shadow-[0_0_20px_#FF005550]"
            }`}
          >
            <AlertTriangle className="h-4 w-4 stroke-[3]" />
            <span>{recallActive ? "SIMULATION ACTIVE" : "RECALL SIMULATION"}</span>
          </button>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 2. MAIN WORKSPACE: GRAPH CANVAS + IMMUTABLE EVENT TIMELINE */}
      {/* ========================================================================= */}
      <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* CENTER / LEFT: @xyflow/react GRAPH ENGINE (8 cols) */}
        <main className="lg:col-span-8 relative bg-[#021024] h-[calc(100vh-5rem)]">
          {/* Recall Active Alert Notification */}
          {recallActive && (
            <div className="absolute top-4 left-4 right-4 z-20 p-3.5 rounded-2xl bg-[#FF0055]/20 border-2 border-[#FF0055] backdrop-blur-xl flex items-center justify-between gap-3 shadow-[0_0_30px_#FF005540]">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-5 w-5 text-[#FF0055] shrink-0 animate-ping" />
                <span className="font-mono text-xs font-black text-white">
                  محاكاة الاسترجاع نشطة (Blast Radius): تم تظليل المسار المتأثر باللون الأحمر
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDraftCampaignModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-[#FF0055] hover:brightness-110 text-white font-mono text-xs font-black shrink-0 cursor-pointer"
              >
                عرض مسودة حملة الاسترجاع
              </button>
            </div>
          )}

          {/* Interactive React Flow 2D Canvas */}
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{ padding: 0.25 }}
            className="bg-[#021024]"
          >
            <Background color="#5483B3" gap={24} size={1} />
            <Controls className="!bg-[#052659] !border !border-[#5483B3]/40 !fill-[#C1E8FF] !rounded-xl" />
            <MiniMap
              className="!bg-[#052659]/80 !border !border-[#5483B3]/40 !rounded-xl overflow-hidden"
              nodeColor={(n) => (n.data?.isRecalled ? "#FF0055" : "#00F0FF")}
            />
          </ReactFlow>
        </main>

        {/* RIGHT: IMMUTABLE EVENT TIMELINE SIDE PANEL (4 cols) */}
        <aside className="lg:col-span-4 border-l border-[#5483B3]/30 bg-[#052659]/90 backdrop-blur-xl p-5 flex flex-col justify-between overflow-y-auto h-[calc(100vh-5rem)]">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#5483B3]/30">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#10B981]" />
                <h3 className="font-bold text-sm text-white font-mono">سجل التتبع اللامتغير</h3>
              </div>
              <span className="text-[10px] font-mono text-[#00F0FF] bg-[#00F0FF]/15 px-2 py-0.5 rounded border border-[#00F0FF]/30">
                MERKLE PROOF
              </span>
            </div>

            {/* Merkle Root Header */}
            <div className="p-3 rounded-xl bg-[#021024] border border-[#5483B3]/30 font-mono text-[11px] space-y-1">
              <span className="text-[#7DA0CA] block">CURRENT MERKLE ROOT:</span>
              <span className="text-[#C1E8FF] font-black break-all">
                0x88f2a1b94cde901723e49af8812c30
              </span>
            </div>

            {/* Virtualized Timeline Events */}
            <div className="space-y-2.5 font-mono">
              {MOCK_LEDGER_EVENTS.map((ev) => (
                <div
                  key={ev.id}
                  className="p-3 rounded-xl bg-[#021024]/80 border border-[#5483B3]/30 space-y-1.5 hover:border-[#00F0FF]/50 transition-colors"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-black text-[#00F0FF]">{ev.stage}</span>
                    <span className="text-[10px] text-[#7DA0CA]">{ev.timestamp.slice(11)}</span>
                  </div>
                  <p className="text-xs text-[#C1E8FF]">{ev.actor}</p>
                  <div className="flex items-center justify-between text-[10px] text-[#7DA0CA] pt-1 border-t border-[#5483B3]/20">
                    <span>Hash: {ev.blockHash}</span>
                    <span className="text-emerald-400 font-bold">{ev.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#5483B3]/30 space-y-2">
            <button
              type="button"
              className="w-full py-3 rounded-xl bg-[#5483B3] hover:bg-[#7DA0CA] text-[#021024] font-mono text-xs font-black transition-colors cursor-pointer"
            >
              تصدير ملف التدقيق الرقمي (Audit Dossier)
            </button>
          </div>
        </aside>
      </div>

      {/* ========================================================================= */}
      {/* 3. DRAFT RECALL CAMPAIGN MODAL (MULTI-SIG / PIN APPROVAL REQUIRED) */}
      {/* ========================================================================= */}
      {draftCampaignModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-3xl bg-[#052659] border-2 border-[#FF0055]/50 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#5483B3]/30 pb-3">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-6 w-6 text-[#FF0055]" />
                <h3 className="text-lg font-black text-white font-mono">
                  DRAFT RECALL CAMPAIGN (مسودة حملة الاسترجاع)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDraftCampaignModalOpen(false)}
                className="text-[#7DA0CA] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Policy Notice: NO AUTO-SEND! */}
            <div className="p-3.5 rounded-xl bg-[#021024] border border-[#FF0055]/40 text-xs font-mono space-y-1">
              <span className="text-amber-400 font-bold flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5" />
                <span>حظر الإرسال التلقائي الصارم (Zero Auto-Send Policy)</span>
              </span>
              <p className="text-[#C1E8FF]">
                لن يتم إرسال أي رسائل إلى الزبائن أو شركات الشحن إلا بعد إدخال رمز الموافقة الإدارية PIN لمدير الجودة.
              </p>
            </div>

            {/* Affected Customers Table */}
            <div className="space-y-2">
              <span className="text-xs font-mono font-bold text-[#7DA0CA] block">
                الزبائن والطلبيات المتأثرة بنطاق العيب:
              </span>
              <div className="p-3 rounded-xl bg-[#021024] border border-[#5483B3]/30 space-y-2 text-xs font-mono max-h-36 overflow-y-auto">
                <div className="flex items-center justify-between text-[#C1E8FF] pb-1 border-b border-[#5483B3]/20">
                  <span>الزبون: فاطمة الزهراء (العيون)</span>
                  <span className="text-amber-400">OZ-9941 • 550 MAD</span>
                </div>
                <div className="flex items-center justify-between text-[#C1E8FF] pb-1 border-b border-[#5483B3]/20">
                  <span>الزبون: خديجة ب. (مراكش)</span>
                  <span className="text-amber-400">OZ-8822 • 700 MAD</span>
                </div>
                <div className="flex items-center justify-between text-[#C1E8FF]">
                  <span>مخزن عين السبع (WMS):</span>
                  <span className="text-emerald-400">140 قطعة محجوزة</span>
                </div>
              </div>
            </div>

            {/* Pre-written WhatsApp Draft Template */}
            <div className="space-y-1.5">
              <span className="text-xs font-mono font-bold text-[#7DA0CA] block">
                مسودة رسالة الواتساب الجاهزة (WhatsApp Template Preview):
              </span>
              <div className="p-3 rounded-xl bg-[#021024] border border-emerald-500/30 text-xs text-brand-ice font-mono leading-relaxed">
                "السلام عليكم زبونتنا الكريمة، تحية من إدارة الجودة لعلامة ملاحفنا. نود إبلاغكم بإجراء فحص وقائي للقطعة المستلمة ضمن الطلبية OZ-9941، ونقدم لكم استبدالاً مجانياً فورياً عبر موزعنا مع هدية ترضية. شكراً لثقتكم."
              </div>
            </div>

            {/* Manual PIN Approval Form */}
            {campaignApproved ? (
              <div className="p-4 rounded-xl bg-semantic-success/20 border border-semantic-success text-semantic-success font-mono font-bold text-center">
                ✓ تم اعتماد الحملة بنجاح وتفويض مركز الاتصال بالمتابعة
              </div>
            ) : (
              <form onSubmit={handleAuthorizeRecallCampaign} className="space-y-3 pt-2">
                <div className="flex items-center gap-3">
                  <div className="relative flex-1">
                    <Key className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7DA0CA]" />
                    <input
                      type="password"
                      maxLength={4}
                      value={managerPin}
                      onChange={(e) => setManagerPin(e.target.value)}
                      placeholder="أدخل رمز PIN لمدير الجودة (2026)..."
                      className="w-full h-12 pr-11 pl-4 rounded-xl bg-[#021024] border border-[#FF0055]/50 font-mono text-sm font-bold text-white focus:outline-none focus:border-[#FF0055]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-12 px-6 rounded-xl bg-[#FF0055] hover:brightness-110 text-white font-mono text-xs font-black cursor-pointer transition-all"
                  >
                    تأكيد وتفويض الإرسال
                  </button>
                </div>
                {pinError && (
                  <p className="text-xs text-[#FF0055] font-mono font-bold">{pinError}</p>
                )}
              </form>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. AI COPILOT INTERACTIVE SIDEBAR OVERLAY */}
      {/* ========================================================================= */}
      {copilotOpen && (
        <aside className="fixed top-20 right-0 bottom-0 w-full sm:w-[420px] z-40 bg-[#052659]/98 backdrop-blur-2xl border-l-2 border-[#8B5CF6]/50 shadow-[-20px_0_50px_rgba(2,16,36,0.95)] flex flex-col justify-between p-5 animate-in slide-in-from-right duration-300">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#8B5CF6]/30">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#8B5CF6]" />
                <h3 className="font-mono text-sm font-black text-white">
                  MLAHFNA NEURAL AUDIT COPILOT
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCopilotOpen(false)}
                className="text-[#7DA0CA] hover:text-white font-mono text-xs cursor-pointer"
              >
                [إغلاق]
              </button>
            </div>

            {/* Neural Telemetry Cards */}
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="p-2.5 rounded-xl bg-[#021024] border border-[#8B5CF6]/30 space-y-0.5">
                <span className="text-[#7DA0CA] block text-[10px]">احتمال التزييف:</span>
                <span className="text-emerald-400 font-bold">0.01% (أصلي 100%)</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#021024] border border-[#8B5CF6]/30 space-y-0.5">
                <span className="text-[#7DA0CA] block text-[10px]">استقرار IoT الحراري:</span>
                <span className="text-[#00F0FF] font-bold">+0.4°C (مثالي)</span>
              </div>
            </div>

            {/* Quick Action Suggestion Prompts */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-mono text-[#7DA0CA] block">أسئلة تدقيق مقترحة:</span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "ما هو مصدر القطن؟",
                  "هل هناك تقلبات حرارية؟",
                  "محاكاة استرجاع الدفعة",
                ].map((prompt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setChatInput(prompt)}
                    className="text-[10px] font-mono px-2.5 py-1 rounded-lg bg-[#021024] hover:bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 text-[#C1E8FF] transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat Messages Stream */}
            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-2xl text-xs font-mono leading-relaxed ${
                    m.sender === "copilot"
                      ? "bg-[#021024] border border-[#8B5CF6]/30 text-[#C1E8FF]"
                      : "bg-[#8B5CF6]/20 border border-[#8B5CF6]/50 text-white ml-6"
                  }`}
                >
                  <p>{m.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Chat Input Box */}
          <form onSubmit={handleSendMessage} className="relative mt-4">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="اطرح سؤالاً على المساعد الذكي حول المنتج..."
              className="w-full h-12 pl-12 pr-4 rounded-xl bg-[#021024] border border-[#8B5CF6]/40 font-mono text-xs text-white placeholder:text-[#7DA0CA]/50 focus:border-[#8B5CF6] outline-none"
            />
            <button
              type="submit"
              className="absolute left-2 top-2 bottom-2 px-3 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white flex items-center justify-center cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </aside>
      )}
    </div>
  );
}
