"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
  User,
  MapPin,
  Phone,
  Truck,
  Search,
  X,
  Maximize2,
  Radio,
  PanelLeftClose,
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
  shortLabel: string;
  brandIconKey: BrandSocialIconKey;
}> = [
  { id: "WHATSAPP", label: "واتساب (WhatsApp)", shortLabel: "واتساب", brandIconKey: "WHATSAPP" },
  { id: "INSTAGRAM", label: "إنستغرام (Instagram)", shortLabel: "إنستغرام", brandIconKey: "INSTAGRAM" },
  { id: "TIKTOK", label: "تيك توك (TikTok)", shortLabel: "تيك توك", brandIconKey: "TIKTOK" },
  { id: "FACEBOOK", label: "فيسبوك (Facebook)", shortLabel: "فيسبوك", brandIconKey: "FACEBOOK" },
  { id: "MESSENGER", label: "ميسنجر (Messenger)", shortLabel: "ميسنجر", brandIconKey: "MESSENGER" },
  { id: "SNAPCHAT", label: "سناب شات (Snapchat)", shortLabel: "سناب شات", brandIconKey: "SNAPCHAT" },
  { id: "X", label: "X", shortLabel: "X", brandIconKey: "X" },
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

// Realistic live Moroccan COD customer inbox records across all 7 channels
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
    lastActivity: "منذ 2د",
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
        text: "مرحباً بك لالة مريم فـ ملاحفنا ✨ ملحفة تركي المهجر (4.50م × 1.50م) متوفرة فالمخزون بـ 75 DH. باش نأكدوا الطلبية عطينا عفاك: الاسم الكامل، رقم الهاتف، المدينة، العنوان، نهار والتوقيت المفضل للتوصيل 🚚📦.",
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
    lastActivity: "منذ 5د",
    unreadCount: 2,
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
    lastActivity: "منذ 8د",
    unreadCount: 1,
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
    lastActivity: "منذ 15د",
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
  {
    id: "tck-05",
    ticketNumber: "TCK-8495",
    customerName: "خديجة السوسي",
    phone: "0678901234",
    city: "أكادير",
    address: "حي السلام، شارع الحسن الأول رقم 45",
    deliveryDate: tomorrowIso(),
    timeSlot: "MATIN",
    channel: "MESSENGER",
    brand: "MLAHFNA",
    status: "A_CONFIRMER",
    items: [{ sku: "MLH-TRK-3D", qty: 3 }],
    lastActivity: "منذ 18د",
    messages: [
      {
        id: "m-11",
        sender: "customer",
        text: "سلام بغيت 3 ملاحف تركي 3D للألوان الغامقة لأكادير.",
        timestamp: "09:42",
      },
      {
        id: "m-12",
        sender: "ai",
        text: "مرحباً لالة خديجة ✨ تركي 3D متوفرة بـ 70 DH للوحدة (4.50م × 1.50م). سجلنا ليك البيانات ووداد بلعيسوي غاتتواصل معاك للتأكيد 🚚.",
        timestamp: "09:42",
        slaLatency: "0.3s",
      },
    ],
  },
  {
    id: "tck-06",
    ticketNumber: "TCK-8496",
    customerName: "سلمى الإدريسي",
    phone: "0611223344",
    city: "العيون",
    address: "شارع مكة، تجزئة الوفاق رقم 12",
    deliveryDate: tomorrowIso(),
    timeSlot: "SOIR",
    channel: "SNAPCHAT",
    brand: "MLAHFNA",
    status: "ACTIVE_AI",
    items: [{ sku: "MLH-SQL-450", qty: 2 }],
    lastActivity: "منذ 22د",
    messages: [
      {
        id: "m-13",
        sender: "customer",
        text: "عجبوني الملاحف فسناب، واش كتوصلو للعيون؟",
        timestamp: "09:35",
      },
      {
        id: "m-14",
        sender: "ai",
        text: "أهلاً بأهل العيون ✨ نعم كنوصلو للعيون وجميع المدن بـ 50 DH عبر Ozon Express خلال 48-72 ساعة 📦.",
        timestamp: "09:35",
        slaLatency: "0.4s",
      },
    ],
  },
  {
    id: "tck-07",
    ticketNumber: "TCK-8497",
    customerName: "عمر المنصوري",
    phone: "0644556677",
    city: "الرباط",
    address: "أكدال، شارع فرنسا رقم 18",
    deliveryDate: tomorrowIso(),
    timeSlot: "APRES_MIDI",
    channel: "X",
    brand: "MUQAM",
    status: "ACTIVE_AI",
    items: [{ sku: "MQM-JLB-MOD", qty: 1 }],
    lastActivity: "منذ 30د",
    messages: [
      {
        id: "m-15",
        sender: "customer",
        text: "تواصلت معاكم هنا على X بخصوص الجلابة العصرية ديال مقام.",
        timestamp: "09:20",
      },
      {
        id: "m-16",
        sender: "ai",
        text: "مرحباً سي عمر ✨ جلابة مقام العصرية متوفرة بـ 550 DH شاملة التوصيل للرباط حتى لباب الدار 🚚.",
        timestamp: "09:20",
        slaLatency: "0.3s",
      },
    ],
  },
];

