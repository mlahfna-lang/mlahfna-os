/**
 * PHASE 12: SMART CONTRACTS FOR INVESTOR PAYOUTS — EXACT DECIMAL(12,2) FINANCIAL ENGINE
 * Zero floating-point drift: all intermediate calculations run in BigInt fixed-point centimes
 * and micro-basis points before rounding half-up to exact Decimal(12,2) MAD representation.
 */

export type ContainerLifecycleStatus =
  | "IN_TRANSIT_MEDITERRANEAN"
  | "UNLOADING_AT_WAREHOUSE"
  | "RECEIVED"
  | "SOLD_OUT"
  | string;

export type SmartContractStatus =
  | "PENDING"
  | "READY_FOR_PAYOUT"
  | "PROCESSING"
  | "PAID"
  | "FAILED"
  | "CANCELLED";

export type DecimalInput = number | string | { toString(): string };

export interface ContainerSalesLineInput {
  id?: string;
  containerId: string;
  productSku?: string;
  totalPrice: DecimalInput;
  isReturned?: boolean;
}

export interface ContainerCostsInput {
  productCost: DecimalInput;
  shippingCost: DecimalInput;
  customsCost: DecimalInput;
  taxesCost: DecimalInput;
  otherCosts: DecimalInput;
}

export interface InvestorContractPayoutInput {
  contractId: string;
  containerId: string;
  containerStatus: ContainerLifecycleStatus;
  allowEarlyPayoutOnArrival?: boolean;
  contractStatus: SmartContractStatus;
  investmentAmount: DecimalInput;
  profitSharePercent: DecimalInput;
  applyMoroccanWithholdingTax?: boolean;
  withholdingTaxPercent?: DecimalInput;
  pendingNegativeAdjustmentMad?: DecimalInput;
  salesOrderLines: readonly ContainerSalesLineInput[];
  costs: ContainerCostsInput;
}

export interface InvestorPayoutCalculationResult {
  contractId: string;
  containerId: string;
  // Exact 2-decimal numbers
  totalRevenue: number;
  totalContainerCosts: number;
  netProfit: number;
  investorProfitShare: number;
  investorGrossPayout: number;
  taxDeduction: number;
  negativeAdjustmentDeducted: number;
  finalPayoutAmount: number;
  // Exact Decimal(12,2) strings for database persistence
  decimalStrings: {
    totalRevenue: string;
    totalContainerCosts: string;
    netProfit: string;
    investorProfitShare: string;
    investorGrossPayout: string;
    taxDeduction: string;
    negativeAdjustmentDeducted: string;
    finalPayoutAmount: string;
  };
  costBreakdown: {
    productCost: string;
    shippingCost: string;
    customsCost: string;
    taxesCost: string;
    otherCosts: string;
  };
}

export class InvestorPayoutError extends Error {
  public readonly code:
    | "CONTAINER_NOT_ELIGIBLE_FOR_PAYOUT"
    | "DOUBLE_PAYOUT_FORBIDDEN"
    | "INVALID_DECIMAL_INPUT"
    | "MAKER_CHECKER_REQUIRED";

  constructor(
    code:
      | "CONTAINER_NOT_ELIGIBLE_FOR_PAYOUT"
      | "DOUBLE_PAYOUT_FORBIDDEN"
      | "INVALID_DECIMAL_INPUT"
      | "MAKER_CHECKER_REQUIRED",
    message: string
  ) {
    super(message);
    this.name = "InvestorPayoutError";
    this.code = code;
  }
}

/**
 * Parses a DecimalInput into exact integer centimes (1 MAD = 100 centimes) using string parsing
 * to eliminate IEEE-754 binary floating-point representation errors.
 */
export function toExactCentimes(value: DecimalInput): bigint {
  const raw = String(value).trim();
  if (!/^-?\d+(\.\d+)?$/.test(raw)) {
    throw new InvestorPayoutError(
      "INVALID_DECIMAL_INPUT",
      `Invalid monetary or decimal value: "${raw}"`
    );
  }

  const isNegative = raw.startsWith("-");
  const clean = isNegative ? raw.slice(1) : raw;
  const [intPart = "0", fracPart = ""] = clean.split(".");

  const paddedFrac = (fracPart + "000").slice(0, 3);
  const twoDigits = paddedFrac.slice(0, 2);
  const thirdDigit = Number(paddedFrac[2] ?? "0");

  let centimes = BigInt(intPart) * 100n + BigInt(twoDigits);
  if (thirdDigit >= 5) {
    centimes += 1n;
  }

  return isNegative ? -centimes : centimes;
}

