/**
 * MLAHFNA OS — Moroccan Accounting & Finance Domain Models
 * CGNC General Ledger, DGI Simpl-TVA Declarations & COD Rapprochement
 */

export interface CgncAccountBalance {
  code: string;
  name: string;
  nameAr: string;
  classNumber: number; // 1 to 7
  debitMad: number;
  creditMad: number;
  netBalanceMad: number;
  type: "DEBITOR" | "CREDITOR";
}

export interface TvaRateBracket {
  ratePct: number; // 20, 14, 10, 7
  description: string;
  taxableBaseMad: number;
  tvaCollectedMad: number; // TVA Facturée (4455)
  tvaDeductibleMad: number; // TVA Récupérable (3455)
}

export interface CodCarrierReconciliation {
  id: string;
  carrier: "OZON_EXPRESS" | "ASMENA" | "AMANA_BARID";
  period: string;
  totalDeliveredMad: number;
  commissionFeeMad: number;
  netExpectedPayoutMad: number;
  depositedToBank5141Mad: number;
  varianceMad: number;
  status: "FULLY_RECONCILED" | "PENDING_DEPOSIT" | "AUDIT_FLAG";
  reconciledAt?: string;
}

export interface OpexExpenseItem {
  id: string;
  accountCode: string; // e.g. 6111, 6142, 6171
  label: string;
  labelAr: string;
  amountMad: number;
  period: string;
  iceSupplier?: string;
  invoiceReference: string;
}
