"use client";

import React, { useState, useMemo } from "react";
import {
  Bot,
  Play,
  Pause,
  Send,
  Plus,
  Trash2,
  ClipboardCheck,
  AlertCircle,
  CheckCircle2,
  Clock,
  Sparkles,
  ChevronRight,
  User,
  MapPin,
  Phone,
  Truck,
} from "lucide-react";
import {
  BRAND_AGENT_REGISTRY,
  BRAND_CATALOG_ITEMS,
  TIME_SLOTS,
  TIME_SLOT_LABELS,
  WHOLESALE_MIN_PIECES,
  getBrandShippingFeeMAD,
  type BrandKey,
  type SocialChannel,
  type DeliveryTimeSlot,
  type AiOrderCaptureResult,
} from "@/lib/ai/brand-agent-registry";
import {
  BrandSocialIcon,
  type BrandSocialIconKey,
} from "@/components/ui/BrandSocialIcons";

export interface OmnichannelMessage {
  id: string;
  sender: "customer" | "ai" | "agent";
  text: string;
  timestamp: string;
  slaLatency?: string;
}

export interface OmnichannelTicket {
  id: string;
  ticketNumber: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  deliveryDate: string;
  timeSlot: DeliveryTimeSlot;
  exactTime?: string;
  note?: string;
  channel: SocialChannel;
  brand: BrandKey;
  status: "ACTIVE_AI" | "A_CONFIRMER" | "CONFIRMED_CRM" | "HUMAN_OVERRIDE";
  items: Array<{ sku: string; qty: number }>;
  messages: OmnichannelMessage[];
  lastActivity: string;
  unreadCount?: number;
}

// 7 Connected channels in exact required order
const CHANNELS_ORDER: Array<{
  id: SocialChannel;
  label: string;
  brandIconKey: BrandSocialIconKey;
}> = [
  { id: "WHATSAPP", label: "واتساب (WhatsApp)", brandIconKey: "WHATSAPP" },
  { id: "INSTAGRAM", label: "إنستغرام (Instagram)", brandIconKey: "INSTAGRAM" },
  { id: "TIKTOK", label: "تيك توك (TikTok)", brandIconKey: "TIKTOK" },
  { id: "FACEBOOK", label: "فيسبوك (Facebook)", brandIconKey: "FACEBOOK" },
  { id: "MESSENGER", label: "ميسنجر (Messenger)", brandIconKey: "MESSENGER" },
  { id: "SNAPCHAT", label: "سناب شات (Snapchat)", brandIconKey: "SNAPCHAT" },
  { id: "X", label: "X", brandIconKey: "X" },
];

const HOLDING_BRANDS: BrandKey[] = [
  "MLAHFNA",
  "MUQAM",
  "DOU",
  "LE_REEM",
  "SABR",
  "ARZI",
  "CERVID",
];

function tomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