/**
 * Parses a percentage (e.g., 25.50 or 33.333) into micro-percent units
 * where 100% = 100_000_000n (6 decimal places of percentage precision).
 */
export function toExactMicroPercent(percentInput: DecimalInput): bigint {
  const raw = String(percentInput).trim();
  if (!/^\d+(\.\d+)?$/.test(raw)) {
    throw new InvestorPayoutError(
      "INVALID_DECIMAL_INPUT",
      `Invalid percentage value: "${raw}"`
    );
  }

  const [intPart = "0", fracPart = ""] = raw.split(".");
  const paddedFrac = (fracPart + "000000").slice(0, 6);
  return BigInt(intPart) * 1_000_000n + BigInt(paddedFrac);
}

/**
 * Multiplies centimes by a micro-percent (where 100% = 100_000_000n)
 * and rounds half-up to the nearest centime.
 */
export function multiplyCentimesByPercent(
  amountCentimes: bigint,
  microPercent: bigint
): bigint {
  const divisor = 100_000_000n; // 100 * 1_000_000
  const isNeg = amountCentimes < 0n;
  const absAmount = isNeg ? -amountCentimes : amountCentimes;

  const product = absAmount * microPercent;
  const quotient = product / divisor;
  const remainder = product % divisor;

  const rounded = remainder * 2n >= divisor ? quotient + 1n : quotient;
  return isNeg ? -rounded : rounded;
}

export function formatCentimesToDecimalString(centimes: bigint): string {
  const isNeg = centimes < 0n;
  const abs = isNeg ? -centimes : centimes;
  const whole = abs / 100n;
  const frac = (abs % 100n).toString().padStart(2, "0");
  return `${isNeg ? "-" : ""}${whole.toString()}.${frac}`;
}

export function formatCentimesToNumber(centimes: bigint): number {
  return Number(formatCentimesToDecimalString(centimes));
}

/**
 * Core Mathematical Engine for Smart Contract Investor Payouts.
 * Enforces Strict Rules 1 & 2 and executes exact Decimal(12,2) arithmetic.
 */
