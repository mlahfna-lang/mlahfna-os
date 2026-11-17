export type InternalOrderStatus =
  | "A_CONFIRMER"
  | "CONFIRME"
  | "EMBALLE"
  | "EN_COURS"
  | "REPORTE"
  | "LIVRE"
  | "RETOURNE"
  | "ANNULE";

export type InternalPaymentStatus =
  | "NON_PAYE"
  | "EN_COURS_VERSEMENT"
  | "ENCAISSE"
  | "REMBOURSE";

export interface OzonStatusMeta {
  ozonCode: string;
  labelFr: string;
  badgeHex: string;
  internalStatus: InternalOrderStatus;
  paymentStatus?: InternalPaymentStatus;
  isNegativeOutcome: boolean;
}

export const OZON_STATUS_DICTIONARY: Record<string, OzonStatusMeta> = {
  PAID: {
    ozonCode: "PAID",
    labelFr: "Payé (Encaissé)",
    badgeHex: "#9ccc65",
    internalStatus: "LIVRE",
    paymentStatus: "ENCAISSE",
    isNegativeOutcome: false,
  },
  INVOICED: {
    ozonCode: "INVOICED",
    labelFr: "Facturé",
    badgeHex: "#25a0d7",
    internalStatus: "LIVRE",
    paymentStatus: "EN_COURS_VERSEMENT",
    isNegativeOutcome: false,
  },
  NEW_PARCEL: {
    ozonCode: "NEW_PARCEL",
    labelFr: "Nouveau Colis",
    badgeHex: "#25a0d7",
    internalStatus: "CONFIRME",
    isNegativeOutcome: false,
  },
  DISTRIBUTION: {
    ozonCode: "DISTRIBUTION",
    labelFr: "En Distribution",
    badgeHex: "#25a0d7",
    internalStatus: "EN_COURS",
    isNegativeOutcome: false,
  },
  WAITING_PICKUP: {
    ozonCode: "WAITING_PICKUP",
    labelFr: "Attente Ramassage",
    badgeHex: "#ffba57",
    internalStatus: "EMBALLE",
    isNegativeOutcome: false,
  },
  PICKED_UP: {
    ozonCode: "PICKED_UP",
    labelFr: "Ramassé",
    badgeHex: "#ffba57",
    internalStatus: "EN_COURS",
    isNegativeOutcome: false,
  },
  IN_PROGRESS: {
    ozonCode: "IN_PROGRESS",
    labelFr: "En Cours de Livraison",
    badgeHex: "#ffba57",
    internalStatus: "EN_COURS",
    isNegativeOutcome: false,
  },
  SENT: {
    ozonCode: "SENT",
    labelFr: "Expédié",
    badgeHex: "#3b82f6",
    internalStatus: "EN_COURS",
    isNegativeOutcome: false,
  },
  SENT_TO_AGENCY: {
    ozonCode: "SENT_TO_AGENCY",
    labelFr: "Envoyé à l'Agence",
    badgeHex: "#3b82f6",
    internalStatus: "EN_COURS",
    isNegativeOutcome: false,
  },
  DELIVERED: {
    ozonCode: "DELIVERED",
    labelFr: "Livré",
    badgeHex: "#9ccc65",
    internalStatus: "LIVRE",
    paymentStatus: "EN_COURS_VERSEMENT",
    isNegativeOutcome: false,
  },
  RECEIVED: {
    ozonCode: "RECEIVED",
    labelFr: "Reçu Hub",
    badgeHex: "#9ccc65",
    internalStatus: "EN_COURS",
    isNegativeOutcome: false,
  },
  RETURNED: {
    ozonCode: "RETURNED",
    labelFr: "Retourné",
    badgeHex: "#EF4444",
    internalStatus: "RETOURNE",
    isNegativeOutcome: true,
  },
  CANCELED: {
    ozonCode: "CANCELED",
    labelFr: "Annulé",
    badgeHex: "#EF4444",
    internalStatus: "ANNULE",
    isNegativeOutcome: true,
  },
  REFUSE: {
    ozonCode: "REFUSE",
    labelFr: "Refusé par Client",
    badgeHex: "#EF4444",
    internalStatus: "RETOURNE",
    isNegativeOutcome: true,
  },
  SANS_ADRE: {
    ozonCode: "SANS_ADRE",
    labelFr: "Sans Adresse",
    badgeHex: "#EF4444",
    internalStatus: "REPORTE",
    isNegativeOutcome: true,
  },
  DAMAGED: {
    ozonCode: "DAMAGED",
    labelFr: "Endommagé",
    badgeHex: "#EF4444",
    internalStatus: "RETOURNE",
    isNegativeOutcome: true,
  },
  DECLINED: {
    ozonCode: "DECLINED",
    labelFr: "Décliné",
    badgeHex: "#EF4444",
    internalStatus: "RETOURNE",
    isNegativeOutcome: true,
  },
  POSTPONED: {
    ozonCode: "POSTPONED",
    labelFr: "Reporté",
    badgeHex: "#448aff",
    internalStatus: "REPORTE",
    isNegativeOutcome: false,
  },
  NOANSWER: {
    ozonCode: "NOANSWER",
    labelFr: "Pas de Réponse",
    badgeHex: "#25a0d7",
    internalStatus: "REPORTE",
    isNegativeOutcome: false,
  },
  OUT_OF_AREA: {
    ozonCode: "OUT_OF_AREA",
    labelFr: "Hors Zone",
    badgeHex: "#00bcd4",
    internalStatus: "REPORTE",
    isNegativeOutcome: false,
  },
  INT: {
    ozonCode: "INT",
    labelFr: "Intéressé / Suivi",
    badgeHex: "#ff05d5",
    internalStatus: "EN_COURS",
    isNegativeOutcome: false,
  },
};

export function mapOzonStatus(rawStatus: string): OzonStatusMeta {
  const normalized = rawStatus.trim().toUpperCase().replace(/\s+/g, "_");
  return (
    OZON_STATUS_DICTIONARY[normalized] ?? {
      ozonCode: normalized || "IN_PROGRESS",
      labelFr: rawStatus || "En Cours",
      badgeHex: "#ffba57",
      internalStatus: "EN_COURS",
      isNegativeOutcome: false,
    }
  );
}
