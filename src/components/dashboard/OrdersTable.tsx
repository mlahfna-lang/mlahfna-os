"use client";

import React, { useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Phone,
  MessageCircle,
  Copy,
  Check,
  Search,
  ShoppingBag,
  ChevronRight,
  MapPin,
  AlertCircle,
  CheckCircle2,
  Send,
  Zap,
  Truck,
  RefreshCw,
} from "lucide-react";
import type { Order, MoroccanOrderStatus } from "@/types/orders";
import { assignBestCarrier } from "@/lib/actions/logistics-actions";

export const MOCK_ORDERS: Order[] = [
  {
    id: "#11263489",
    customerName: "Lalla Fatima Zahra Mansouri",
    phone: "0654565479",
    city: "Zagora",
    addressDetails: "Hay Al Massira, Rue 14, N° 28",
    price: 850,
    date: "16 Nov 2026, 14:32",
    status: "Livré",
    carrier: "Amana Express",
    trackingNumber: "AMN-ZG-89102",
    risk: {
      level: "TRUSTED",
      scorePercent: 98,
      badgeText: "Client Fidèle (0 Retour)",
      previousOrdersCount: 6,
      successfulDeliveriesCount: 6,
      returnsCount: 0,
    },
    financials: {
      codAmount: 850,
      shippingFee: 35,
      cogs: 240,
      netProfit: 575,
      packagingFee: 12,
    },
    timeline: [
      { id: "t1", title: "Order Created by Agent Sarah", description: "Commande saisie via WhatsApp Boutique", actor: "Sarah B.", timestamp: "14 Nov 2026, 10:15", status: "completed" },
      { id: "t2", title: "Confirmed via WhatsApp", description: "Confirmation vocale et adresse validée", actor: "Widad Belaaissoui", timestamp: "14 Nov 2026, 11:30", status: "completed" },
      { id: "t3", title: "Packed by Warehouse", description: "Colis scellé avec ruban de sécurité Sapino", actor: "Tariq Mansouri", timestamp: "14 Nov 2026, 15:45", status: "completed" },
      { id: "t4", title: "Shipped via Amana", description: "Prise en charge Hub Casablanca Nouaceur", actor: "Amana Hub", timestamp: "15 Nov 2026, 08:20", status: "completed" },
      { id: "t5", title: "Delivered", description: "Colis remis au destinataire en main propre avec encaissement COD", actor: "Livreur Zagora", timestamp: "16 Nov 2026, 14:32", status: "completed" },
    ],
    notes: [
      { id: "n1", author: "Sarah B.", role: "Agent Confirmation", timestamp: "14 Nov 2026, 10:18", text: "Cliente très polie. A commandé 2 Melfas Ghaz Ghlid indigo." },
      { id: "n2", author: "Widad B.", role: "Superviseur Suivi", timestamp: "15 Nov 2026, 18:00", text: "Cliente contactée pour rappel de livraison prévu le 16 matin." },
    ],
    items: [
      { id: "i1", name: "Mlahfa Ghaz Ghlid (Bleu Indigo)", sku: "MLH-GHZ-50", quantity: 2, unitPriceMad: 425, totalPriceMad: 850 },
    ],
  },
  {
    id: "#11263490",
    customerName: "Hassan El Amrani",
    phone: "0661248910",
    city: "Marrakech",
    addressDetails: "Guéliz, Avenue Mohammed V, Résidence Al Andalous N° 12",
    price: 1200,
    date: "16 Nov 2026, 13:45",
    status: "Payé",
    carrier: "Ozon Express",
    trackingNumber: "OZN-RAK-44120",
    risk: {
      level: "TRUSTED",
      scorePercent: 95,
      badgeText: "Client VIP (0 Retour)",
      previousOrdersCount: 4,
      successfulDeliveriesCount: 4,
      returnsCount: 0,
    },
    financials: {
      codAmount: 1200,
      shippingFee: 25,
      cogs: 380,
      netProfit: 795,
      packagingFee: 15,
    },
    timeline: [
      { id: "t1", title: "Order Created by Agent Sarah", description: "Boutique en ligne MLAHFNA OS", actor: "Sarah B.", timestamp: "15 Nov 2026, 09:10", status: "completed" },
      { id: "t2", title: "Confirmed via WhatsApp", description: "Message automatisé approuvé instantanément", actor: "Bot Meta API", timestamp: "15 Nov 2026, 09:12", status: "completed" },
      { id: "t3", title: "Packed by Warehouse", description: "Sapino Nouaceur Dispatch", actor: "Anas Chraibi", timestamp: "15 Nov 2026, 12:00", status: "completed" },
      { id: "t4", title: "Shipped via Amana", description: "Navette Casablanca ➔ Marrakech Guéliz", actor: "Ozon Express", timestamp: "15 Nov 2026, 21:00", status: "completed" },
      { id: "t5", title: "Delivered", description: "Payé en espèces au livreur Ozon", actor: "Livreur Marrakech", timestamp: "16 Nov 2026, 13:45", status: "completed" },
    ],
    notes: [
      { id: "n1", author: "Youssef Fassi", role: "Directeur Maarif", timestamp: "15 Nov 2026, 10:00", text: "Commande prioritaire pour un événement familial." },
    ],
    items: [
      { id: "i1", name: "Selham Royal Muqam Sans Capuche", sku: "MQM-SLH-550", quantity: 2, unitPriceMad: 600, totalPriceMad: 1200 },
    ],
  },
  {
    id: "#11263491",
    customerName: "Khadija Benjelloun",
    phone: "0701894231",
    city: "Casablanca",
    addressDetails: "Maârif Extension, Rue Jean Jaurès, Imm 44",
    price: 380,
    date: "16 Nov 2026, 12:20",
    status: "En Cours",
    carrier: "Mlahfna Dedicated Fleet",
    trackingNumber: "MLH-CAS-0081",
    risk: {
      level: "TRUSTED",
      scorePercent: 91,
      badgeText: "Bon Profil (Vérifié)",
      previousOrdersCount: 2,
      successfulDeliveriesCount: 2,
      returnsCount: 0,
    },
    financials: {
      codAmount: 380,
      shippingFee: 20,
      cogs: 110,
      netProfit: 250,
      packagingFee: 8,
    },
    timeline: [
      { id: "t1", title: "Order Created by Agent Sarah", description: "Instagram DM Ingestion", actor: "Sarah B.", timestamp: "16 Nov 2026, 08:30", status: "completed" },
      { id: "t2", title: "Confirmed via WhatsApp", description: "Appel de confirmation réussi", actor: "Widad Belaaissoui", timestamp: "16 Nov 2026, 09:15", status: "completed" },
      { id: "t3", title: "Packed by Warehouse", description: "Boutique Maarif Hub", actor: "Boutique Maarif", timestamp: "16 Nov 2026, 10:45", status: "completed" },
      { id: "t4", title: "Shipped via Amana", description: "Livreur en tournée Anfa / Maârif", actor: "Livreur Casablanca", timestamp: "16 Nov 2026, 11:30", status: "current" },
      { id: "t5", title: "Delivered", description: "Livraison prévue entre 14h et 16h", actor: "En cours", timestamp: "Estimation: Aujourd'hui", status: "pending" },
    ],
    notes: [
      { id: "n1", author: "Widad B.", role: "Agent Suivi", timestamp: "16 Nov 2026, 09:18", text: "Cliente demande livraison après 14h impérativement." },
    ],
    items: [
      { id: "i1", name: "Mlahfa Turkish 3D Texturée", sku: "MLH-TRK-60", quantity: 1, unitPriceMad: 380, totalPriceMad: 380 },
    ],
  },
  {
    id: "#11263492",
    customerName: "Omar Tazi",
    phone: "0612345678",
    city: "Laâyoune",
    addressDetails: "Quartier Al Wahda, Boulevard Mohammed VI",
    price: 890,
    date: "16 Nov 2026, 11:15",
    status: "Ramassé",
    carrier: "Asmena Logistics",
    trackingNumber: "ASM-LAY-77190",
    risk: {
      level: "TRUSTED",
      scorePercent: 99,
      badgeText: "Grossiste Saharien Régulier",
      previousOrdersCount: 12,
      successfulDeliveriesCount: 12,
      returnsCount: 0,
    },
    financials: {
      codAmount: 890,
      shippingFee: 40,
      cogs: 280,
      netProfit: 570,
      packagingFee: 15,
    },
    timeline: [
      { id: "t1", title: "Order Created by Agent Sarah", description: "Commande Gros récurrente", actor: "Sarah B.", timestamp: "15 Nov 2026, 16:00", status: "completed" },
      { id: "t2", title: "Confirmed via WhatsApp", description: "Validé par bon de commande", actor: "Widad Belaaissoui", timestamp: "15 Nov 2026, 16:30", status: "completed" },
      { id: "t3", title: "Packed by Warehouse", description: "Colis lourd cerclé Sapino", actor: "Tariq Mansouri", timestamp: "16 Nov 2026, 08:30", status: "completed" },
      { id: "t4", title: "Shipped via Amana", description: "Ramassé par Asmena Cargo Sud", actor: "Asmena Driver", timestamp: "16 Nov 2026, 11:15", status: "completed" },
      { id: "t5", title: "Delivered", description: "En acheminement direct Laâyoune", actor: "Transit Sud", timestamp: "Estimation: 18 Nov", status: "pending" },
    ],
    notes: [
      { id: "n1", author: "Brahim Mlahfna", role: "Direction Holding", timestamp: "15 Nov 2026, 17:00", text: "Client historique du Sud. Soigner le pliage traditionnel." },
    ],
  },
  {
    id: "#11263493",
    customerName: "Soukaina Alaoui",
    phone: "0663981240",
    city: "Rabat",
    addressDetails: "Agdal, Rue Oukaimeden, Appt 5",
    price: 550,
    date: "16 Nov 2026, 10:40",
    status: "Reporté aujourd'hui",
    carrier: "Ozon Express",
    trackingNumber: "OZN-RBT-31289",
    risk: {
      level: "MODERATE",
      scorePercent: 78,
      badgeText: "Risque Modéré (1 Report)",
      previousOrdersCount: 2,
      successfulDeliveriesCount: 1,
      returnsCount: 0,
    },
    financials: {
      codAmount: 550,
      shippingFee: 30,
      cogs: 160,
      netProfit: 360,
      packagingFee: 10,
    },
    timeline: [
      { id: "t1", title: "Order Created by Agent Sarah", description: "TikTok Shop Sync", actor: "Sarah B.", timestamp: "15 Nov 2026, 11:00", status: "completed" },
      { id: "t2", title: "Confirmed via WhatsApp", description: "Approuvé par client", actor: "Bot Meta API", timestamp: "15 Nov 2026, 11:10", status: "completed" },
      { id: "t3", title: "Packed by Warehouse", description: "Sapino Nouaceur", actor: "Anas Chraibi", timestamp: "15 Nov 2026, 14:00", status: "completed" },
      { id: "t4", title: "Shipped via Amana", description: "Arrivé Agence Rabat Agdal", actor: "Ozon Agdal", timestamp: "16 Nov 2026, 08:00", status: "completed" },
      { id: "t5", title: "Delivered", description: "Reporté à ce soir 18h30 à la demande de la cliente", actor: "Livreur Rabat", timestamp: "16 Nov 2026, 10:40", status: "current" },
    ],
    notes: [
      { id: "n1", author: "Widad B.", role: "Agent Suivi", timestamp: "16 Nov 2026, 10:42", text: "Cliente en réunion toute la matinée. A demandé livraison après 18h30." },
    ],
  },
  {
    id: "#11263494",
    customerName: "Yassine Berrada",
    phone: "0672109845",
    city: "Fès",
    addressDetails: "Route d'Imouzzer, Résidence Montfleuri 2",
    price: 1450,
    date: "16 Nov 2026, 09:50",
    status: "Injoignable",
    carrier: "Amana Express",
    trackingNumber: "AMN-FES-90123",
    risk: {
      level: "MODERATE",
      scorePercent: 65,
      badgeText: "Injoignable (2 Tentatives)",
      previousOrdersCount: 1,
      successfulDeliveriesCount: 0,
      returnsCount: 0,
    },
    financials: {
      codAmount: 1450,
      shippingFee: 35,
      cogs: 420,
      netProfit: 995,
      packagingFee: 15,
    },
    timeline: [
      { id: "t1", title: "Order Created by Agent Sarah", description: "Facebook Ads Ingestion", actor: "Sarah B.", timestamp: "14 Nov 2026, 20:10", status: "completed" },
      { id: "t2", title: "Confirmed via WhatsApp", description: "Validé vocalement", actor: "Widad Belaaissoui", timestamp: "15 Nov 2026, 09:00", status: "completed" },
      { id: "t3", title: "Packed by Warehouse", description: "Colis Sapino", actor: "Tariq Mansouri", timestamp: "15 Nov 2026, 13:00", status: "completed" },
      { id: "t4", title: "Shipped via Amana", description: "Distribution Fès Ville Nouvelle", actor: "Amana Fès", timestamp: "16 Nov 2026, 08:30", status: "completed" },
      { id: "t5", title: "Delivered", description: "Numéro sonne dans le vide. 2 appels sans réponse.", actor: "Livreur Fès", timestamp: "16 Nov 2026, 09:50", status: "current" },
    ],
    notes: [
      { id: "n1", author: "Widad B.", role: "Agent Suivi", timestamp: "16 Nov 2026, 10:00", text: "Envoyé message WhatsApp de relance pour convenir d'un rendez-vous." },
    ],
  },
  {
    id: "#11263495",
    customerName: "Nawal Idrissi",
    phone: "0655443322",
    city: "Tanger",
    addressDetails: "Malabata, Résidence Bay City, Bloc C",
    price: 720,
    date: "15 Nov 2026, 17:10",
    status: "Boite Vocal",
    carrier: "Ozon Express",
    trackingNumber: "OZN-TNG-55410",
    risk: {
      level: "MODERATE",
      scorePercent: 58,
      badgeText: "Boîte Vocale Détectée",
      previousOrdersCount: 0,
      successfulDeliveriesCount: 0,
      returnsCount: 0,
    },
    financials: {
      codAmount: 720,
      shippingFee: 35,
      cogs: 210,
      netProfit: 475,
      packagingFee: 10,
    },
    timeline: [
      { id: "t1", title: "Order Created by Agent Sarah", description: "Boutique en ligne", actor: "Sarah B.", timestamp: "14 Nov 2026, 14:00", status: "completed" },
      { id: "t2", title: "Confirmed via WhatsApp", description: "Message d'opt-in confirmé", actor: "Bot Meta API", timestamp: "14 Nov 2026, 14:05", status: "completed" },
      { id: "t3", title: "Packed by Warehouse", description: "Sapino Dispatch", actor: "Anas Chraibi", timestamp: "14 Nov 2026, 18:00", status: "completed" },
      { id: "t4", title: "Shipped via Amana", description: "En cours de livraison Tanger Malabata", actor: "Livreur Tanger", timestamp: "15 Nov 2026, 15:00", status: "completed" },
      { id: "t5", title: "Delivered", description: "Appel tombé directement sur messagerie vocale", actor: "Livreur Tanger", timestamp: "15 Nov 2026, 17:10", status: "current" },
    ],
    notes: [
      { id: "n1", author: "Widad B.", role: "Agent Suivi", timestamp: "15 Nov 2026, 17:25", text: "SMS d'avis de passage envoyé via n8n." },
    ],
  },
  {
    id: "#11263496",
    customerName: "Amine Chraibi",
    phone: "0711223344",
    city: "Agadir",
    addressDetails: "Hay Mohammadi, Avenue Hassan II",
    price: 290,
    date: "15 Nov 2026, 15:30",
    status: "Retourné",
    carrier: "Amana Express",
    trackingNumber: "AMN-AGA-22190",
    risk: {
      level: "HIGH_RISK",
      scorePercent: 22,
      badgeText: "High Risk (3 Returns)",
      previousOrdersCount: 4,
      successfulDeliveriesCount: 1,
      returnsCount: 3,
      lastReason: "Client refuse de payer les frais de port",
    },
    financials: {
      codAmount: 290,
      shippingFee: 35,
      cogs: 90,
      netProfit: -35, // Return shipping penalty
      packagingFee: 8,
    },
    timeline: [
      { id: "t1", title: "Order Created by Agent Sarah", description: "Campagne TikTok", actor: "Sarah B.", timestamp: "13 Nov 2026, 18:00", status: "completed" },
      { id: "t2", title: "Confirmed via WhatsApp", description: "Confirmé après 3 relances", actor: "Sarah B.", timestamp: "14 Nov 2026, 10:00", status: "completed" },
      { id: "t3", title: "Packed by Warehouse", description: "Sapino Nouaceur", actor: "Tariq Mansouri", timestamp: "14 Nov 2026, 14:00", status: "completed" },
      { id: "t4", title: "Shipped via Amana", description: "En livraison Agadir", actor: "Amana Agadir", timestamp: "15 Nov 2026, 11:00", status: "completed" },
      { id: "t5", title: "Delivered", description: "Client a refusé le colis à la porte. Retour à l'expéditeur initié.", actor: "Livreur Agadir", timestamp: "15 Nov 2026, 15:30", status: "completed" },
    ],
    notes: [
      { id: "n1", author: "Widad B.", role: "Agent Suivi", timestamp: "15 Nov 2026, 15:45", text: "Client blacklisté automatiquement suite à 3 retours consécutifs non motivés." },
    ],
  },
  {
    id: "#11263497",
    customerName: "Zineb Bennis",
    phone: "0668901234",
    city: "Oujda",
    addressDetails: "Boulevard Allal Ben Abdellah, N° 78",
    price: 940,
    date: "15 Nov 2026, 11:20",
    status: "Refusé",
    carrier: "Ozon Express",
    trackingNumber: "OZN-OUJ-88120",
    risk: {
      level: "HIGH_RISK",
      scorePercent: 30,
      badgeText: "High Risk (Refus à la porte)",
      previousOrdersCount: 2,
      successfulDeliveriesCount: 0,
      returnsCount: 2,
    },
    financials: {
      codAmount: 940,
      shippingFee: 40,
      cogs: 280,
      netProfit: -40,
      packagingFee: 12,
    },
    timeline: [
      { id: "t1", title: "Order Created by Agent Sarah", description: "Instagram Ad Lead", actor: "Sarah B.", timestamp: "13 Nov 2026, 21:00", status: "completed" },
      { id: "t2", title: "Confirmed via WhatsApp", description: "Confirmation vocale", actor: "Widad Belaaissoui", timestamp: "14 Nov 2026, 09:30", status: "completed" },
      { id: "t3", title: "Packed by Warehouse", description: "Sapino Nouaceur", actor: "Anas Chraibi", timestamp: "14 Nov 2026, 16:00", status: "completed" },
      { id: "t4", title: "Shipped via Amana", description: "Arrivé Oujda Centre", actor: "Ozon Oujda", timestamp: "15 Nov 2026, 09:00", status: "completed" },
      { id: "t5", title: "Delivered", description: "Client prétend n'avoir jamais commandé. Refus catégorique.", actor: "Livreur Oujda", timestamp: "15 Nov 2026, 11:20", status: "completed" },
    ],
    notes: [
      { id: "n1", author: "Widad B.", role: "Agent Suivi", timestamp: "15 Nov 2026, 11:35", text: "Preuve vocale disponible sur n8n. Adresse enregistrée sur liste noire holding." },
    ],
  },
  {
    id: "#11263498",
    customerName: "Mehdi Senhaji",
    phone: "0650987654",
    city: "Taroudant",
    addressDetails: "Douar Ouled Teima, خارج المدار الحضري",
    price: 480,
    date: "14 Nov 2026, 16:45",
    status: "Zone Non-couverte",
    carrier: "Non Assigné",
    risk: {
      level: "MODERATE",
      scorePercent: 70,
      badgeText: "Zone Rurale Isolée",
      previousOrdersCount: 0,
      successfulDeliveriesCount: 0,
      returnsCount: 0,
    },
    financials: {
      codAmount: 480,
      shippingFee: 0,
      cogs: 140,
      netProfit: 0,
      packagingFee: 0,
    },
    timeline: [
      { id: "t1", title: "Order Created by Agent Sarah", description: "Formulaire web COD", actor: "Sarah B.", timestamp: "14 Nov 2026, 16:00", status: "completed" },
      { id: "t2", title: "Confirmed via WhatsApp", description: "Adresse hors zone de livraison des transporteurs", actor: "Widad Belaaissoui", timestamp: "14 Nov 2026, 16:30", status: "completed" },
      { id: "t3", title: "Packed by Warehouse", description: "En attente point relais Taroudant", actor: "WMS Hold", timestamp: "14 Nov 2026, 16:45", status: "current" },
    ],
    notes: [
      { id: "n1", author: "Sarah B.", role: "Agent Confirmation", timestamp: "14 Nov 2026, 16:35", text: "Proposé livraison en point relais Agadir ou Taroudant centre." },
    ],
  },
];