const inputCls =
  "w-full rounded-xl bg-[#121418] border border-[#242F49] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#EF4444] focus:outline-none transition-colors";

export function OmnichannelLiveControlCenter({
  initialChannel = "WHATSAPP",
  defaultDrawerOpen = false,
}: {
  initialChannel?: SocialChannel;
  defaultDrawerOpen?: boolean;
}) {
  const [drawerOpen, setDrawerOpen] = useState<boolean>(defaultDrawerOpen);
  const [selectedBrand, setSelectedBrand] = useState<BrandKey>("MLAHFNA");
  const [filterByBrand, setFilterByBrand] = useState<boolean>(false);
  const [selectedChannel, setSelectedChannel] = useState<SocialChannel>(initialChannel);
  const [searchQuery, setSearchQuery] = useState("");
  const [tickets, setTickets] = useState<OmnichannelTicket[]>(INITIAL_TICKETS);
  const [selectedTicketId, setSelectedTicketId] = useState<string>("tck-01");
  const [isAiPaused, setIsAiPaused] = useState(false);
  const [manualMessage, setManualMessage] = useState("");

  // Sync URL channel change & open drawer when navigated via sidebar
  const [prevInitialChannel, setPrevInitialChannel] = useState(initialChannel);
  if (prevInitialChannel !== initialChannel) {
    setPrevInitialChannel(initialChannel);
    setSelectedChannel(initialChannel);
    const matching = tickets.find((t) => t.channel === initialChannel);
    if (matching) {
      setSelectedTicketId(matching.id);
    }
  }

  // Close drawer on Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  // Filtered tickets by channel, optional brand filter, and search query
  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tickets.filter((t) => {
      if (t.channel !== selectedChannel) return false;
      if (filterByBrand && t.brand !== selectedBrand) return false;
      if (q) {
        return (
          t.customerName.toLowerCase().includes(q) ||
          t.phone.toLowerCase().includes(q) ||
          t.city.toLowerCase().includes(q) ||
          t.ticketNumber.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [tickets, selectedChannel, filterByBrand, selectedBrand, searchQuery]);

  const activeTicket = useMemo(
    () =>
      filteredTickets.find((t) => t.id === selectedTicketId) ??
      filteredTickets[0] ??
      tickets.find((t) => t.id === selectedTicketId) ??
      tickets[0],
    [filteredTickets, tickets, selectedTicketId]
  );

  // Form state for Column C (Docked 6-Field Instant Editor)
  const [formName, setFormName] = useState(activeTicket?.customerName ?? "");
  const [formPhone, setFormPhone] = useState(activeTicket?.phone ?? "");
  const [formCity, setFormCity] = useState(activeTicket?.city ?? "");
  const [formAddress, setFormAddress] = useState(activeTicket?.address ?? "");
  const [formDate, setFormDate] = useState(activeTicket?.deliveryDate ?? tomorrowIso());
  const [formTimeSlot, setFormTimeSlot] = useState<DeliveryTimeSlot>(activeTicket?.timeSlot ?? "MATIN");
  const [formExactTime, setFormExactTime] = useState(activeTicket?.exactTime ?? "");
  const [formNote, setFormNote] = useState(activeTicket?.note ?? "");
  const [formItems, setFormItems] = useState(activeTicket?.items ?? []);

  // Synchronize form when active ticket changes
  const [syncedTicketId, setSyncedTicketId] = useState(activeTicket?.id);
  if (syncedTicketId !== activeTicket?.id && activeTicket) {
    setSyncedTicketId(activeTicket.id);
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

  const openChannelDrawer = (channelId: SocialChannel) => {
    setSelectedChannel(channelId);
    const matching = tickets.find((t) => t.channel === channelId);
    if (matching) {
      setSelectedTicketId(matching.id);
    }
    setDrawerOpen(true);
  };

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
    <div className="space-y-6 text-white">
      {/* ===================================================================== */}
      {/* OVERVIEW COMMAND BAR: Launch 80% Slide-Over Drawer for Any 7 Channels */}
      {/* ===================================================================== */}
      <div className="rounded-2xl bg-[#1B1E2F] border border-[#242F49] p-5 shadow-2xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#242F49] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#22C55E]/15 border border-[#22C55E]/40 text-[#22C55E] shadow-[0_0_15px_rgba(34,197,94,0.25)]">
              <Radio className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <span>مركز القيادة السريع للقنوات السبع (Beast-Mode Command Hub)</span>
                <span className="text-[10px] font-mono bg-[#22C55E]/15 border border-[#22C55E]/40 text-[#22C55E] px-2 py-0.5 rounded-full">
                  Ozon Express Ready
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                اضغط على أي قناة لفتح نافذة التحكم المنبثقة بـ 80% من الشاشة (3 أعمدة متكاملة + تدخل بشري فوري)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-4 py-2.5 text-xs font-bold text-white cursor-pointer shadow-lg shadow-[#EF4444]/30 transition-all"
          >
            <Maximize2 className="h-4 w-4" />
            <span>فتح لوحة التحكم المنبثقة (80% Drawer)</span>
          </button>
        </div>

        {/* Persistent Brand Selector Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3">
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
                      ? "bg-[#EF4444] text-white shadow-lg shadow-[#EF4444]/25"
                      : "bg-[#121418] border border-[#242F49] text-slate-400 hover:text-white hover:border-[#EF4444]/50"
                  }`}
                >
                  <span>{brandKey}</span>
                  <span className="text-[10px] opacity-80 font-normal tabular-nums">
                    ({profile?.defaultRollsAvailable ?? 0})
                  </span>
                </button>
              );
            })}
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            المشرفة: <strong className="text-white">وداد بلعيسوي (Suivi CRM)</strong>
          </span>
        </div>

        {/* 7 Omnichannel Feed Cards (Click triggers 80% Slide-Over Drawer) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {CHANNELS_ORDER.map((ch, idx) => {
            const count = tickets.filter((t) => t.channel === ch.id).length;
            const isSelected = selectedChannel === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => openChannelDrawer(ch.id)}
                className={`group rounded-2xl p-3.5 border text-right transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  isSelected
                    ? "bg-[#121418] border-[#EF4444] shadow-lg shadow-[#EF4444]/15"
                    : "bg-[#121418] border-[#242F49] hover:border-[#EF4444]/60 hover:bg-[#1B1E2F]/60"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <BrandSocialIcon name={ch.brandIconKey} className="h-5 w-5 shrink-0 shadow-sm" />
                  <span className="text-[10px] font-mono text-slate-500 tabular-nums">
                    0{idx + 1}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-bold text-white group-hover:text-[#EF4444] transition-colors truncate">
                    {ch.shortLabel}
                  </p>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#22C55E]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
                      Live
                    </span>
                    <span className="text-[10px] font-mono font-bold text-white bg-[#1B1E2F] border border-[#242F49] px-1.5 py-0.5 rounded-md tabular-nums">
                      {count} تذاكر
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* THE 80% SLIDE-OVER COMMAND DRAWER (3-COLUMN IMMERSIVE WORKSPACE)      */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
            {/* Glassmorphic Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-black/65 backdrop-blur-md"
            />

            {/* 80% Slide-Over Drawer Panel */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="relative z-10 w-full lg:w-[80vw] max-w-[1600px] h-full bg-[#121418] border-e border-[#242F49] shadow-2xl flex flex-col overflow-hidden"
            >
              {/* DRAWER TOP BAR */}
              <div className="shrink-0 bg-[#1B1E2F] border-b border-[#242F49] px-5 py-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(false)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#121418] border border-[#242F49] hover:border-[#EF4444] px-3 py-1.5 text-xs font-bold text-slate-300 hover:text-white cursor-pointer transition-colors"
                      title="إغلاق النافذة (ESC)"
                    >
                      <PanelLeftClose className="h-4 w-4 text-[#EF4444]" />
                      <span>إغلاق (ESC)</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <BrandSocialIcon name={selectedChannel} className="h-5 w-5 shrink-0" />
                      <h2 className="text-sm font-bold text-white">
                        مركز القيادة الموحد — {CHANNELS_ORDER.find((c) => c.id === selectedChannel)?.label}
                      </h2>
                    </div>

                    <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#22C55E]/15 border border-[#22C55E]/40 px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#22C55E] shadow-[0_0_10px_rgba(34,197,94,0.2)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E] animate-ping" />
                      Ozon-Ready Sync Active
                    </span>
                  </div>

                  {/* Persistent Holding Brand Pills */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {HOLDING_BRANDS.map((brandKey) => {
                      const isSelected = selectedBrand === brandKey;
                      return (
                        <button
                          key={brandKey}
                          type="button"
                          onClick={() => setSelectedBrand(brandKey)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer ${
                            isSelected
                              ? "bg-[#EF4444] text-white shadow-md shadow-[#EF4444]/30"
                              : "bg-[#121418] border border-[#242F49] text-slate-400 hover:text-white"
                          }`}
                        >
                          {brandKey}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(false)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#121418] cursor-pointer"
                      aria-label="Close"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* 7-Channel Switcher Strip inside Drawer */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {CHANNELS_ORDER.map((ch) => {
                    const isSelected = selectedChannel === ch.id;
                    const count = tickets.filter((t) => t.channel === ch.id).length;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => openChannelDrawer(ch.id)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#EF4444] border-[#EF4444] text-white shadow-md shadow-[#EF4444]/20"
                            : "bg-[#121418] border-[#242F49] text-slate-300 hover:border-[#EF4444]/50"
                        }`}
                      >
                        <BrandSocialIcon name={ch.brandIconKey} className="h-3.5 w-3.5 shrink-0" />
                        <span>{ch.shortLabel}</span>
                        <span className="font-mono text-[10px] opacity-80 tabular-nums">({count})</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* IMMERSIVE 3-COLUMN SPLIT WORKSPACE */}
              <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
                {/* ========================================================= */}
                {/* COLUMN A: Live Ticket Stream (3 cols on lg)               */}
                {/* ========================================================= */}
                <div className="lg:col-span-3 border-e border-[#242F49] bg-[#121418] flex flex-col min-h-0">
                  <div className="p-3.5 border-b border-[#242F49] space-y-2.5">
                    <div className="relative">
                      <Search className="h-3.5 w-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="بحث بالاسم، الهاتف، المدينة..."
                        className="w-full rounded-xl bg-[#1B1E2F] border border-[#242F49] ps-8 pe-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#EF4444] focus:outline-none"
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <label className="inline-flex items-center gap-1.5 text-slate-400 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={filterByBrand}
                          onChange={(e) => setFilterByBrand(e.target.checked)}
                          className="accent-[#EF4444] rounded"
                        />
                        <span>تصفية بـ {selectedBrand} فقط</span>
                      </label>
                      <span className="font-mono text-slate-400 tabular-nums">
                        {filteredTickets.length} محادثات
                      </span>
                    </div>
                  </div>

                  {/* Ticket List */}
                  <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
                    {filteredTickets.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500">
                        لا توجد محادثات مطابقة في هذه القناة.
                      </div>
                    ) : (
                      filteredTickets.map((t) => {
                        const isSelected = t.id === activeTicket?.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setSelectedTicketId(t.id)}
                            className={`w-full rounded-xl p-3 border text-right transition-all cursor-pointer space-y-1.5 ${
                              isSelected
                                ? "bg-[#1B1E2F] border-[#EF4444] shadow-lg shadow-[#EF4444]/10"
                                : "bg-[#1B1E2F]/50 border-[#242F49] hover:border-slate-600"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-white truncate">{t.customerName}</span>
                              <span className="text-[10px] font-mono text-slate-400 tabular-nums shrink-0">
                                {t.lastActivity}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[10px] font-mono">
                              <span dir="ltr" className="text-slate-300 tabular-nums">
                                {t.phone}
                              </span>
                              <span className="text-[#EF4444] font-bold">{t.brand}</span>
                            </div>
                            <div className="flex items-center justify-between pt-1">
                              <span className="text-[10px] text-slate-400 truncate">
                                {t.city} • {t.ticketNumber}
                              </span>
                              <span
                                className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full ${
                                  t.status === "CONFIRMED_CRM"
                                    ? "bg-[#22C55E]/20 text-[#22C55E]"
                                    : t.status === "HUMAN_OVERRIDE"
                                    ? "bg-amber-500/20 text-amber-400"
                                    : "bg-[#EF4444]/20 text-[#EF4444]"
                                }`}
                              >
                                {t.status}
                              </span>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* ========================================================= */}
                {/* COLUMN B: Live Conversational Stream (5 cols on lg)       */}
                {/* ========================================================= */}
                <div className="lg:col-span-5 border-e border-[#242F49] bg-[#121418] flex flex-col min-h-0">
                  {/* Conversation Header + AI-to-Human Override Toggle */}
                  <div className="p-3.5 bg-[#1B1E2F]/70 border-b border-[#242F49] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-xl border ${
                          isAiPaused
                            ? "bg-[#EF4444]/20 border-[#EF4444] text-[#EF4444] shadow-[0_0_12px_rgba(239,68,68,0.4)]"
                            : "bg-[#22C55E]/20 border-[#22C55E] text-[#22C55E] shadow-[0_0_12px_rgba(34,197,94,0.4)]"
                        }`}
                      >
                        <Bot className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">{activeTicket?.customerName}</p>
                        <p className="text-[10px] font-mono text-slate-400 tabular-nums">
                          {activeTicket?.ticketNumber} • {isAiPaused ? "HUMAN OVERRIDE" : "AI AUTOPILOT (<1s)"}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsAiPaused((p) => !p)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                        isAiPaused
                          ? "bg-[#22C55E] text-black shadow-[0_0_12px_rgba(34,197,94,0.45)]"
                          : "bg-[#121418] border border-[#EF4444] text-[#EF4444] hover:bg-[#EF4444] hover:text-white shadow-[0_0_12px_rgba(239,68,68,0.25)]"
                      }`}
                    >
                      {isAiPaused ? (
                        <>
                          <Play className="h-3.5 w-3.5" />
                          <span>تشغيل الـ AI التلقائي</span>
                        </>
                      ) : (
                        <>
                          <Pause className="h-3.5 w-3.5" />
                          <span>إيقاف الـ AI للتدخل البشري</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* AI Override Status Alert */}
                  {isAiPaused && (
                    <div className="mx-3.5 mt-3 flex items-center gap-2 rounded-xl border border-[#EF4444] bg-[#EF4444]/15 px-3 py-2 text-[11px] text-white">
                      <AlertCircle className="h-4 w-4 shrink-0 text-[#EF4444]" />
                      <span>تم إيقاف الـ AI مؤقتاً — يمكنك الرد والتدخل يدوياً مع الزبون الآن.</span>
                    </div>
                  )}

                  {/* Chat History */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {activeTicket?.messages.map((m) => {
                      const isCustomer = m.sender === "customer";
                      const isAgent = m.sender === "agent";
                      return (
                        <div
                          key={m.id}
                          className={`flex flex-col ${isCustomer ? "items-start" : "items-end"} space-y-1`}
                        >
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 px-1 font-mono tabular-nums">
                            <span>
                              {isCustomer
                                ? activeTicket.customerName
                                : isAgent
                                ? "المشرف (تدخل بشري)"
                                : "Mlahfna AI"}
                            </span>
                            <span>•</span>
                            <span>{m.timestamp}</span>
                            {m.slaLatency && (
                              <span className="text-[#22C55E] font-bold">({m.slaLatency})</span>
                            )}
                          </div>
                          <div
                            className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${
                              isCustomer
                                ? "bg-[#1B1E2F] border border-[#242F49] text-slate-100 rounded-tr-none"
                                : isAgent
                                ? "bg-[#EF4444]/20 border border-[#EF4444]/40 text-white rounded-tl-none"
                                : "bg-[#1B1E2F] border border-[#22C55E]/30 text-white rounded-tl-none"
                            }`}
                          >
                            {m.text}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Manual Reply Bar */}
                  <form
                    onSubmit={handleSendManualReply}
                    className="p-3.5 bg-[#1B1E2F]/70 border-t border-[#242F49] flex gap-2"
                  >
                    <input
                      type="text"
                      value={manualMessage}
                      onChange={(e) => setManualMessage(e.target.value)}
                      placeholder="اكتب رداً بالدارجة لإرساله للزبون..."
                      className="flex-1 rounded-xl bg-[#121418] border border-[#242F49] px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#EF4444] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!manualMessage.trim()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-4 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>إرسال</span>
                    </button>
                  </form>
                </div>

                {/* ========================================================= */}
                {/* COLUMN C: Docked 6-Field Instant CRM Editor (4 cols on lg)*/}
                {/* ========================================================= */}
                <div className="lg:col-span-4 bg-[#1B1E2F]/50 flex flex-col min-h-0 overflow-y-auto p-4 space-y-4">
                  <form onSubmit={handleConfirmAndPushToCrm} className="space-y-4">
                    <div className="flex items-center justify-between border-b border-[#242F49] pb-3">
                      <div className="flex items-center gap-2">
                        <ClipboardCheck className="h-4 w-4 text-[#EF4444]" />
                        <h3 className="text-xs font-bold text-white">تعديل وتأكيد الطلبية (6 حقول)</h3>
                      </div>
                      <span className="text-[10px] font-mono text-[#EF4444] font-bold">
                        {selectedBrand}
                      </span>
                    </div>

                    {/* Product Picker */}
                    <div className="space-y-2">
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
                            className="inline-flex items-center gap-1 rounded-lg bg-[#121418] border border-[#242F49] hover:border-[#EF4444] px-2 py-1 text-[10px] text-white cursor-pointer"
                          >
                            <Plus className="h-3 w-3 text-[#EF4444]" />
                            <span className="truncate max-w-[110px]">{p.name}</span>
                            <span dir="ltr" className="font-mono text-[#22C55E] font-bold tabular-nums">
                              {p.retailPriceMAD} MAD
                            </span>
                          </button>
                        ))}
                      </div>

                      {formItems.length > 0 && (
                        <div className="rounded-xl bg-[#121418] border border-[#242F49] p-2 space-y-1.5">
                          {formItems.map((l) => {
                            const p = catalog.find((c) => c.sku === l.sku);
                            const unitPrice = priceFor(l.sku, l.qty);
                            return (
                              <div key={l.sku} className="flex items-center gap-2 text-[11px]">
                                <span className="font-mono text-[#EF4444] font-bold truncate flex-1">
                                  {p?.name ?? l.sku}
                                </span>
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
                                  className="w-12 rounded-lg bg-[#1B1E2F] border border-[#242F49] px-1.5 py-0.5 font-mono text-center text-white tabular-nums"
                                />
                                <span dir="ltr" className="font-mono font-bold text-white tabular-nums w-16 text-right">
                                  {unitPrice * l.qty} MAD
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setFormItems((prev) => prev.filter((x) => x.sku !== l.sku))}
                                  className="text-slate-400 hover:text-[#EF4444]"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* 6 Mandatory Fields */}
                    <div className="space-y-2.5 pt-2 border-t border-[#242F49]">
                      <div>
                        <label className="text-[10px] font-bold text-slate-300 flex items-center gap-1 mb-1">
                          <User className="h-3 w-3 text-[#EF4444]" />
                          <span>1. الاسم الكامل (Full Name)</span>
                        </label>
                        <input className={inputCls} value={formName} onChange={(e) => setFormName(e.target.value)} required />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-300 flex items-center gap-1 mb-1">
                          <Phone className="h-3 w-3 text-[#EF4444]" />
                          <span>2. رقم الهاتف النشط (Active Phone)</span>
                        </label>
                        <input
                          className={`${inputCls} font-mono tabular-nums`}
                          dir="ltr"
                          value={formPhone}
                          onChange={(e) => setFormPhone(e.target.value)}
                          required
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-300 flex items-center gap-1 mb-1">
                          <MapPin className="h-3 w-3 text-[#EF4444]" />
                          <span>3. المدينة (City)</span>
                        </label>
                        <input className={inputCls} value={formCity} onChange={(e) => setFormCity(e.target.value)} required />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-300 flex items-center gap-1 mb-1">
                          <Truck className="h-3 w-3 text-[#EF4444]" />
                          <span>4. العنوان الدقيق وتحديد المكان</span>
                        </label>
                        <input className={inputCls} value={formAddress} onChange={(e) => setFormAddress(e.target.value)} required />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-slate-300 flex items-center gap-1 mb-1">
                            <Clock className="h-3 w-3 text-[#EF4444]" />
                            <span>5. تاريخ التوصيل</span>
                          </label>
                          <input
                            type="date"
                            className={`${inputCls} font-mono tabular-nums`}
                            value={formDate}
                            min={new Date().toISOString().slice(0, 10)}
                            onChange={(e) => setFormDate(e.target.value)}
                            required
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-300 flex items-center gap-1 mb-1">
                            <Sparkles className="h-3 w-3 text-[#EF4444]" />
                            <span>6. وقت التوصيل</span>
                          </label>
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
                        </div>
                      </div>

                      {formTimeSlot === "PRECIS" && (
                        <input
                          type="time"
                          className={`${inputCls} font-mono tabular-nums`}
                          value={formExactTime}
                          onChange={(e) => setFormExactTime(e.target.value)}
                          required
                        />
                      )}

                      <input
                        className={inputCls}
                        placeholder="ملاحظة التوصيل (اختياري)"
                        value={formNote}
                        onChange={(e) => setFormNote(e.target.value)}
                      />
                    </div>

                    {/* Total & 1-Click CRM Push */}
                    <div className="pt-3 border-t border-[#242F49] space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">المجموع COD:</span>
                        <span dir="ltr" className="font-mono font-bold text-white text-sm tabular-nums">
                          {total} MAD{" "}
                          <span className="text-[10px] font-normal text-[#22C55E]">
                            ({shippingFee > 0 ? `+${shippingFee} MAD Ozon` : "توصيل مجاني"})
                          </span>
                        </span>
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] py-3 text-xs font-bold text-white cursor-pointer shadow-lg shadow-[#EF4444]/30 transition-all disabled:opacity-50"
                      >
                        <ClipboardCheck className="h-4 w-4" />
                        <span>
                          {isSubmitting
                            ? "جاري الإرسال فـ CRM..."
                            : "تأكيد الطلبية فـ CRM (وداد بلعيسوي)"}
                        </span>
                      </button>
                    </div>

                    {pushError && (
                      <div className="flex items-start gap-2 rounded-xl border border-[#EF4444] bg-[#EF4444]/15 p-2.5 text-[11px] text-[#EF4444]">
                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>{pushError}</span>
                      </div>
                    )}

                    {pushSuccess && (
                      <div className="rounded-xl border border-[#22C55E]/40 bg-[#121418] p-3 space-y-1.5 text-[11px]">
                        <div className="flex items-center justify-between font-mono tabular-nums">
                          <span className="flex items-center gap-1 font-bold text-[#22C55E]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{pushSuccess.orderNumber}</span>
                          </span>
                          <span className="text-slate-400">{pushSuccess.trackingCode}</span>
                        </div>
                        <p className="text-slate-300 leading-relaxed">{pushSuccess.confirmationText}</p>
                      </div>
                    )}
                  </form>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