export function calculateInvestorPayout(
  input: InvestorContractPayoutInput
): InvestorPayoutCalculationResult {
  // STRICT RULE 2: Prevent Double Payouts
  if (
    input.contractStatus === "PAID" ||
    input.contractStatus === "PROCESSING"
  ) {
    throw new InvestorPayoutError(
      "DOUBLE_PAYOUT_FORBIDDEN",
      `Double payout blocked: Contract ${input.contractId} is already in status ${input.contractStatus}.`
    );
  }

  // STRICT RULE 1: Container must be SOLD_OUT (or RECEIVED when allowEarlyPayoutOnArrival is true)
  const isSoldOut = input.containerStatus === "SOLD_OUT";
  const isReceivedEarlyAllowed =
    input.containerStatus === "RECEIVED" &&
    input.allowEarlyPayoutOnArrival === true;

  if (!isSoldOut && !isReceivedEarlyAllowed) {
    throw new InvestorPayoutError(
      "CONTAINER_NOT_ELIGIBLE_FOR_PAYOUT",
      `Container ${input.containerId} has status "${input.containerStatus}". Payout requires SOLD_OUT (or RECEIVED with early payout enabled).`
    );
  }

  // A. Total Revenue: Sum of SalesOrderLine.totalPrice strictly belonging to this containerId (excluding returned lines)
  let totalRevenueCentimes = 0n;
  for (const line of input.salesOrderLines) {
    if (line.containerId !== input.containerId) {
      continue;
    }
    if (line.isReturned) {
      continue;
    }
    totalRevenueCentimes += toExactCentimes(line.totalPrice);
  }

  // B. Total Container Costs: Product + Shipping + Customs + Taxes + Other (All in MAD)
  const productCostC = toExactCentimes(input.costs.productCost);
  const shippingCostC = toExactCentimes(input.costs.shippingCost);
  const customsCostC = toExactCentimes(input.costs.customsCost);
  const taxesCostC = toExactCentimes(input.costs.taxesCost);
  const otherCostsC = toExactCentimes(input.costs.otherCosts);

  const totalContainerCostsCentimes =
    productCostC + shippingCostC + customsCostC + taxesCostC + otherCostsC;

  // C. Net Profit = Total Revenue - Total Container Costs
  const netProfitCentimes = totalRevenueCentimes - totalContainerCostsCentimes;

  // D. Investor Gross Payout = (Net Profit * (profitSharePercent / 100)) + investmentAmount
  const shareMicroPercent = toExactMicroPercent(input.profitSharePercent);
  const investmentAmountCentimes = toExactCentimes(input.investmentAmount);

  const investorProfitShareCentimes = multiplyCentimesByPercent(
    netProfitCentimes,
    shareMicroPercent
  );
  const investorGrossPayoutCentimes =
    investorProfitShareCentimes + investmentAmountCentimes;

  // E. Tax Deduction (Moroccan 15% Withholding Tax on Dividends / Profit Share when enabled)
  const shouldApplyTax = input.applyMoroccanWithholdingTax ?? false;
  const taxRateMicro = toExactMicroPercent(input.withholdingTaxPercent ?? 15);
  const taxDeductionCentimes =
    shouldApplyTax && investorProfitShareCentimes > 0n
      ? multiplyCentimesByPercent(investorProfitShareCentimes, taxRateMicro)
      : 0n;

  // Pending Post-Payout Return Negative Adjustments
  const negativeAdjustmentCentimes = toExactCentimes(
    input.pendingNegativeAdjustmentMad ?? 0
  );

  // F. Final Payout Amount = Investor Gross Payout - Tax Deduction - Negative Adjustments
  const rawFinalCentimes =
    investorGrossPayoutCentimes -
    taxDeductionCentimes -
    negativeAdjustmentCentimes;
  const finalPayoutCentimes = rawFinalCentimes > 0n ? rawFinalCentimes : 0n;

  return {
    contractId: input.contractId,
    containerId: input.containerId,
    totalRevenue: formatCentimesToNumber(totalRevenueCentimes),
    totalContainerCosts: formatCentimesToNumber(totalContainerCostsCentimes),
    netProfit: formatCentimesToNumber(netProfitCentimes),
    investorProfitShare: formatCentimesToNumber(investorProfitShareCentimes),
    investorGrossPayout: formatCentimesToNumber(investorGrossPayoutCentimes),
    taxDeduction: formatCentimesToNumber(taxDeductionCentimes),
    negativeAdjustmentDeducted: formatCentimesToNumber(
      negativeAdjustmentCentimes
    ),
    finalPayoutAmount: formatCentimesToNumber(finalPayoutCentimes),
    decimalStrings: {
      totalRevenue: formatCentimesToDecimalString(totalRevenueCentimes),
      totalContainerCosts: formatCentimesToDecimalString(
        totalContainerCostsCentimes
      ),
      netProfit: formatCentimesToDecimalString(netProfitCentimes),
      investorProfitShare: formatCentimesToDecimalString(
        investorProfitShareCentimes
      ),
      investorGrossPayout: formatCentimesToDecimalString(
        investorGrossPayoutCentimes
      ),
      taxDeduction: formatCentimesToDecimalString(taxDeductionCentimes),
      negativeAdjustmentDeducted: formatCentimesToDecimalString(
        negativeAdjustmentCentimes
      ),
      finalPayoutAmount: formatCentimesToDecimalString(finalPayoutCentimes),
    },
    costBreakdown: {
      productCost: formatCentimesToDecimalString(productCostC),
      shippingCost: formatCentimesToDecimalString(shippingCostC),
      customsCost: formatCentimesToDecimalString(customsCostC),
      taxesCost: formatCentimesToDecimalString(taxesCostC),
      otherCosts: formatCentimesToDecimalString(otherCostsC),
    },
  };
}

/**
 * EDGE CASE (Post-Payout Returns):
 * When an item from a container is returned AFTER the contract was already PAID,
 * calculates the exact proportional loss to record in `NegativeAdjustment`
 * for deduction from the investor's future payouts.
 */
export function calculatePostPayoutNegativeAdjustment(params: {
  returnedAmountMad: DecimalInput;
  profitSharePercent: DecimalInput;
  withholdingTaxPercent?: DecimalInput;
  applyTaxCredit?: boolean;
}): {
  returnedAmountDecimal: string;
  proportionalLossDecimal: string;
  proportionalLossNumber: number;
} {
  const returnedCentimes = toExactCentimes(params.returnedAmountMad);
  const shareMicro = toExactMicroPercent(params.profitSharePercent);
  const grossShareLossCentimes = multiplyCentimesByPercent(
    returnedCentimes,
    shareMicro
  );

  const taxMicro = toExactMicroPercent(params.withholdingTaxPercent ?? 15);
  const netLossCentimes = params.applyTaxCredit
    ? grossShareLossCentimes -
      multiplyCentimesByPercent(grossShareLossCentimes, taxMicro)
    : grossShareLossCentimes;

  return {
    returnedAmountDecimal: formatCentimesToDecimalString(returnedCentimes),
    proportionalLossDecimal: formatCentimesToDecimalString(netLossCentimes),
    proportionalLossNumber: formatCentimesToNumber(netLossCentimes),
  };
}
