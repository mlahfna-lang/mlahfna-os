"use client";

import React, { useState, useMemo, useEffect } from "react";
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
  MessageSquare,
  Zap,
  ArrowUpRight,
} from "lucide-react";
import {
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
import {
  StaggeredContainer,
  StaggeredItem,
} from "@/components/ui/StaggeredAnimationEngine";
import { BRANDS_UPDATED_EVENT } from "@/lib/brands/holding-brands-store";
import {
  getBrandLandingBundleByBrandKey,
  type BrandLandingBundle,
} from "@/lib/brands/brand-landing-store";

export interface ChannelMessage {
  id: string;
  sender: "customer" | "ai" | "agent";
  text: string;
  timestamp: string;
  slaLatency?: string;
}

export interface ChannelTicket {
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
  sourceContext: string;
  status: "ACTIVE_AI" | "A_CONFIRMER" | "CONFIRMED_CRM" | "HUMAN_OVERRIDE";
  items: Array<{ sku: string; qty: number }>;
  messages: ChannelMessage[];
  lastActivity: string;
}

interface ChannelWorkspaceMeta {
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  apiBadge: string;
  brandIconKey: BrandSocialIconKey;
  kpis: Array<{ labelAr: string; value: string; sub: string }>;
}

const CHANNEL_WORKSPACE_CONFIG: Record<SocialChannel, ChannelWorkspaceMeta> = {
  WHATSAPP: {
    titleAr: "واتساب للأعمال (WhatsApp Business API Inbox)",
    titleEn: "WhatsApp Business Cloud API v21.0",
    subtitleAr: "صندوق الوارد المباشر لرسائل واتساب، تأكيد الطلبيات، وإرسال فواتير PDF الفورية.",
    apiBadge: "Meta Cloud API • Connected",
    brandIconKey: "WHATSAPP",
    kpis: [
      { labelAr: "المحادثات النشطة", value: "42", sub: "SLA < 0.4s" },
      { labelAr: "طلبيات قيد التأكيد", value: "18", sub: "A_CONFIRMER" },
      { labelAr: "نسبة الإغلاق الآلي", value: "94.2%", sub: "AI Darija" },
      { labelAr: "جاهزية Ozon Express", value: "100%", sub: "50 MAD / 48-72h" },
    ],
  },
  INSTAGRAM: {
    titleAr: "إنستغرام دايركت (Instagram Direct & DMs Stream)",
    titleEn: "Instagram Graph API • DMs & Story Replies",
    subtitleAr: "التقاط ردود القصص (Story Replies) وتحويل التعليقات تلقائياً إلى رسائل خاصة <1s.",
    apiBadge: "IG Comment-to-DM • Active",
    brandIconKey: "INSTAGRAM",
    kpis: [
      { labelAr: "رسائل الخاص (DMs)", value: "31", sub: "Story & Reels" },
      { labelAr: "تحويل التعليقات الآلي", value: "128", sub: "< 0.8s Trigger" },
      { labelAr: "تفاعل الملاحف ومقام", value: "89.5%", sub: "High Intent" },
      { labelAr: "محوّل إلى CRM", value: "24", sub: "Suivi وداد بلعيسوي" },
    ],
  },
  TIKTOK: {
    titleAr: "تيك توك شوب والرسائل (TikTok Shop & Messages)",
    titleEn: "TikTok Business Messaging & Shop Sync",
    subtitleAr: "إدارة استفسارات فيديوهات تيك توك، تعليقات البث المباشر، وطلبات الباكات.",
    apiBadge: "TikTok Webhook • Live",
    brandIconKey: "TIKTOK",
    kpis: [
      { labelAr: "طلبات الفيديوهات", value: "27", sub: "Viral Traffic" },
      { labelAr: "رسائل TikTok Shop", value: "19", sub: "Auto-Darija" },
      { labelAr: "باكات الجاكار (5-Pack)", value: "14", sub: "199 MAD" },
      { labelAr: "متوسط زمن الرد", value: "0.5s", sub: "Real-Time" },
    ],
  },
  FACEBOOK: {
    titleAr: "فيسبوك بيج والمنشورات (Facebook Page Inbox & Comments)",
    titleEn: "Facebook Pages API • Ads & Post Comments",
    subtitleAr: "متابعة تعليقات الإعلانات الممولة والصفحات الرسمية وتحويلها فوراً إلى مبيعات COD.",
    apiBadge: "FB Pages Graph • Synced",
    brandIconKey: "FACEBOOK",
    kpis: [
      { labelAr: "تعليقات الإعلانات", value: "64", sub: "Sponsored Ads" },
      { labelAr: "تذاكر قيد المعالجة", value: "15", sub: "AI + Human" },
      { labelAr: "استفسارات دُو (DÔU LED)", value: "9", sub: "220V-240V" },
      { labelAr: "دقة البيانات الـ 6", value: "96.8%", sub: "Verified Phone" },
    ],
  },
  MESSENGER: {
    titleAr: "ميسنجر شات (Messenger Chat Stream)",
    titleEn: "Meta Messenger Platform • Real-Time Chat",
    subtitleAr: "تدفق محادثات ميسنجر المباشرة مع عزل تام بين كتالوجات ملاحفنا ومقام.",
    apiBadge: "Messenger Bot • Online",
    brandIconKey: "MESSENGER",
    kpis: [
      { labelAr: "محادثات ميسنجر", value: "23", sub: "Active Threads" },
      { labelAr: "ردود سريعة بالدارجة", value: "100%", sub: "Auto-Routing" },
      { labelAr: "طلبيات مؤكدة اليوم", value: "11", sub: "Ozon Ready" },
      { labelAr: "تدخل بشري", value: "2", sub: "Escalated" },
    ],
  },
  SNAPCHAT: {
    titleAr: "سناب شات للأعمال (Snapchat Business Messaging)",
    titleEn: "Snapchat Ads & Business Inbox",
    subtitleAr: "استقبال عملاء حملات سناب شات (Swipe-Up) وتأكيد عناوين التوصيل لجميع المدن.",
    apiBadge: "Snap Webhook • Active",
    brandIconKey: "SNAPCHAT",
    kpis: [
      { labelAr: "عملاء Swipe-Up", value: "17", sub: "Story Ads" },
      { labelAr: "مدن الأقاليم الجنوبية", value: "9", sub: "العيون / الداخلة" },
      { labelAr: "زمن الاستجابة", value: "0.4s", sub: "Darija AI" },
      { labelAr: "تعيين التتبع", value: "100%", sub: "وداد بلعيسوي" },
    ],
  },
  X: {
    titleAr: "منصة X (X Mentions & Direct Messages)",
    titleEn: "X API v2 • Mentions & Direct Messages",
    subtitleAr: "رصد الإشارات والرسائل المباشرة على منصة X والرد الفوري بأسلوب احترافي.",
    apiBadge: "X Account Activity • Ready",
    brandIconKey: "X",
    kpis: [
      { labelAr: "الرسائل المباشرة (DMs)", value: "8", sub: "VIP Inquiries" },
      { labelAr: "الإشارات (@Mentions)", value: "12", sub: "Brand Monitor" },
      { labelAr: "طلبيات مقام (550 MAD)", value: "5", sub: "Free Delivery" },
      { labelAr: "حالة التزامن", value: "Active", sub: "Zero Latency" },
    ],
  },
};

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

function buildTicketsForChannel(channel: SocialChannel): ChannelTicket[] {
  const dateStr = tomorrowIso();
  const baseByChannel: Record<SocialChannel, ChannelTicket[]> = {
    WHATSAPP: [
      {
        id: "wa-1",
        ticketNumber: "WA-9041",
        customerName: "لالة مريم الفاسي",
        phone: "0661234567",
        city: "الدار البيضاء",
        address: "حي المعاريف، زنقة نور الدين بن طه، إقامة الزهراء رقم 14",
        deliveryDate: dateStr,
        timeSlot: "MATIN",
        channel: "WHATSAPP",
        brand: "MLAHFNA",
        sourceContext: "WhatsApp Cloud API (+212 661...)",
        status: "A_CONFIRMER",
        items: [{ sku: "MLH-MHJ-450", qty: 2 }],
        lastActivity: "منذ 1د",
        messages: [
          {
            id: "m1",
            sender: "customer",
            text: "السلام عليكم، عجباتني ملحفة تركي المهجر بغيت جوج بياسات بالكريستال.",
            timestamp: "10:14",
          },
          {
            id: "m2",
            sender: "ai",
            text: "مرحباً بك لالة مريم فـ ملاحفنا ✨ ملحفة تركي المهجر (4.50م × 1.50م) متوفرة فالمخزون بـ 75 MAD. التوصيل بـ 50 MAD عبر Ozon Express.",
            timestamp: "10:14",
            slaLatency: "0.4s",
          },
          {
            id: "m3",
            sender: "customer",
            text: "مريم الفاسي، كازا المعاريف إقامة الزهراء رقم 14، جيبيوها غدا الصباح.",
            timestamp: "10:15",
          },
        ],
      },
      {
        id: "wa-2",
        ticketNumber: "WA-9042",
        customerName: "سي رشيد بنموسى",
        phone: "0670112233",
        city: "الرباط",
        address: "حي الرياض، شارع النخيل فيلا 28",
        deliveryDate: dateStr,
        timeSlot: "APRES_MIDI",
        channel: "WHATSAPP",
        brand: "MUQAM",
        sourceContext: "WhatsApp Cloud API (+212 670...)",
        status: "ACTIVE_AI",
        items: [{ sku: "MQM-SLH-GLF", qty: 1 }],
        lastActivity: "منذ 4د",
        messages: [
          {
            id: "m4",
            sender: "customer",
            text: "السلام، بغيت نطلب السلهم الخليجي بدون قب، واش التوصيل فابور للرباط؟",
            timestamp: "10:10",
          },
          {
            id: "m5",
            sender: "ai",
            text: "وعليكم السلام سي رشيد ✨ نعم فـ مقام (MUQAM) السلهم الخليجي الفاخر بـ 550 MAD شاملة التوصيل المجاني حتى لباب الدار 🚚.",
            timestamp: "10:10",
            slaLatency: "0.3s",
          },
        ],
      },
    ],
    INSTAGRAM: [
      {
        id: "ig-1",
        ticketNumber: "IG-3120",
        customerName: "سارة التوزاني",
        phone: "0655889900",
        city: "مراكش",
        address: "جيليز، شارع محمد الخامس إقامة النور رقم 9",
        deliveryDate: dateStr,
        timeSlot: "SOIR",
        channel: "INSTAGRAM",
        brand: "MLAHFNA",
        sourceContext: "Instagram Story Reply (@mlahfna.official)",
        status: "A_CONFIRMER",
        items: [{ sku: "MLH-SQL-450", qty: 3 }],
        lastActivity: "منذ 2د",
        messages: [
          {
            id: "ig-m1",
            sender: "customer",
            text: "عجبوني ملاحف تركي صقلي فالستوري، بشحال 3 بياسات لمراكش؟",
            timestamp: "10:12",
          },
          {
            id: "ig-m2",
            sender: "ai",
            text: "مرحباً لالة سارة ✨ تركي صقلي (4.50م × 1.50م) بـ 75 MAD للوحدة، يعني 225 MAD + 50 MAD توصيل Ozon Express 📦.",
            timestamp: "10:12",
            slaLatency: "0.4s",
          },
        ],
      },
      {
        id: "ig-2",
        ticketNumber: "IG-3121",
        customerName: "عادل الحنصالي",
        phone: "0612345678",
        city: "طنجة",
        address: "وسط المدينة، شارع باستور عمارة 5",
        deliveryDate: dateStr,
        timeSlot: "MATIN",
        channel: "INSTAGRAM",
        brand: "MUQAM",
        sourceContext: "Instagram DM (@muqam.ma)",
        status: "ACTIVE_AI",
        items: [{ sku: "MQM-JLB-MOD", qty: 1 }],
        lastActivity: "منذ 7د",
        messages: [
          {
            id: "ig-m3",
            sender: "customer",
            text: "واش الجلابة العصرية ديال مقام متوفرة فاللون الكحل؟",
            timestamp: "10:05",
          },
          {
            id: "ig-m4",
            sender: "ai",
            text: "أهلاً سي عادل ✨ نعم متوفرة بـ 550 MAD شاملة التوصيل المجاني لطنجة 🚚.",
            timestamp: "10:05",
            slaLatency: "0.3s",
          },
        ],
      },
    ],
    TIKTOK: [
      {
        id: "tk-1",
        ticketNumber: "TK-7701",
        customerName: "فاطمة الزهراء العلوي",
        phone: "0701122334",
        city: "طنجة",
        address: "مالاباطا، مجمع ديار البحر شقة 22",
        deliveryDate: dateStr,
        timeSlot: "SOIR",
        channel: "TIKTOK",
        brand: "MLAHFNA",
        sourceContext: "TikTok Shop Video Comment -> DM",
        status: "A_CONFIRMER",
        items: [{ sku: "MLH-SWT-5PK", qty: 1 }],
        lastActivity: "منذ 3د",
        messages: [
          {
            id: "tk-m1",
            sender: "customer",
            text: "شفت الڤيديو فـ تيك توك، بغيت باك سويتر جاكار 5 قطع مقاس XL.",
            timestamp: "10:11",
          },
          {
            id: "tk-m2",
            sender: "ai",
            text: "مرحباً لالة فاطمة الزهراء ✨ الباك متوفر بـ 199 MAD + 50 MAD توصيل عبر Ozon Express خلال 48-72 ساعة 📦.",
            timestamp: "10:11",
            slaLatency: "0.4s",
          },
        ],
      },
    ],
    FACEBOOK: [
      {
        id: "fb-1",
        ticketNumber: "FB-5510",
        customerName: "ياسين التازي",
        phone: "0663445566",
        city: "فاس",
        address: "طريق إيموزار، إقامة النرجس عمارة ب",
        deliveryDate: dateStr,
        timeSlot: "PRECIS",
        exactTime: "11:30",
        channel: "FACEBOOK",
        brand: "DOU",
        sourceContext: "Facebook Sponsored Ad Comment",
        status: "ACTIVE_AI",
        items: [],
        lastActivity: "منذ 6د",
        messages: [
          {
            id: "fb-m1",
            sender: "customer",
            text: "السلام، واش عندكم إنارة LED والأسلاك 2.5 ملم للمحل مع الضمان؟",
            timestamp: "10:02",
          },
          {
            id: "fb-m2",
            sender: "ai",
            text: "مرحباً سي ياسين فـ دُو (DÔU) ✨ متوفرة إنارة LED عالية الكفاءة (220V-240V) والأسلاك المعتمدة مع الضمان 💡.",
            timestamp: "10:02",
            slaLatency: "0.4s",
          },
        ],
      },
    ],
    MESSENGER: [
      {
        id: "ms-1",
        ticketNumber: "MSG-4402",
        customerName: "خديجة السوسي",
        phone: "0678901234",
        city: "أكادير",
        address: "حي السلام، شارع الحسن الأول رقم 45",
        deliveryDate: dateStr,
        timeSlot: "MATIN",
        channel: "MESSENGER",
        brand: "MLAHFNA",
        sourceContext: "Facebook Messenger Direct",
        status: "A_CONFIRMER",
        items: [{ sku: "MLH-TRK-3D", qty: 3 }],
        lastActivity: "منذ 5د",
        messages: [
          {
            id: "ms-m1",
            sender: "customer",
            text: "سلام بغيت 3 ملاحف تركي 3D لأكادير.",
            timestamp: "10:04",
          },
          {
            id: "ms-m2",
            sender: "ai",
            text: "مرحباً لالة خديجة ✨ تركي 3D بـ 70 MAD للقطعة (4.50م × 1.50م). وداد بلعيسوي غاتاكد معاك التوصيل لأكادير 🚚.",
            timestamp: "10:04",
            slaLatency: "0.3s",
          },
        ],
      },
    ],
    SNAPCHAT: [
      {
        id: "sn-1",
        ticketNumber: "SNP-2218",
        customerName: "سلمى الإدريسي",
        phone: "0611223344",
        city: "العيون",
        address: "شارع مكة، تجزئة الوفاق رقم 12",
        deliveryDate: dateStr,
        timeSlot: "SOIR",
        channel: "SNAPCHAT",
        brand: "MLAHFNA",
        sourceContext: "Snapchat Story Swipe-Up",
        status: "A_CONFIRMER",
        items: [{ sku: "MLH-MHJ-450", qty: 2 }],
        lastActivity: "منذ 9د",
        messages: [
          {
            id: "sn-m1",
            sender: "customer",
            text: "عجبوني ملاحف المهجر فسناب، واش كتوصلو للعيون؟",
            timestamp: "09:55",
          },
          {
            id: "sn-m2",
            sender: "ai",
            text: "أهلاً بأهل العيون ✨ نعم كنوصلو للعيون بـ 50 MAD عبر Ozon Express خلال 48-72 ساعة 📦.",
            timestamp: "09:55",
            slaLatency: "0.4s",
          },
        ],
      },
    ],
    X: [
      {
        id: "x-1",
        ticketNumber: "X-1094",
        customerName: "عمر المنصوري",
        phone: "0644556677",
        city: "الرباط",
        address: "أكدال، شارع فرنسا رقم 18",
        deliveryDate: dateStr,
        timeSlot: "APRES_MIDI",
        channel: "X",
        brand: "MUQAM",
        sourceContext: "X Direct Message (@muqam_os)",
        status: "ACTIVE_AI",
        items: [{ sku: "MQM-JLB-MOD", qty: 1 }],
        lastActivity: "منذ 12د",
        messages: [
          {
            id: "x-m1",
            sender: "customer",
            text: "تواصلت معاكم هنا على X بخصوص الجلابة العصرية ديال مقام.",
            timestamp: "09:48",
          },
          {
            id: "x-m2",
            sender: "ai",
            text: "مرحباً سي عمر ✨ جلابة مقام العصرية بدون قب بـ 550 MAD شاملة التوصيل المجاني حتى لباب الدار 🚚.",
            timestamp: "09:48",
            slaLatency: "0.3s",
          },
        ],
      },
    ],
  };

  return baseByChannel[channel] ?? [];
}

const inputCls =
  "w-full rounded-xl bg-[#121418] border border-[#242F49] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#EF4444] focus:outline-none transition-colors";

export function ChannelStandaloneWorkspace({ channel }: { channel: SocialChannel }) {
  const meta = CHANNEL_WORKSPACE_CONFIG[channel];

  const [selectedBrand, setSelectedBrand] = useState<BrandKey>("MLAHFNA");
  const [filterByBrand, setFilterByBrand] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [tickets, setTickets] = useState<ChannelTicket[]>(() => buildTicketsForChannel(channel));
  const [modalTicketId, setModalTicketId] = useState<string | null>(null);
  const [isAiPaused, setIsAiPaused] = useState(false);
  const [manualMessage, setManualMessage] = useState("");
  const [syncedBundle, setSyncedBundle] = useState<BrandLandingBundle | null>(() =>
    getBrandLandingBundleByBrandKey("MLAHFNA")
  );

  useEffect(() => {
    const syncBundle = () => {
      setSyncedBundle(getBrandLandingBundleByBrandKey(selectedBrand));
    };
    syncBundle();
    window.addEventListener(BRANDS_UPDATED_EVENT, syncBundle);
    return () => window.removeEventListener(BRANDS_UPDATED_EVENT, syncBundle);
  }, [selectedBrand]);

  // Close Center Modal on ESC key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && modalTicketId) {
        setModalTicketId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalTicketId]);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tickets.filter((t) => {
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
  }, [tickets, filterByBrand, selectedBrand, searchQuery]);

  const activeTicket = useMemo(
    () => tickets.find((t) => t.id === modalTicketId) ?? filteredTickets[0] ?? tickets[0],
    [tickets, modalTicketId, filteredTickets]
  );

  // Column C: 6-Field Form State
  const [formName, setFormName] = useState(activeTicket?.customerName ?? "");
  const [formPhone, setFormPhone] = useState(activeTicket?.phone ?? "");
  const [formCity, setFormCity] = useState(activeTicket?.city ?? "");
  const [formAddress, setFormAddress] = useState(activeTicket?.address ?? "");
  const [formDate, setFormDate] = useState(activeTicket?.deliveryDate ?? tomorrowIso());
  const [formTimeSlot, setFormTimeSlot] = useState<DeliveryTimeSlot>(activeTicket?.timeSlot ?? "MATIN");
  const [formExactTime, setFormExactTime] = useState(activeTicket?.exactTime ?? "");
  const [formNote, setFormNote] = useState(activeTicket?.note ?? "");
  const [formItems, setFormItems] = useState(activeTicket?.items ?? []);

  // Sync form when modalTicketId changes
  const [syncedId, setSyncedId] = useState<string | null>(null);
  if (modalTicketId && syncedId !== modalTicketId && activeTicket) {
    setSyncedId(modalTicketId);
    setFormName(activeTicket.customerName);
    setFormPhone(activeTicket.phone);
    setFormCity(activeTicket.city);
    setFormAddress(activeTicket.address);
    setFormDate(activeTicket.deliveryDate);
    setFormTimeSlot(activeTicket.timeSlot);
    setFormExactTime(activeTicket.exactTime ?? "");
    setFormNote(activeTicket.note ?? "");
    setFormItems(activeTicket.items);
    setSelectedBrand(activeTicket.brand);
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

  const handleSendManualReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualMessage.trim() || !activeTicket) return;

    const newMsg: ChannelMessage = {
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
      setPushError("يرجى اختيار منتج واحد على الأقل من الكتالوج.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/ai-agent/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand: selectedBrand,
          channel,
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
    <div className="min-h-screen bg-[#121418] p-4 sm:p-6 lg:p-8 space-y-6 text-white">
      {/* =================================================================== */}
      {/* STANDALONE PLATFORM HEADER                                          */}
      {/* =================================================================== */}
      <div className="rounded-2xl bg-[#1B1E2F] border border-[#242F49] p-6 shadow-2xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#121418] border border-[#242F49] shadow-lg">
              <BrandSocialIcon name={meta.brandIconKey} className="h-7 w-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-white">{meta.titleAr}</h1>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#22C55E]/15 border border-[#22C55E]/40 px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#22C55E]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E] animate-ping" />
                  {meta.apiBadge}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">{meta.subtitleAr}</p>
            </div>
          </div>

          {/* Brand Context Pills */}
          <div className="flex flex-wrap gap-1.5">
            {HOLDING_BRANDS.map((brandKey) => {
              const isSelected = selectedBrand === brandKey;
              return (
                <button
                  key={brandKey}
                  type="button"
                  onClick={() => setSelectedBrand(brandKey)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#EF4444] text-white shadow-lg shadow-[#EF4444]/30"
                      : "bg-[#121418] border border-[#242F49] text-slate-400 hover:text-white hover:border-[#EF4444]/50"
                  }`}
                >
                  {brandKey}
                </button>
              );
            })}
          </div>
        </div>

        {/* Native Platform KPIs (Staggered 80ms) */}
        <StaggeredContainer className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-[#242F49]">
          {meta.kpis.map((kpi) => (
            <StaggeredItem
              key={kpi.labelAr}
              className="rounded-xl bg-[#121418] border border-[#242F49] p-3.5 space-y-1"
            >
              <p className="text-[11px] text-slate-400">{kpi.labelAr}</p>
              <div className="flex items-baseline justify-between gap-2">
                <span dir="ltr" className="text-lg font-mono font-bold text-white tabular-nums">
                  {kpi.value}
                </span>
                <span className="text-[10px] font-mono text-[#22C55E]">{kpi.sub}</span>
              </div>
            </StaggeredItem>
          ))}
        </StaggeredContainer>

        {/* Brand Channel & Inquiry Presets Live Synchronization Strip */}
        {syncedBundle && (
          <div className="rounded-xl bg-[#121418] border border-white/10 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>
                  قنوات وإعدادات {syncedBundle.brandName} ({syncedBundle.brandNameAr})
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  محدّث تلقائياً
                </span>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-mono text-[#94A3B8] tabular-nums">
                <span dir="ltr">WA: {syncedBundle.landingConfig.whatsappNumber}</span>
                <span dir="ltr">
                  Sync: {syncedBundle.lastChannelSyncAt.slice(0, 19).replace("T", " ")}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {syncedBundle.socialChannels
                .filter((c) => c.active)
                .map((ch) => (
                  <div
                    key={ch.id}
                    className="rounded-lg bg-white/[0.03] border border-white/10 px-2.5 py-1.5 text-[11px] flex items-center gap-2"
                  >
                    <span className="font-bold text-white">{ch.label}</span>
                    <span dir="ltr" className="font-mono text-[#94A3B8] tabular-nums">
                      {ch.handle}
                    </span>
                    <span className="text-[10px] text-emerald-400">({ch.supportRole})</span>
                  </div>
                ))}
            </div>

            {syncedBundle.inquiryPresets.filter((p) => p.active).length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/10 text-[11px]">
                <span className="text-[#94A3B8]">قوالب الاستفسار المفعلة:</span>
                {syncedBundle.inquiryPresets
                  .filter((p) => p.active)
                  .map((p) => (
                    <span
                      key={p.id}
                      className="px-2 py-0.5 rounded-full bg-[#EF4444]/10 border border-[#EF4444]/30 text-white"
                    >
                      {p.topic}
                    </span>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* NATIVE PLATFORM TICKETS & CONVERSATIONS LIST (CLICK OPENS MODAL)    */}
      {/* =================================================================== */}
      <div className="rounded-2xl bg-[#1B1E2F] border border-[#242F49] p-5 shadow-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242F49] pb-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-[#EF4444]" />
            <h2 className="text-sm font-bold text-white">
              تذاكر ومحادثات {meta.titleEn} المباشرة
            </h2>
            <span className="text-[10px] font-mono text-slate-400">
              (اضغط على أي محادثة لفتح النافذة الوسطية ذات الـ 3 أعمدة)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="بحث بالاسم، الهاتف، المدينة..."
                className="rounded-xl bg-[#121418] border border-[#242F49] ps-8 pe-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-[#EF4444] focus:outline-none"
              />
            </div>

            <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={filterByBrand}
                onChange={(e) => setFilterByBrand(e.target.checked)}
                className="accent-[#EF4444] rounded"
              />
              <span>تصفية بـ {selectedBrand}</span>
            </label>
          </div>
        </div>

        <StaggeredContainer className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredTickets.map((t) => {
            const lastMsg = t.messages[t.messages.length - 1];
            return (
              <StaggeredItem key={t.id}>
                <button
                  type="button"
                  onClick={() => setModalTicketId(t.id)}
                  className="w-full group rounded-2xl bg-[#121418] border border-[#242F49] hover:border-[#EF4444] p-4 text-right transition-all cursor-pointer space-y-3 shadow-lg hover:shadow-[#EF4444]/10"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <BrandSocialIcon name={meta.brandIconKey} className="h-4 w-4 shrink-0" />
                      <span className="text-xs font-bold text-white group-hover:text-[#EF4444] transition-colors">
                        {t.customerName}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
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

                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
                    <span dir="ltr">{t.phone}</span>
                    <span>
                      {t.city} • <strong className="text-white">{t.brand}</strong>
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed bg-[#1B1E2F]/60 border border-[#242F49] rounded-xl p-2.5">
                    {lastMsg?.text}
                  </p>

                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-1">
                    <span>{t.sourceContext}</span>
                    <span className="inline-flex items-center gap-1 text-[#EF4444] font-bold">
                      <span>فتح التحكم (3 أعمدة)</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </span>
                  </div>
                </button>
              </StaggeredItem>
            );
          })}
        </StaggeredContainer>

        {/* Brand Channel & Inquiry Presets Live Synchronization Strip */}
        {syncedBundle && (
          <div className="rounded-xl bg-[#121418] border border-white/10 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>
                  قنوات وإعدادات {syncedBundle.brandName} ({syncedBundle.brandNameAr})
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  محدّث تلقائياً
                </span>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-mono text-[#94A3B8] tabular-nums">
                <span dir="ltr">WA: {syncedBundle.landingConfig.whatsappNumber}</span>
                <span dir="ltr">
                  Sync: {syncedBundle.lastChannelSyncAt.slice(0, 19).replace("T", " ")}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {syncedBundle.socialChannels
                .filter((c) => c.active)
                .map((ch) => (
                  <div
                    key={ch.id}
                    className="rounded-lg bg-white/[0.03] border border-white/10 px-2.5 py-1.5 text-[11px] flex items-center gap-2"
                  >
                    <span className="font-bold text-white">{ch.label}</span>
                    <span dir="ltr" className="font-mono text-[#94A3B8] tabular-nums">
                      {ch.handle}
                    </span>
                    <span className="text-[10px] text-emerald-400">({ch.supportRole})</span>
                  </div>
                ))}
            </div>

            {syncedBundle.inquiryPresets.filter((p) => p.active).length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/10 text-[11px]">
                <span className="text-[#94A3B8]">قوالب الاستفسار المفعلة:</span>
                {syncedBundle.inquiryPresets
                  .filter((p) => p.active)
                  .map((p) => (
                    <span
                      key={p.id}
                      className="px-2 py-0.5 rounded-full bg-[#EF4444]/10 border border-[#EF4444]/30 text-white"
                    >
                      {p.topic}
                    </span>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* CENTER CINEMATIC POP-UP MODAL (80-90% SCREEN WIDTH & HEIGHT)        */}
      {/* =================================================================== */}
      {modalTicketId && activeTicket && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
        >
          {/* Backdrop Blur */}
          <div
            onClick={() => setModalTicketId(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
          />

          {/* Centered Modal Panel */}
          <div className="relative z-10 w-[95vw] lg:w-[86vw] max-w-[1560px] h-[90vh] bg-[#121418] border border-[#242F49] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 fade-in duration-200">
            {/* Modal Top Bar */}
            <div className="shrink-0 bg-[#1B1E2F] border-b border-[#242F49] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <BrandSocialIcon name={meta.brandIconKey} className="h-5 w-5 shrink-0" />
                <div>
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>{meta.titleAr}</span>
                    <span className="text-[10px] font-mono text-[#22C55E] bg-[#22C55E]/15 border border-[#22C55E]/40 px-2 py-0.5 rounded-full">
                      Live Sync
                    </span>
                  </h2>
                  <p className="text-[10px] font-mono text-slate-400 tabular-nums">
                    {activeTicket.ticketNumber} • {activeTicket.sourceContext}
                  </p>
                </div>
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
                  onClick={() => setModalTicketId(null)}
                  className="ms-2 inline-flex items-center gap-1 rounded-xl bg-[#121418] border border-[#242F49] hover:border-[#EF4444] px-2.5 py-1 text-xs font-mono text-slate-300 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5 text-[#EF4444]" />
                  <span>ESC</span>
                </button>
              </div>
            </div>

            {/* Ergonomic 3-Column Workspace */}
            <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
              {/* COLUMN A: Searchable Ticket Stream (3 cols on lg) */}
              <div className="lg:col-span-3 border-e border-[#242F49] bg-[#121418] flex flex-col min-h-0">
                <div className="p-3 border-b border-[#242F49] space-y-2">
                  <div className="relative">
                    <Search className="h-3.5 w-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="بحث بالاسم أو الهاتف..."
                      className="w-full rounded-xl bg-[#1B1E2F] border border-[#242F49] ps-8 pe-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-[#EF4444] focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>{filteredTickets.length} محادثات</span>
                    <span className="text-[#EF4444] font-bold">{selectedBrand}</span>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
                  {filteredTickets.map((t) => {
                    const isSelected = t.id === activeTicket.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setModalTicketId(t.id)}
                        className={`w-full rounded-xl p-3 border text-right transition-all cursor-pointer space-y-1 ${
                          isSelected
                            ? "bg-[#1B1E2F] border-[#EF4444] shadow-md shadow-[#EF4444]/15"
                            : "bg-[#1B1E2F]/50 border-[#242F49] hover:border-slate-600"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-white truncate">{t.customerName}</span>
                          <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                            {t.lastActivity}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] font-mono tabular-nums">
                          <span dir="ltr" className="text-slate-300">
                            {t.phone}
                          </span>
                          <span className="text-[#EF4444] font-bold">{t.brand}</span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                          <span>{t.city}</span>
                          <span className="font-mono text-[#22C55E]">{t.status}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* COLUMN B: Live Darija Chat + AI Override (5 cols on lg) */}
              <div className="lg:col-span-5 border-e border-[#242F49] bg-[#121418] flex flex-col min-h-0">
                <div className="p-3.5 bg-[#1B1E2F]/70 border-b border-[#242F49] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-xl border ${
                        isAiPaused
                          ? "bg-[#EF4444]/20 border-[#EF4444] text-[#EF4444] shadow-[0_0_14px_rgba(239,68,68,0.45)]"
                          : "bg-[#22C55E]/20 border-[#22C55E] text-[#22C55E] shadow-[0_0_14px_rgba(34,197,94,0.45)]"
                      }`}
                    >
                      <Bot className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">{activeTicket.customerName}</p>
                      <p className="text-[10px] font-mono text-slate-400 tabular-nums">
                        {isAiPaused ? "HUMAN OVERRIDE ACTIVE" : "AI AUTOPILOT (<1s)"}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsAiPaused((p) => !p)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                      isAiPaused
                        ? "bg-[#22C55E] text-black shadow-[0_0_14px_rgba(34,197,94,0.5)]"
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

                {isAiPaused && (
                  <div className="mx-3.5 mt-3 flex items-center gap-2 rounded-xl border border-[#EF4444] bg-[#EF4444]/15 px-3 py-2 text-[11px] text-white">
                    <AlertCircle className="h-4 w-4 shrink-0 text-[#EF4444]" />
                    <span>تم إيقاف الـ AI مؤقتاً — التحكم البشري مفعّل الآن.</span>
                  </div>
                )}

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {activeTicket.messages.map((m) => {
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

              {/* COLUMN C: Docked 6-Field Instant CRM Editor (4 cols on lg) */}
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

                  {/* Brand Catalog Product Picker */}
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
                      <Zap className="h-4 w-4" />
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
          </div>
        </div>
      )}
    </div>
  );
}