// Initial realistic live Moroccan COD customer inbox records
const INITIAL_TICKETS: OmnichannelTicket[] = [
  {
    id: "tck-01",
    ticketNumber: "TCK-8491",
    customerName: "لالة مريم الفاسي",
    phone: "0661234567",
    city: "الدار البيضاء",
    address: "حي المعاريف، زنقة نور الدين بن طه، إقامة الزهراء رقم 14",
    deliveryDate: tomorrowIso(),
    timeSlot: "MATIN",
    channel: "WHATSAPP",
    brand: "MLAHFNA",
    status: "A_CONFIRMER",
    items: [{ sku: "MLH-MHJ-450", qty: 2 }],
    lastActivity: "منذ 2 دقيقة",
    unreadCount: 1,
    messages: [
      {
        id: "m-1",
        sender: "customer",
        text: "السلام عليكم، عجباتني ملحفة تركي المهجر بغيت جوج بياسات بالكريستال.",
        timestamp: "10:14",
      },
      {
        id: "m-2",
        sender: "ai",
        text: "مرحباً بك لالة مريم فـ ملاحفنا ✨ ملحفة تركي المهجر متوفرة فالمخزون بـ 75 DH. باش نأكدوا الطلبية عطينا عفاك: الاسم الكامل، رقم الهاتف، المدينة، العنوان، نهار والتوقيت المفضل للتوصيل 🚚📦.",
        timestamp: "10:14",
        slaLatency: "0.4s",
      },
      {
        id: "m-3",
        sender: "customer",
        text: "مريم الفاسي، كازا المعاريف زنقة نور الدين بن طه إقامة الزهراء رقم 14، جيبيوها ليا غدا الصباح عفاك.",
        timestamp: "10:16",
      },
    ],
  },
  {
    id: "tck-02",
    ticketNumber: "TCK-8492",
    customerName: "سي عبد الرحيم بنجلون",
    phone: "0652998877",
    city: "مراكش",
    address: "جيليز، شارع محمد السادس، عمارة الأطلس رقم 8",
    deliveryDate: tomorrowIso(),
    timeSlot: "APRES_MIDI",
    channel: "INSTAGRAM",
    brand: "MUQAM",
    status: "ACTIVE_AI",
    items: [{ sku: "MQM-SLH-GLF", qty: 1 }],
    lastActivity: "منذ 5 دقائق",
    messages: [
      {
        id: "m-4",
        sender: "customer",
        text: "بشحال السلهم الخليجي الفاخر واش فيه القب ولا بدون قب؟",
        timestamp: "10:10",
      },
      {
        id: "m-5",
        sender: "ai",
        text: "مرحباً بك سي عبد الرحيم فـ مقام (MUQAM) ✨ السلهم الخليجي الفاخر بدون قب متوفر بـ 550 DH شامل التوصيل المجاني للدار 🚚. واش نسجلوا ليك الطلبية؟",
        timestamp: "10:10",
        slaLatency: "0.3s",
      },
    ],
  },
  {
    id: "tck-03",
    ticketNumber: "TCK-8493",
    customerName: "فاطمة الزهراء العلوي",
    phone: "0701122334",
    city: "طنجة",
    address: "مالاباطا، مجمع ديار البحر شقة 22",
    deliveryDate: tomorrowIso(),
    timeSlot: "SOIR",
    channel: "TIKTOK",
    brand: "MLAHFNA",
    status: "A_CONFIRMER",
    items: [{ sku: "MLH-SWT-5PK", qty: 1 }],
    lastActivity: "منذ 8 دقائق",
    messages: [
      {
        id: "m-6",
        sender: "customer",
        text: "شفت الڤيديو فـ تيك توك، واش باك سويتر جاكار متوفر فالمقاس XL؟",
        timestamp: "10:07",
      },
      {
        id: "m-7",
        sender: "ai",
        text: "مرحباً بك لالة فاطمة الزهراء ✨ نعم، باك سويتر جاكار 5 قطع متوفر فالمقاس L-XXL بـ 199 DH مع التوصيل بـ 50 DH عبر Ozon Express 📦. عطينا العنوان ورقم التيليفون باش نصيفطوها ليك.",
        timestamp: "10:07",
        slaLatency: "0.5s",
      },
      {
        id: "m-8",
        sender: "customer",
        text: "طنجة مالاباطا ديار البحر شقة 22، التيليفون 0701122334 صيفطوها مع العشية.",
        timestamp: "10:09",
      },
    ],
  },
  {
    id: "tck-04",
    ticketNumber: "TCK-8494",
    customerName: "ياسين التازي",
    phone: "0663445566",
    city: "فاس",
    address: "طريق إيموزار، إقامة النرجس عمارة ب",
    deliveryDate: tomorrowIso(),
    timeSlot: "PRECIS",
    exactTime: "11:30",
    channel: "FACEBOOK",
    brand: "DOU",
    status: "ACTIVE_AI",
    items: [],
    lastActivity: "منذ 15 دقيقة",
    messages: [
      {
        id: "m-9",
        sender: "customer",
        text: "السلام، واش عندكم أسلاك كهربائية 2.5 ملم وإنارة LED للمحل مع الضمان؟",
        timestamp: "09:58",
      },
      {
        id: "m-10",
        sender: "ai",
        text: "مرحباً بك سي ياسين فـ دُو (DÔU) ✨ متوفرة إنارة LED والأسلاك المعتمدة 220V-240V للمحلات والمنازل مع ضمان الجودة 💡. عطينا الكمية ونعطيوك دوفي رسمي فوراً.",
        timestamp: "09:58",
        slaLatency: "0.4s",
      },
    ],
  },
];

const inputCls =
  "w-full rounded-xl bg-[#121418] border border-[#242F49] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#EF4444] focus:outline-none transition-colors";