export interface OrdersTableProps {
  orders?: Order[];
  onSelectOrder: (order: Order) => void;
  selectedOrderId?: string | null;
  className?: string;
}

export function OrdersTable({
  orders = MOCK_ORDERS,
  onSelectOrder,
  selectedOrderId,
  className = "",
}: OrdersTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>("ALL");
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);
  const [sendingWhatsAppOrderId, setSendingWhatsAppOrderId] = useState<string | null>(null);
  const [whatsAppSuccessMessage, setWhatsAppSuccessMessage] = useState<{
    orderId: string;
    message: string;
  } | null>(null);
  const [assigningCarrierOrderId, setAssigningCarrierOrderId] = useState<string | null>(null);
  const [assignedCarriers, setAssignedCarriers] = useState<
    Record<string, { carrier: string; rate: number }>
  >({});

  const handleSendWhatsAppUpdate = useCallback(async (e: React.MouseEvent, order: Order) => {
    e.stopPropagation();
    setSendingWhatsAppOrderId(order.id);
    try {
      const res = await fetch("/api/webhooks/whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: order.phone,
          eventType: "SHIPPED",
          orderId: order.id.replace("#", ""),
          carrier: assignedCarriers[order.id]?.carrier || order.carrier,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setWhatsAppSuccessMessage({
          orderId: order.id,
          message: data.data.sentMessage,
        });
        setTimeout(() => setWhatsAppSuccessMessage(null), 5000);
      }
    } catch {
      // Fallback non-blocking
    } finally {
      setSendingWhatsAppOrderId(null);
    }
  }, [assignedCarriers]);

  const handleAutoAssignCarrier = useCallback(async (e: React.MouseEvent, order: Order) => {
    e.stopPropagation();
    setAssigningCarrierOrderId(order.id);
    try {
      const result = await assignBestCarrier(order.id, order.city);
      if (result.success) {
        setAssignedCarriers((prev) => ({
          ...prev,
          [order.id]: {
            carrier: result.data.assignedCarrier,
            rate: result.data.successRatePct,
          },
        }));
      }
    } finally {
      setAssigningCarrierOrderId(null);
    }
  }, []);

  // Status Badge Color Mapping (Exact Moroccan Statuses)
  const getStatusBadge = useCallback((status: MoroccanOrderStatus) => {
    switch (status) {
      // GREEN: "Livré", "Payé"
      case "Livré":
      case "Payé":
        return {
          bg: "bg-emerald-500/15",
          text: "text-emerald-400",
          border: "border-emerald-500/30",
          dot: "bg-emerald-400",
        };
      // RED: "Retourné", "Refusé", "Annulé"
      case "Retourné":
      case "Refusé":
      case "Annulé":
        return {
          bg: "bg-rose-500/15",
          text: "text-rose-400",
          border: "border-rose-500/30",
          dot: "bg-rose-400",
        };
      // ORANGE: "Reporté", "Injoignable", "Boite Vocal", "Reporté aujourd'hui"
      case "Reporté":
      case "Injoignable":
      case "Boite Vocal":
      case "Reporté aujourd'hui":
        return {
          bg: "bg-amber-500/15",
          text: "text-amber-400",
          border: "border-amber-500/30",
          dot: "bg-amber-400",
        };
      // BLUE: "En Cours", "Ramassé"
      case "En Cours":
      case "Ramassé":
        return {
          bg: "bg-sky-500/15",
          text: "text-sky-400",
          border: "border-sky-500/30",
          dot: "bg-sky-400",
        };
      // GRAY: "Zone Non-couverte"
      case "Zone Non-couverte":
      default:
        return {
          bg: "bg-slate-500/15",
          text: "text-slate-400",
          border: "border-slate-500/30",
          dot: "bg-slate-400",
        };
    }
  }, []);

  const handleCopyPhone = useCallback((e: React.MouseEvent, phone: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(phone);
    setCopiedPhone(phone);
    setTimeout(() => {
      setCopiedPhone(null);
    }, 2000);
  }, []);

  // Filter and search logic
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.phone.includes(searchQuery) ||
        order.city.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (selectedStatusFilter === "ALL") return true;
      if (selectedStatusFilter === "GREEN") return ["Livré", "Payé"].includes(order.status);
      if (selectedStatusFilter === "BLUE") return ["En Cours", "Ramassé"].includes(order.status);
      if (selectedStatusFilter === "ORANGE")
        return ["Reporté", "Injoignable", "Boite Vocal", "Reporté aujourd'hui"].includes(order.status);
      if (selectedStatusFilter === "RED") return ["Retourné", "Refusé", "Annulé"].includes(order.status);
      if (selectedStatusFilter === "GRAY") return order.status === "Zone Non-couverte";

      return order.status === selectedStatusFilter;
    });
  }, [orders, searchQuery, selectedStatusFilter]);

  // Statistics for quick pills
  const stats = useMemo(() => {
    const total = orders.length;
    const deliveredCount = orders.filter((o) => ["Livré", "Payé"].includes(o.status)).length;
    const inProgressCount = orders.filter((o) => ["En Cours", "Ramassé"].includes(o.status)).length;
    const alertCount = orders.filter((o) =>
      ["Reporté", "Injoignable", "Boite Vocal", "Reporté aujourd'hui"].includes(o.status)
    ).length;
    const returnedCount = orders.filter((o) => ["Retourné", "Refusé", "Annulé"].includes(o.status)).length;
    const totalMad = orders.reduce((acc, curr) => acc + curr.price, 0);

    return { total, deliveredCount, inProgressCount, alertCount, returnedCount, totalMad };
  }, [orders]);

  return (
    <div
      className={`bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] rounded-3xl p-5 sm:p-6 shadow-2xl relative overflow-hidden flex flex-col gap-5 ${className}`}
    >
      {/* Decorative ambient subtle background glows */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-[#FFA586]/5 rounded-full blur-[90px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#B51A2B]/5 rounded-full blur-[90px] pointer-events-none" />

      {/* TOP HEADER: TITLE, BADGES, AND SEARCH */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-[#384358]/60">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-2xl bg-[#B51A2B]/15 border border-[#B51A2B]/30 text-[#FFA586]">
              <ShoppingBag className="w-4 h-4" />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Orders Management
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#1B1E2F] border border-[#384358] text-[#FFA586] font-mono">
                {filteredOrders.length} / {orders.length} Commandes
              </span>
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Smart Moroccan COD fulfillment • Direct telephony &amp; WhatsApp triggers • Order 360 inspection
          </p>
        </div>

        {/* Quick KPI Snapshot Pills */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <div className="px-3 py-1.5 rounded-2xl bg-[#1B1E2F]/90 border border-[#384358] flex items-center gap-2">
            <span className="text-slate-400">Total COD:</span>
            <span className="text-[#FFA586] font-bold tabular-nums">
              {stats.totalMad.toLocaleString()} MAD
            </span>
          </div>

          <div className="px-3 py-1.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-1.5 text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Livré: {stats.deliveredCount}</span>
          </div>

          <div className="px-3 py-1.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-1.5 text-amber-400">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span>En Alerte: {stats.alertCount}</span>
          </div>

          <div className="px-3 py-1.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-1.5 text-rose-400">
            <span className="w-2 h-2 rounded-full bg-rose-400" />
            <span>Retour: {stats.returnedCount}</span>
          </div>
        </div>
      </div>

      {/* FILTER BAR & SEARCH CONTROLS */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher par N° commande, client, téléphone (ex: 0654...), ville..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#1B1E2F]/80 border border-[#384358] rounded-2xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#FFA586] transition font-sans"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-white"
            >
              Effacer
            </button>
          )}
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 text-xs font-medium">
          <button
            onClick={() => setSelectedStatusFilter("ALL")}
            className={`px-3 py-1.5 rounded-2xl transition cursor-pointer whitespace-nowrap ${
              selectedStatusFilter === "ALL"
                ? "bg-[#FFA586] text-black font-bold shadow-lg shadow-[#FFA586]/20"
                : "bg-[#1B1E2F]/70 text-slate-400 hover:text-white border border-[#384358]"
            }`}
          >
            Tous ({orders.length})
          </button>
          <button
            onClick={() => setSelectedStatusFilter("GREEN")}
            className={`px-3 py-1.5 rounded-2xl transition cursor-pointer whitespace-nowrap flex items-center gap-1 ${
              selectedStatusFilter === "GREEN"
                ? "bg-emerald-500 text-black font-bold shadow-lg shadow-emerald-500/20"
                : "bg-[#1B1E2F]/70 text-emerald-400 hover:bg-emerald-500/10 border border-emerald-500/30"
            }`}
          >
            Livré &amp; Payé
          </button>
          <button
            onClick={() => setSelectedStatusFilter("BLUE")}
            className={`px-3 py-1.5 rounded-2xl transition cursor-pointer whitespace-nowrap flex items-center gap-1 ${
              selectedStatusFilter === "BLUE"
                ? "bg-sky-500 text-black font-bold shadow-lg shadow-sky-500/20"
                : "bg-[#1B1E2F]/70 text-sky-400 hover:bg-sky-500/10 border border-sky-500/30"
            }`}
          >
            En Cours &amp; Ramassé
          </button>
          <button
            onClick={() => setSelectedStatusFilter("ORANGE")}
            className={`px-3 py-1.5 rounded-2xl transition cursor-pointer whitespace-nowrap flex items-center gap-1 ${
              selectedStatusFilter === "ORANGE"
                ? "bg-amber-500 text-black font-bold shadow-lg shadow-amber-500/20"
                : "bg-[#1B1E2F]/70 text-amber-400 hover:bg-amber-500/10 border border-amber-500/30"
            }`}
          >
            Alertes (Reporté / Injoignable)
          </button>
          <button
            onClick={() => setSelectedStatusFilter("RED")}
            className={`px-3 py-1.5 rounded-2xl transition cursor-pointer whitespace-nowrap flex items-center gap-1 ${
              selectedStatusFilter === "RED"
                ? "bg-[#B51A2B] text-white font-bold shadow-lg shadow-[#B51A2B]/20"
                : "bg-[#1B1E2F]/70 text-rose-400 hover:bg-rose-500/10 border border-rose-500/30"
            }`}
          >
            Retourné / Refusé
          </button>
        </div>
      </div>

      {/* WHATSAPP NOTIFICATION DISPATCH FEEDBACK */}
      {whatsAppSuccessMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-mono flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              WhatsApp Envoyé ({whatsAppSuccessMessage.orderId}): &ldquo;
              {whatsAppSuccessMessage.message}&rdquo;
            </span>
          </div>
          <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/20 px-2 py-0.5 rounded-full">
            Meta API Deliv. OK
          </span>
        </div>
      )}

      {/* ORDERS DATA TABLE */}
      <div className="overflow-x-auto rounded-2xl border border-[#384358]/80 bg-[#1B1E2F]/60">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#1B1E2F] text-slate-400 uppercase font-mono text-[11px] border-b border-[#384358]">
            <tr>
              <th className="py-3 px-4">Commande</th>
              <th className="py-3 px-4">Client</th>
              <th className="py-3 px-4">Téléphone &amp; Smart Actions</th>
              <th className="py-3 px-4">Ville</th>
              <th className="py-3 px-4 text-right">Prix (MAD)</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4 text-center">Statut Maroc</th>
              <th className="py-3 px-4 text-center">Smart Carrier &amp; WhatsApp</th>
              <th className="py-3 px-3 text-center">360°</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#384358]/40">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  <div className="max-w-xs mx-auto space-y-2">
                    <AlertCircle className="w-8 h-8 text-slate-500 mx-auto" />
                    <p className="font-medium text-slate-300">Aucune commande trouvée</p>
                    <p className="text-xs text-slate-500">
                      Modifiez votre recherche ou réinitialisez les filtres de statut.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredOrders.map((order, idx) => {
                const statusStyle = getStatusBadge(order.status);
                const isSelected = selectedOrderId === order.id;

                return (
                  <motion.tr
                    key={order.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.15, delay: idx * 0.02 }}
                    onClick={() => onSelectOrder(order)}
                    className={`group cursor-pointer transition-colors duration-150 ${
                      isSelected
                        ? "bg-[#FFA586]/10 border-l-4 border-l-[#FFA586]"
                        : "hover:bg-[#242F49]/70"
                    }`}
                  >
                    {/* Column 1: Order ID */}
                    <td className="py-3.5 px-4 font-mono font-bold text-white whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#FFA586] group-hover:underline">{order.id}</span>
                        {order.risk.level === "HIGH_RISK" && (
                          <span
                            className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"
                            title="Alerte: Risque élevé"
                          />
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 font-sans mt-0.5">
                        {order.carrier}
                      </div>
                    </td>

                    {/* Column 2: Customer Name */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-100 group-hover:text-white transition">
                        {order.customerName}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate max-w-[180px]">
                        {order.addressDetails || "Adresse standard"}
                      </div>
                    </td>

                    {/* Column 3: Phone & Direct Smart Actions */}
                    <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-slate-200 tabular-nums font-medium">
                          {order.phone}
                        </span>

                        {/* Copy button */}
                        <button
                          type="button"
                          onClick={(e) => handleCopyPhone(e, order.phone)}
                          title="Copier le numéro"
                          className="p-1 rounded-lg bg-[#1B1E2F] hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
                        >
                          {copiedPhone === order.phone ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>

                        {/* Direct Call Button */}
                        <a
                          href={`tel:${order.phone}`}
                          title={`Appeler ${order.phone}`}
                          className="p-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-black transition border border-emerald-500/30 cursor-pointer shadow-sm"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </a>

                        {/* Direct WhatsApp Trigger */}
                        <a
                          href={`https://wa.me/212${order.phone.substring(1)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Ouvrir WhatsApp"
                          className="p-1.5 rounded-lg bg-[#25D366]/15 hover:bg-[#25D366] text-[#25D366] hover:text-black transition border border-[#25D366]/30 cursor-pointer shadow-sm"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </td>

                    {/* Column 4: City */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#1B1E2F] border border-[#384358] text-slate-200 text-xs font-medium">
                        <MapPin className="w-3 h-3 text-[#FFA586]" />
                        {order.city}
                      </span>
                    </td>

                    {/* Column 5: Price */}
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-white whitespace-nowrap tabular-nums text-sm">
                      {order.price.toLocaleString()} <span className="text-xs text-slate-400 font-normal">MAD</span>
                    </td>

                    {/* Column 6: Date */}
                    <td className="py-3.5 px-4 text-slate-300 font-mono text-[11px] whitespace-nowrap">
                      {order.date}
                    </td>

                    {/* Column 7: Moroccan Status Badge */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold font-mono border shadow-sm ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                        {order.status}
                      </span>
                    </td>

                    {/* Column 8: Smart Carrier & WhatsApp Dispatch */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-center gap-2">
                        {/* Send WhatsApp Update Trigger */}
                        <button
                          type="button"
                          onClick={(e) => handleSendWhatsAppUpdate(e, order)}
                          disabled={sendingWhatsAppOrderId === order.id}
                          title="Envoyer notification WhatsApp d'expédition"
                          className="px-2.5 py-1 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366] text-[#25D366] hover:text-black transition border border-[#25D366]/30 text-[11px] font-bold font-mono flex items-center gap-1 cursor-pointer disabled:opacity-50 shadow-sm"
                        >
                          {sendingWhatsAppOrderId === order.id ? (
                            <RefreshCw className="w-3 h-3 animate-spin" />
                          ) : (
                            <Send className="w-3 h-3" />
                          )}
                          <span>WhatsApp Update</span>
                        </button>

                        {/* Smart Carrier Routing Button */}
                        {assignedCarriers[order.id] ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-500/15 text-sky-300 border border-sky-500/30 text-[10px] font-mono font-bold">
                            <Truck className="w-3 h-3" />
                            {assignedCarriers[order.id].carrier} ({assignedCarriers[order.id].rate}%)
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => handleAutoAssignCarrier(e, order)}
                            disabled={assigningCarrierOrderId === order.id}
                            title={`Assigner le meilleur transporteur pour ${order.city}`}
                            className="p-1 rounded-lg bg-[#1B1E2F] hover:bg-[#FFA586] text-slate-400 hover:text-black transition border border-[#384358] text-[10px] font-mono flex items-center gap-1 cursor-pointer"
                          >
                            {assigningCarrierOrderId === order.id ? (
                              <RefreshCw className="w-3 h-3 animate-spin text-[#FFA586]" />
                            ) : (
                              <Zap className="w-3 h-3 text-[#FFA586]" />
                            )}
                          </button>
                        )}
                      </div>
                    </td>

                    {/* Column 9: Drawer Drilldown Indicator */}
                    <td className="py-3.5 px-3 text-center">
                      <span className="inline-flex p-1 rounded-lg text-slate-400 group-hover:text-[#FFA586] group-hover:translate-x-0.5 transition">
                        <ChevronRight className="w-4 h-4" />
                      </span>
                    </td>
                  </motion.tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* TABLE FOOTER / META */}
      <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2 font-mono">
        <div>
          Affichage de <span className="text-white font-bold">{filteredOrders.length}</span> sur{" "}
          <span className="text-white font-bold">{orders.length}</span> commandes enregistrées
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span className="flex items-center gap-1 text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" /> Téléphonie CTI prête
          </span>
          <span className="flex items-center gap-1 text-[#25D366]">
            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Business Cloud connecté
          </span>
        </div>
      </div>
    </div>
  );
}