export function OmnichannelLiveControlCenter({
  initialChannel = "WHATSAPP",
}: {
  initialChannel?: SocialChannel;
}) {
  const [selectedBrand, setSelectedBrand] = useState<BrandKey>("MLAHFNA");
  const [selectedChannel, setSelectedChannel] = useState<SocialChannel>(initialChannel);
  const [tickets, setTickets] = useState<OmnichannelTicket[]>(INITIAL_TICKETS);
  const [selectedTicketId, setSelectedTicketId] = useState<string>("tck-01");
  const [isAiPaused, setIsAiPaused] = useState(false);
  const [manualMessage, setManualMessage] = useState("");

  // Direct 6-Field editing state
  const activeTicket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) ?? tickets[0],
    [tickets, selectedTicketId]
  );

  const [formName, setFormName] = useState(activeTicket?.customerName ?? "");
  const [formPhone, setFormPhone] = useState(activeTicket?.phone ?? "");
  const [formCity, setFormCity] = useState(activeTicket?.city ?? "");
  const [formAddress, setFormAddress] = useState(activeTicket?.address ?? "");
  const [formDate, setFormDate] = useState(activeTicket?.deliveryDate ?? tomorrowIso());
  const [formTimeSlot, setFormTimeSlot] = useState<DeliveryTimeSlot>(activeTicket?.timeSlot ?? "MATIN");
  const [formExactTime, setFormExactTime] = useState(activeTicket?.exactTime ?? "");
  const [formNote, setFormNote] = useState(activeTicket?.note ?? "");
  const [formItems, setFormItems] = useState(activeTicket?.items ?? []);

  // Sync form when active ticket changes
  const [syncedTicketId, setSyncedTicketId] = useState(selectedTicketId);
  if (syncedTicketId !== selectedTicketId && activeTicket) {
    setSyncedTicketId(selectedTicketId);
    setFormName(activeTicket.customerName);
    setFormPhone(activeTicket.phone);
    setFormCity(activeTicket.city);
    setFormAddress(activeTicket.address);
    setFormDate(activeTicket.deliveryDate);
    setFormTimeSlot(activeTicket.timeSlot);
    setFormExactTime(activeTicket.exactTime ?? "");
    setFormNote(activeTicket.note ?? "");
    setFormItems(activeTicket.items);
  }

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pushSuccess, setPushSuccess] = useState<AiOrderCaptureResult | null>(null);
  const [pushError, setPushError] = useState<string | null>(null);

  const catalog = BRAND_CATALOG_ITEMS[selectedBrand] ?? [];
  const shippingFee = getBrandShippingFeeMAD(selectedBrand);

  const priceFor = (sku: string, qty: number) => {
    const p = catalog.find((c) => c.sku === sku);
    if (!p) return 0;
    return qty >= WHOLESALE_MIN_PIECES && p.wholesalePriceMAD ? p.wholesalePriceMAD : p.retailPriceMAD;
  };

  const subtotal = formItems.reduce((sum, l) => sum + priceFor(l.sku, l.qty) * l.qty, 0);
  const total = formItems.length > 0 ? subtotal + shippingFee : 0;

  // Filtered tickets by channel and brand
  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => t.channel === selectedChannel);
  }, [tickets, selectedChannel]);

  const handleSendManualReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualMessage.trim() || !activeTicket) return;

    const newMsg: OmnichannelMessage = {
      id: `m-${Date.now()}`,
      sender: "agent",
      text: manualMessage.trim(),
      timestamp: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
    };

    setTickets((prev) =>
      prev.map((t) =>
        t.id === activeTicket.id
          ? {
              ...t,
              status: "HUMAN_OVERRIDE",
              messages: [...t.messages, newMsg],
              lastActivity: "الآن",
            }
          : t
      )
    );
    setManualMessage("");
  };

  const handleConfirmAndPushToCrm = async (e: React.FormEvent) => {
    e.preventDefault();
    setPushError(null);
    setPushSuccess(null);

    if (formItems.length === 0) {
      setPushError("يرجى اختيار منتج واحد على الأقل من الكتالوج قبل تأكيد الطلبية.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/ai-agent/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand: selectedBrand,
          channel: selectedChannel,
          fullName: formName,
          phone: formPhone,
          city: formCity,
          address: formAddress,
          deliveryDate: formDate,
          timeSlot: formTimeSlot,
          exactTime: formTimeSlot === "PRECIS" ? formExactTime : undefined,
          note: formNote || undefined,
          items: formItems,
        }),
      });

      const json = (await res.json()) as
        | { success: true; data: AiOrderCaptureResult }
        | { success: false; error: string };

      if (json.success) {
        setPushSuccess(json.data);
        // Update ticket status in list
        setTickets((prev) =>
          prev.map((t) =>
            t.id === activeTicket?.id
              ? {
                  ...t,
                  status: "CONFIRMED_CRM",
                  customerName: formName,
                  phone: formPhone,
                  city: formCity,
                  address: formAddress,
                }
              : t
          )
        );
      } else {
        setPushError(json.error);
      }
    } catch {
      setPushError("تعذر الاتصال بخادم الـ CRM الداخلي.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 text-white animate-in fade-in duration-300">
      {/* 1. Persistent Top Brand Switcher Pills */}
      <div className="rounded-2xl bg-[#1B1E2F] border border-[#242F49] p-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-300">سياق العلامة التجارية (Brand Context):</span>
            <span className="text-[10px] font-mono text-[#EF4444] bg-[#EF4444]/15 border border-[#EF4444]/30 px-2 py-0.5 rounded-full">
              عزل تام للأسعار والكتالوج
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {HOLDING_BRANDS.map((brandKey) => {
              const profile = BRAND_AGENT_REGISTRY[brandKey];
              const isSelected = selectedBrand === brandKey;
              return (
                <button
                  key={brandKey}
                  type="button"
                  onClick={() => setSelectedBrand(brandKey)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#EF4444] text-white shadow-lg shadow-[#EF4444]/25 scale-105"
                      : "bg-[#121418] border border-[#242F49] text-slate-400 hover:text-white hover:border-[#EF4444]/50"
                  }`}
                >
                  <span>{brandKey}</span>
                  <span className="text-[10px] opacity-80 font-normal">
                    ({profile?.defaultRollsAvailable ?? 0} Rolls)
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Brand Active Spec Banner */}
        <div className="mt-3 pt-3 border-t border-[#242F49] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <strong className="text-white">{BRAND_AGENT_REGISTRY[selectedBrand].agentName}</strong>
            <span className="text-slate-400">|</span>
            <span className="text-slate-300">{BRAND_AGENT_REGISTRY[selectedBrand].persona.pricingSummary}</span>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-mono">
            <span>سياسة الشحن: {BRAND_AGENT_REGISTRY[selectedBrand].persona.shippingPolicy}</span>
            <span className="text-[#EF4444] font-bold">
              المتابعة ➔ {BRAND_AGENT_REGISTRY[selectedBrand].persona.suiviSupervisor}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Omnichannel 7-Channels Bar (Exact Fixed Order) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {CHANNELS_ORDER.map((ch) => {
          const isSelected = selectedChannel === ch.id;
          const ticketCount = tickets.filter((t) => t.channel === ch.id).length;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => setSelectedChannel(ch.id)}
              className={`flex items-center justify-between p-3 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                isSelected
                  ? "bg-[#EF4444] border-[#EF4444] text-white shadow-xl shadow-[#EF4444]/25"
                  : "bg-[#1B1E2F] border-[#242F49] text-slate-300 hover:border-[#EF4444]/50 hover:text-white"
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <BrandSocialIcon name={ch.brandIconKey} className="h-4 w-4 shrink-0 shadow-sm" />
                <span className="truncate">{ch.label}</span>
              </div>
              {ticketCount > 0 && (
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full font-bold ${
                    isSelected ? "bg-white text-[#EF4444]" : "bg-[#EF4444]/20 text-[#EF4444]"
                  }`}
                >
                  {ticketCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 3. Split-Screen Control Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT PANEL: Live Inbox & Conversational Stream (7 cols on lg) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl bg-[#1B1E2F] border border-[#242F49] p-5 shadow-2xl space-y-4">
            {/* Inbox Header with AI Pause/Override Button */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242F49] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444]">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>محادثات {selectedChannel} المباشرة</span>
                    <span className="text-[10px] font-mono bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 px-2 py-0.5 rounded-full">
                      SLA &lt; 1s
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    تدفق الردود الذكية بالدارجة مع خيار التدخل البشري الفوري
                  </p>
                </div>
              </div>

              {/* Single-Click AI Pause / Manual Override Button */}
              <button
                type="button"
                onClick={() => setIsAiPaused((prev) => !prev)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isAiPaused
                    ? "bg-amber-500 text-black shadow-lg shadow-amber-500/30 animate-pulse"
                    : "bg-[#121418] border border-[#242F49] text-slate-300 hover:border-amber-500/50 hover:text-white"
                }`}
              >
                {isAiPaused ? (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    <span>استئناف الـ AI التلقائي (&lt;1s)</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5 text-[#EF4444]" />
                    <span>إيقاف الـ AI مؤقتاً (تدخل بشري)</span>
                  </>
                )}
              </button>
            </div>

            {/* Warning Banner When AI is Paused */}
            {isAiPaused && (
              <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-300">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
                <span className="font-medium">
                  ⚠️ تم إيقاف الذكاء الاصطناعي مؤقتاً — التدخل البشري مفعّل الآن للرد على الزبون يدوياً.
                </span>
              </div>
            )}

            {/* Ticket Selector Strip */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
              {filteredTickets.map((t) => {
                const isSelected = t.id === selectedTicketId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTicketId(t.id)}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-left border text-xs whitespace-nowrap transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[#121418] border-[#EF4444] text-white shadow-md shadow-[#EF4444]/20"
                        : "bg-[#121418]/60 border-[#242F49] text-slate-400 hover:border-slate-600 hover:text-white"
                    }`}
                  >
                    <User className="h-3.5 w-3.5 text-[#EF4444]" />
                    <div>
                      <p className="font-bold">{t.customerName}</p>
                      <p className="text-[10px] font-mono opacity-80">{t.ticketNumber} • {t.city}</p>
                    </div>
                    <ChevronRight className="h-3 w-3 opacity-60" />
                  </button>
                );
              })}
            </div>

            {/* Message Thread Viewer */}
            <div className="rounded-xl bg-[#121418] border border-[#242F49] p-4 space-y-3 min-h-[320px] max-h-[420px] overflow-y-auto">
              {activeTicket?.messages.map((m) => {
                const isCustomer = m.sender === "customer";
                const isAgent = m.sender === "agent";
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isCustomer ? "items-start" : "items-end"} space-y-1`}
                  >
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 px-1 font-mono">
                      <span>{isCustomer ? activeTicket.customerName : isAgent ? "ممثل خدمة العملاء (بشري)" : "Mlahfna AI Agent"}</span>
                      <span>•</span>
                      <span>{m.timestamp}</span>
                      {m.slaLatency && (
                        <span className="text-[#EF4444] font-bold">({m.slaLatency})</span>
                      )}
                    </div>
                    <div
                      className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${
                        isCustomer
                          ? "bg-[#1B1E2F] border border-[#242F49] text-slate-100 rounded-tr-none"
                          : isAgent
                          ? "bg-amber-500/20 border border-amber-500/40 text-amber-200 rounded-tl-none font-medium"
                          : "bg-[#EF4444]/15 border border-[#EF4444]/30 text-white rounded-tl-none"
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Manual Operator Reply Box */}
            <form onSubmit={handleSendManualReply} className="flex gap-2 pt-2 border-t border-[#242F49]">
              <input
                type="text"
                value={manualMessage}
                onChange={(e) => setManualMessage(e.target.value)}
                placeholder={
                  isAiPaused
                    ? "اكتب رداً يدوياً للزبون بالدارجة (التدخل البشري مفعّل)..."
                    : "الـ AI مفعل تلقائياً. اكتب هنا إذا أردت الرد بنفسك يدوياً..."
                }
                className="flex-1 rounded-xl bg-[#121418] border border-[#242F49] px-4 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-[#EF4444] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!manualMessage.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-4 py-2.5 text-xs font-bold text-white cursor-pointer disabled:opacity-50 transition-colors shadow-lg shadow-[#EF4444]/20"
              >
                <Send className="h-3.5 w-3.5" />
                <span>إرسال</span>
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT PANEL: Direct 6-Field Editing Form & Direct CRM Push (5 cols on lg) */}
        <div className="lg:col-span-5 space-y-4">
          <form
            onSubmit={handleConfirmAndPushToCrm}
            className="rounded-2xl bg-[#1B1E2F] border border-[#242F49] p-5 shadow-2xl space-y-4"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#242F49] pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444]">
                  <ClipboardCheck className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white">استمارة التعديل الفوري وتأكيد الطلبية فـ CRM</h3>
                  <p className="text-[10px] text-slate-400">تطبيق حقول جمع البيانات الـ 6 الإلزامية</p>
                </div>
              </div>
              <span className="text-[10px] font-mono text-[#EF4444] font-bold">
                {selectedBrand}
              </span>
            </div>

            {/* Catalog Items Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white">منتجات كتالوج {selectedBrand}:</span>
                <span className="text-[10px] font-mono text-slate-400">
                  الجملة من {WHOLESALE_MIN_PIECES} قطع
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {catalog.map((p) => (
                  <button
                    key={p.sku}
                    type="button"
                    onClick={() =>
                      setFormItems((prev) =>
                        prev.some((l) => l.sku === p.sku)
                          ? prev.map((l) => (l.sku === p.sku ? { ...l, qty: l.qty + 1 } : l))
                          : [...prev, { sku: p.sku, qty: 1 }]
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#121418] border border-[#242F49] hover:border-[#EF4444] px-2.5 py-1.5 text-[11px] text-white cursor-pointer transition-colors"
                  >
                    <Plus className="h-3 w-3 text-[#EF4444]" />
                    <span className="truncate max-w-[140px]">{p.name}</span>
                    <span dir="ltr" className="font-mono text-[#EF4444] font-bold">
                      {p.retailPriceMAD} DH
                    </span>
                  </button>
                ))}
              </div>

              {/* Selected Order Lines */}
              {formItems.length > 0 && (
                <div className="rounded-xl bg-[#121418] border border-[#242F49] p-2.5 space-y-1.5">
                  {formItems.map((l) => {
                    const p = catalog.find((c) => c.sku === l.sku);
                    const unitPrice = priceFor(l.sku, l.qty);
                    return (
                      <div key={l.sku} className="flex items-center gap-2 text-xs">
                        <span className="font-mono text-[#EF4444] font-bold w-24 shrink-0 truncate">
                          {l.sku}
                        </span>
                        <span className="flex-1 text-white truncate text-[11px]">{p?.name}</span>
                        <input
                          type="number"
                          min={1}
                          value={l.qty}
                          onChange={(e) => {
                            const qty = Math.max(1, Number(e.target.value) || 1);
                            setFormItems((prev) =>
                              prev.map((x) => (x.sku === l.sku ? { ...x, qty } : x))
                            );
                          }}
                          className="w-14 rounded-lg bg-[#1B1E2F] border border-[#242F49] px-2 py-0.5 font-mono text-center text-white text-xs"
                        />
                        <span dir="ltr" className="w-16 text-right font-mono font-bold text-white text-xs">
                          {unitPrice * l.qty} DH
                        </span>
                        <button
                          type="button"
                          onClick={() => setFormItems((prev) => prev.filter((x) => x.sku !== l.sku))}
                          className="text-slate-400 hover:text-[#EF4444] p-1"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* The 6 Mandatory Fields in Exact Order */}
            <div className="space-y-3 pt-2 border-t border-[#242F49]">
              {/* Field 1: Full Name */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                  <User className="h-3 w-3 text-[#EF4444]" />
                  <span>1. الاسم الكامل (Full Name)</span>
                  <span className="text-[#EF4444]">*</span>
                </label>
                <input
                  className={inputCls}
                  placeholder="الاسم الكامل للعميل"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                />
              </div>

              {/* Field 2: Active Phone Number */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                  <Phone className="h-3 w-3 text-[#EF4444]" />
                  <span>2. رقم الهاتف النشط (Active Phone Number)</span>
                  <span className="text-[#EF4444]">*</span>
                </label>
                <input
                  className={`${inputCls} font-mono`}
                  dir="ltr"
                  placeholder="06XXXXXXXX / 07XXXXXXXX"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  required
                />
              </div>

              {/* Field 3: City */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                  <MapPin className="h-3 w-3 text-[#EF4444]" />
                  <span>3. المدينة (City)</span>
                  <span className="text-[#EF4444]">*</span>
                </label>
                <input
                  className={inputCls}
                  placeholder="الدار البيضاء، مراكش، طنجة..."
                  value={formCity}
                  onChange={(e) => setFormCity(e.target.value)}
                  required
                />
              </div>

              {/* Field 4: Exact Address & Location */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                  <Truck className="h-3 w-3 text-[#EF4444]" />
                  <span>4. العنوان الدقيق ومكان الاستلام</span>
                  <span className="text-[#EF4444]">*</span>
                </label>
                <input
                  className={inputCls}
                  placeholder="الحي، الشارع، رقم الإقامة أو مكان اللقاء"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  required
                />
              </div>

              {/* Field 5: Preferred Delivery Date */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                  <Clock className="h-3 w-3 text-[#EF4444]" />
                  <span>5. نهار التوصيل المفضل (Delivery Date)</span>
                  <span className="text-[#EF4444]">*</span>
                </label>
                <input
                  type="date"
                  className={`${inputCls} font-mono`}
                  value={formDate}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setFormDate(e.target.value)}
                  required
                />
              </div>

              {/* Field 6: Preferred Time Slot */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3 text-[#EF4444]" />
                  <span>6. الوقت المناسب للتوصيل (Time Slot)</span>
                  <span className="text-[#EF4444]">*</span>
                </label>
                <div className="flex gap-2">
                  <select
                    className={inputCls}
                    value={formTimeSlot}
                    onChange={(e) => setFormTimeSlot(e.target.value as DeliveryTimeSlot)}
                  >
                    {TIME_SLOTS.map((s) => (
                      <option key={s} value={s} className="bg-[#121418] text-white">
                        {TIME_SLOT_LABELS[s]}
                      </option>
                    ))}
                  </select>
                  {formTimeSlot === "PRECIS" && (
                    <input
                      type="time"
                      className={`${inputCls} font-mono w-28`}
                      value={formExactTime}
                      onChange={(e) => setFormExactTime(e.target.value)}
                      required
                    />
                  )}
                </div>
              </div>

              {/* Optional Notes */}
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-slate-400">ملاحظات إضافية للتوصيل</label>
                <input
                  className={inputCls}
                  placeholder="كود الباب، الاتصال المسبق، تفضيل ألوان..."
                  value={formNote}
                  onChange={(e) => setFormNote(e.target.value)}
                />
              </div>
            </div>

            {/* Total and Direct CRM Push Action */}
            <div className="pt-3 border-t border-[#242F49] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">المجموع الصافي (COD):</span>
                <span dir="ltr" className="font-mono font-bold text-white text-base">
                  {total} MAD{" "}
                  <span className="text-xs font-normal text-slate-400">
                    ({shippingFee > 0 ? `${shippingFee} DH Ozon` : "توصيل مجاني"})
                  </span>
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] py-3 text-xs font-bold text-white cursor-pointer shadow-lg shadow-[#EF4444]/25 transition-all disabled:opacity-50"
              >
                <ClipboardCheck className="h-4 w-4" />
                <span>
                  {isSubmitting
                    ? "جاري الحفظ فـ CRM وتعيين التتبع لوداد..."
                    : "تأكيد الطلبية وإرسالها فـ CRM لـ وداد بلساوي (A_CONFIRMER)"}
                </span>
              </button>
            </div>

            {/* Error Message */}
            {pushError && (
              <div className="flex items-start gap-2 rounded-xl border border-[#EF4444] bg-[#EF4444]/15 p-3 text-xs text-[#EF4444]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{pushError}</span>
              </div>
            )}

            {/* Success Card with Order Voucher */}
            {pushSuccess && (
              <div className="rounded-xl border border-[#EF4444]/40 bg-[#121418] p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between font-mono">
                  <span className="flex items-center gap-1.5 font-bold text-white">
                    <CheckCircle2 className="h-4 w-4 text-[#EF4444]" />
                    <span className="text-[#EF4444]">{pushSuccess.orderNumber}</span>
                  </span>
                  <span className="text-slate-400">• {pushSuccess.trackingCode}</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
                  {pushSuccess.confirmationText}
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-[#242F49] text-[10px] font-mono">
                  <span className="text-slate-400">الشحن: Ozon Express (48-72h)</span>
                  <span className="text-[#EF4444] font-bold">
                    المسؤول: {pushSuccess.suiviAssignee}
                  </span>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
