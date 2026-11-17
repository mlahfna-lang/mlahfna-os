"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { withSpan } from "@/lib/telemetry";

// ============================================================================
// ZOD VALIDATION SCHEMAS
// ============================================================================

export const CheckCreditLimitSchema = z.object({
  customerId: z.string().min(1, "Customer ID is required"),
  orderTotal: z.number().positive("Order total must be positive"),
});

export const CreateInstallmentPlanSchema = z.object({
  customerId: z.string().min(1, "Customer ID is required"),
  orderId: z.string().optional(),
  totalAmount: z.number().positive("Total amount must be positive"),
  months: z.number().int().min(1).max(24, "Installment duration must be between 1 and 24 months"),
  notes: z.string().optional(),
});

export const ProcessInstallmentPaymentSchema = z.object({
  planId: z.string().min(1, "Plan ID is required"),
  paymentId: z.string().optional(),
  amount: z.number().positive("Payment amount must be greater than 0"),
  paymentMethod: z
    .enum(["VIREMENT_BANCAIRE_5141", "CHEQUE", "EFFET_DE_COMMERCE", "CASH_5161"])
    .default("VIREMENT_BANCAIRE_5141"),
  referenceDoc: z.string().optional(),
});

export const SendWhatsAppReminderSchema = z.object({
  planId: z.string().min(1, "Plan ID is required"),
  paymentId: z.string().optional(),
});

export const CreateB2bOrderSchema = z.object({
  customerId: z.string().min(1, "Customer ID is required"),
  items: z
    .array(
      z.object({
        sku: z.string().min(1),
        name: z.string().min(1),
        wholesalePrice: z.number().positive(),
        quantity: z.number().int().min(1),
      })
    )
    .min(1, "At least one item is required"),
  paymentTerm: z.enum(["CASH_ON_DELIVERY", "BNPL_INSTALLMENTS_3M", "BNPL_INSTALLMENTS_6M", "CREDIT_30D"]),
  notes: z.string().optional(),
});

// ============================================================================
// TYPES
// ============================================================================

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; code?: string };

export interface CustomerCreditStatus {
  customerId: string;
  customerCode: string;
  companyName: string;
  creditLimit: number;
  currentDebt: number;
  availableCredit: number;
  orderTotal: number;
  allowed: boolean;
  tier: string;
  pendingPlansCount: number;
}

export interface B2bCustomerPlanPayment {
  id: string;
  paymentCode: string;
  installmentNumber: number;
  dueAmountMad: number;
  paidAmountMad: number;
  dueDate: string;
  paidAt: string | null;
  status: "PENDING" | "PAID" | "OVERDUE";
  paymentMethod: string | null;
  referenceDoc: string | null;
}

export interface B2bCustomerPlan {
  id: string;
  planCode: string;
  orderId: string | null;
  totalAmountMad: number;
  paidAmountMad: number;
  remainingAmountMad: number;
  monthsCount: number;
  monthlyPaymentMad: number;
  status: "ON_TIME" | "LATE" | "DEFAULTED" | "SETTLED";
  nextDueDate: string;
  payments: B2bCustomerPlanPayment[];
}

export interface B2bCustomerWithPlans {
  id: string;
  customerCode: string;
  companyName: string;
  contactName: string;
  phone: string;
  city: string;
  ice: string | null;
  creditLimit: number;
  currentDebt: number;
  availableCredit: number;
  tier: string;
  activePlansCount: number;
  totalRemainingBnpl: number;
  installmentPlans: B2bCustomerPlan[];
}

// ============================================================================
// 1. CHECK CREDIT LIMIT ACTION
// ============================================================================

export async function checkCreditLimit(
  customerId: string,
  orderTotal: number
): Promise<ActionResult<CustomerCreditStatus>> {
  return withSpan("action.checkCreditLimit", async (span) => {
    try {
      const parsed = CheckCreditLimitSchema.safeParse({ customerId, orderTotal });
      if (!parsed.success) {
        return {
          success: false,
          error: parsed.error.issues[0]?.message || "Invalid input parameters",
        };
      }

      await ensureB2BSeedDataAction();

      const customer = await prisma.customer.findFirst({
        where: {
          OR: [{ id: parsed.data.customerId }, { customerCode: parsed.data.customerId }],
        },
        include: {
          installmentPlans: {
            where: {
              status: { in: ["ON_TIME", "LATE"] },
            },
            include: {
              payments: true,
            },
          },
        },
      });

      if (!customer) {
        return {
          success: false,
          error: "B2B Customer account not found.",
        };
      }

      const availableCredit = Number((customer.creditLimit - customer.currentDebt).toFixed(2));
      const projectedDebt = Number((customer.currentDebt + parsed.data.orderTotal).toFixed(2));
      const isAllowed = projectedDebt <= customer.creditLimit;

      span.setAttribute("b2b.customerCode", customer.customerCode);
      span.setAttribute("b2b.allowed", isAllowed);

      if (!isAllowed) {
        return {
          success: false,
          error: `Credit limit exceeded. Available credit is ${availableCredit.toLocaleString(
            "fr-FR"
          )} MAD, but order requires ${parsed.data.orderTotal.toLocaleString(
            "fr-FR"
          )} MAD. Please settle outstanding balance.`,
          code: "CREDIT_LIMIT_EXCEEDED",
        };
      }

      return {
        success: true,
        data: {
          customerId: customer.id,
          customerCode: customer.customerCode || customer.id,
          companyName: customer.companyName || customer.fullName,
          creditLimit: customer.creditLimit,
          currentDebt: customer.currentDebt,
          availableCredit,
          orderTotal: parsed.data.orderTotal,
          allowed: true,
          tier: customer.tier,
          pendingPlansCount: customer.installmentPlans.length,
        },
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error verifying credit limit";
      return { success: false, error: msg };
    }
  });
}

// ============================================================================
// 2. CREATE INSTALLMENT PLAN (BNPL) ACTION
// ============================================================================

export async function createInstallmentPlan(
  customerId: string,
  totalAmount: number,
  months: number,
  orderId?: string,
  notes?: string
): Promise<
  ActionResult<{
    planId: string;
    planCode: string;
    totalAmountMad: number;
    monthlyPaymentMad: number;
    monthsCount: number;
    nextDueDate: string;
    paymentsCount: number;
  }>
> {
  return withSpan("action.createInstallmentPlan", async () => {
    try {
      const authGuard = await requireAuth("createInstallmentPlan");
      const actorUserId = authGuard.ok ? authGuard.user.id : null;
      const actorCompanyId = authGuard.ok ? authGuard.user.companyId : null;

      const parsed = CreateInstallmentPlanSchema.safeParse({
        customerId,
        totalAmount,
        months,
        orderId,
        notes,
      });

      if (!parsed.success) {
        return {
          success: false,
          error: parsed.error.issues[0]?.message || "Invalid installment parameters",
        };
      }

      await ensureB2BSeedDataAction();

      const customer = await prisma.customer.findFirst({
        where: {
          OR: [{ id: parsed.data.customerId }, { customerCode: parsed.data.customerId }],
        },
      });

      if (!customer) {
        return { success: false, error: "B2B Customer not found" };
      }

      // Check credit limit before creating plan
      const projectedDebt = customer.currentDebt + parsed.data.totalAmount;
      if (projectedDebt > customer.creditLimit) {
        return {
          success: false,
          error: `Credit limit exceeded. Limit: ${customer.creditLimit} MAD, Current: ${customer.currentDebt} MAD, Order: ${parsed.data.totalAmount} MAD.`,
          code: "CREDIT_LIMIT_EXCEEDED",
        };
      }

      const planCode = `BNPL-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const monthlyPaymentMad = Number((parsed.data.totalAmount / parsed.data.months).toFixed(2));

      // Calculate schedule: 1st of each upcoming month
      const now = new Date();
      const firstDueMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

      const paymentsToCreate = Array.from({ length: parsed.data.months }).map((_, idx) => {
        const dueDate = new Date(firstDueMonth.getFullYear(), firstDueMonth.getMonth() + idx, 1);
        const paymentCode = `PAY-${planCode}-${idx + 1}`;
        // Adjust last installment for rounding centimes
        const isLast = idx === parsed.data.months - 1;
        const dueAmount = isLast
          ? Number((parsed.data.totalAmount - monthlyPaymentMad * (parsed.data.months - 1)).toFixed(2))
          : monthlyPaymentMad;

        return {
          paymentCode,
          installmentNumber: idx + 1,
          dueAmountMad: dueAmount,
          paidAmountMad: 0,
          dueDate,
          status: "PENDING" as const,
        };
      });

      // Execute in atomic Prisma transaction
      const { plan } = await prisma.$transaction(async (tx) => {
        const createdPlan = await tx.installmentPlan.create({
          data: {
            planCode,
            customerId: customer.id,
            orderId: parsed.data.orderId || `CMD-B2B-${Date.now().toString().slice(-6)}`,
            totalAmountMad: parsed.data.totalAmount,
            paidAmountMad: 0,
            remainingAmountMad: parsed.data.totalAmount,
            monthsCount: parsed.data.months,
            monthlyPaymentMad,
            status: "ON_TIME",
            nextDueDate: firstDueMonth,
            notes: parsed.data.notes,
            payments: {
              create: paymentsToCreate,
            },
          },
          include: {
            payments: true,
          },
        });

        // Increase customer debt
        await tx.customer.update({
          where: { id: customer.id },
          data: {
            currentDebt: {
              increment: parsed.data.totalAmount,
            },
          },
        });

        // Record AuditLog
        await tx.auditLog.create({
          data: {
            action: "BNPL_INSTALLMENT_PLAN_CREATED",
            entity: "InstallmentPlan",
            entityId: createdPlan.id,
            userId: actorUserId,
            companyId: actorCompanyId,
            details: {
              planCode,
              customerCode: customer.customerCode,
              customerName: customer.companyName || customer.fullName || "Client B2B",
              totalAmountMad: parsed.data.totalAmount,
              monthsCount: parsed.data.months,
              monthlyPaymentMad,
              firstDueDate: firstDueMonth.toISOString(),
            },
          },
        });

        return { plan: createdPlan };
      });

      revalidatePath("/finance/installments");
      revalidatePath("/portal");

      return {
        success: true,
        data: {
          planId: plan.id,
          planCode: plan.planCode,
          totalAmountMad: plan.totalAmountMad,
          monthlyPaymentMad: plan.monthlyPaymentMad,
          monthsCount: plan.monthsCount,
          nextDueDate: plan.nextDueDate.toISOString(),
          paymentsCount: plan.payments.length,
        },
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error creating installment plan";
      return { success: false, error: msg };
    }
  });
}

// ============================================================================
// 3. PROCESS INSTALLMENT PAYMENT ACTION (With CGNC 5141 / 3421 Double-Entry)
// ============================================================================

export async function processInstallmentPayment(
  planId: string,
  amount: number,
  paymentMethod: "VIREMENT_BANCAIRE_5141" | "CHEQUE" | "EFFET_DE_COMMERCE" | "CASH_5161" = "VIREMENT_BANCAIRE_5141",
  referenceDoc?: string
): Promise<
  ActionResult<{
    planId: string;
    planCode: string;
    amountPaid: number;
    newRemainingAmount: number;
    planStatus: string;
    customerRemainingDebt: number;
    journalEntryNumber: string;
  }>
> {
  return withSpan("action.processInstallmentPayment", async () => {
    try {
      const authGuard = await requireAuth("processInstallmentPayment");
      const actorUserId = authGuard.ok ? authGuard.user.id : null;
      const actorCompanyId = authGuard.ok ? authGuard.user.companyId : null;

      const parsed = ProcessInstallmentPaymentSchema.safeParse({
        planId,
        amount,
        paymentMethod,
        referenceDoc,
      });

      if (!parsed.success) {
        return {
          success: false,
          error: parsed.error.issues[0]?.message || "Invalid payment parameters",
        };
      }

      const plan = await prisma.installmentPlan.findUnique({
        where: { id: parsed.data.planId },
        include: {
          customer: true,
          payments: {
            where: { status: { in: ["PENDING", "OVERDUE"] } },
            orderBy: { installmentNumber: "asc" },
          },
        },
      });

      if (!plan) {
        return { success: false, error: "Installment plan not found" };
      }

      // Validate payment does not exceed remaining amount
      if (parsed.data.amount > plan.remainingAmountMad + 0.05) {
        return {
          success: false,
          error: `Payment amount (${parsed.data.amount} MAD) cannot exceed remaining balance (${plan.remainingAmountMad} MAD).`,
        };
      }

      const paymentDoc = parsed.data.referenceDoc || `VIR-BNPL-${Date.now().toString().slice(-6)}`;
      const journalEntryNumber = `EC-ENC-5141-${Date.now().toString().slice(-6)}`;

      // Execute in atomic transaction: update payment, update plan, update customer debt, create CGNC journal entry
      const result = await prisma.$transaction(async (tx) => {
        const nextPayment = plan.payments[0];
        if (nextPayment) {
          const isFullyCovered = parsed.data.amount >= nextPayment.dueAmountMad;
          await tx.installmentPayment.update({
            where: { id: nextPayment.id },
            data: {
              paidAmountMad: { increment: parsed.data.amount },
              status: isFullyCovered ? "PAID" : "PENDING",
              paidAt: new Date(),
              paymentMethod: parsed.data.paymentMethod,
              referenceDoc: paymentDoc,
              journalEntryNumber,
            },
          });
        }

        const newRemaining = Number(Math.max(0, plan.remainingAmountMad - parsed.data.amount).toFixed(2));
        const newPaid = Number((plan.paidAmountMad + parsed.data.amount).toFixed(2));
        const isSettled = newRemaining === 0;

        // Recalculate next due date if settled or updated
        const updatedPlan = await tx.installmentPlan.update({
          where: { id: plan.id },
          data: {
            paidAmountMad: newPaid,
            remainingAmountMad: newRemaining,
            status: isSettled ? "SETTLED" : plan.status,
          },
        });

        // Decrement customer's currentDebt
        const updatedCustomer = await tx.customer.update({
          where: { id: plan.customerId },
          data: {
            currentDebt: {
              decrement: parsed.data.amount,
            },
          },
        });

        // Record CGNC double-entry journal entry:
        // Debit: Compte Trésorerie 5141 (Banque Attijariwafa) or 5161 (Caisse)
        // Credit: Compte Tiers 3421 (Clients)
        const treasuryAccount = parsed.data.paymentMethod === "CASH_5161" ? "5161" : "5141";
        const treasuryLabel =
          parsed.data.paymentMethod === "CASH_5161"
            ? "Caisse Centrale Maroc"
            : "Banque Attijariwafa Bank (MAD)";

        await tx.journalEntry.create({
          data: {
            entryNumber: journalEntryNumber,
            journalCode: "BNQ",
            description: `Encaissement échéance BNPL ${plan.planCode} (${plan.customer.companyName})`,
            referenceDoc: paymentDoc,
            totalDebitMad: parsed.data.amount,
            totalCreditMad: parsed.data.amount,
            isBalanced: true,
            blockchainHash: `SHA256-${journalEntryNumber}-${parsed.data.amount}`,
            lines: {
              create: [
                {
                  accountCode: treasuryAccount,
                  accountName: treasuryLabel,
                  classNumber: 5,
                  debitMad: parsed.data.amount,
                  creditMad: 0,
                },
                {
                  accountCode: plan.customer.cgncAccountCode || "3421",
                  accountName: `Clients — ${plan.customer.companyName}`,
                  classNumber: 3,
                  debitMad: 0,
                  creditMad: parsed.data.amount,
                },
              ],
            },
          },
        });

        // Record AuditLog
        await tx.auditLog.create({
          data: {
            action: "BNPL_INSTALLMENT_PAYMENT_PROCESSED",
            entity: "InstallmentPayment",
            entityId: plan.id,
            userId: actorUserId,
            companyId: actorCompanyId,
            details: {
              planCode: plan.planCode,
              customerCode: plan.customer.customerCode,
              amountPaid: parsed.data.amount,
              paymentMethod: parsed.data.paymentMethod,
              journalEntryNumber,
              newRemainingAmount: newRemaining,
            },
          },
        });

        return {
          planCode: updatedPlan.planCode,
          newRemaining,
          planStatus: updatedPlan.status,
          customerDebt: Math.max(0, updatedCustomer.currentDebt),
        };
      });

      revalidatePath("/finance/installments");
      revalidatePath("/portal");

      return {
        success: true,
        data: {
          planId,
          planCode: result.planCode,
          amountPaid: parsed.data.amount,
          newRemainingAmount: result.newRemaining,
          planStatus: result.planStatus,
          customerRemainingDebt: result.customerDebt,
          journalEntryNumber,
        },
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error processing installment payment";
      return { success: false, error: msg };
    }
  });
}

// ============================================================================
// 4. SUBMIT B2B BULK ORDER ACTION
// ============================================================================

export async function submitB2bBulkOrderAction(
  rawInput: unknown
): Promise<
  ActionResult<{
    orderNumber: string;
    totalAmountMad: number;
    itemsCount: number;
    paymentTerm: string;
    installmentPlanCode?: string;
    availableCreditRemaining: number;
  }>
> {
  return withSpan("action.submitB2bBulkOrder", async () => {
    try {
      const parsed = CreateB2bOrderSchema.safeParse(rawInput);
      if (!parsed.success) {
        return {
          success: false,
          error: parsed.error.issues[0]?.message || "Invalid B2B order payload",
        };
      }

      await ensureB2BSeedDataAction();

      const customer = await prisma.customer.findFirst({
        where: {
          OR: [{ id: parsed.data.customerId }, { customerCode: parsed.data.customerId }],
        },
      });

      if (!customer) {
        return { success: false, error: "B2B Customer account not found." };
      }

      const totalAmountMad = parsed.data.items.reduce(
        (sum, item) => sum + item.wholesalePrice * item.quantity,
        0
      );
      const totalUnits = parsed.data.items.reduce((sum, item) => sum + item.quantity, 0);

      // Verify Credit Limit if paymentTerm is not immediate CASH_ON_DELIVERY
      if (parsed.data.paymentTerm !== "CASH_ON_DELIVERY") {
        const creditCheck = await checkCreditLimit(customer.id, totalAmountMad);
        if (!creditCheck.success) {
          return { success: false, error: creditCheck.error };
        }
      }

      const orderNumber = `CMD-B2B-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

      let planCodeCreated: string | undefined;

      // If BNPL requested, create the installment plan
      if (
        parsed.data.paymentTerm === "BNPL_INSTALLMENTS_3M" ||
        parsed.data.paymentTerm === "BNPL_INSTALLMENTS_6M"
      ) {
        const months = parsed.data.paymentTerm === "BNPL_INSTALLMENTS_3M" ? 3 : 6;
        const planResult = await createInstallmentPlan(
          customer.id,
          totalAmountMad,
          months,
          orderNumber,
          `Commande B2B Gros #${orderNumber} (${totalUnits} pièces)`
        );

        if (planResult.success) {
          planCodeCreated = planResult.data.planCode;
        }
      }

      // Record in OmnichannelOrder for visibility
      try {
        await prisma.omnichannelOrder.create({
          data: {
            orderNumber,
            channel: "B2B_PORTAL",
            customerName: customer.companyName || customer.fullName || "Client B2B",
            customerPhone: customer.phone,
            branchCode: "HQ-B2B-WHOLESALE",
            itemsSummary: `${totalUnits} pcs (${parsed.data.items.map((i) => `${i.name} x${i.quantity}`).join(", ")})`,
            totalTtcMad: totalAmountMad,
            pdfReceiptHash: `SHA256-${orderNumber}-${totalAmountMad}`,
            ecomSyncStatus: "B2B_CONFIRMED",
          },
        });
      } catch {
        // Non-fatal
      }

      const updatedCustomer = await prisma.customer.findUnique({
        where: { id: customer.id },
        select: { creditLimit: true, currentDebt: true },
      });

      const availableCreditRemaining = updatedCustomer
        ? updatedCustomer.creditLimit - updatedCustomer.currentDebt
        : 0;

      revalidatePath("/portal");
      revalidatePath("/finance/installments");
      revalidatePath("/dashboard");

      return {
        success: true,
        data: {
          orderNumber,
          totalAmountMad,
          itemsCount: totalUnits,
          paymentTerm: parsed.data.paymentTerm,
          installmentPlanCode: planCodeCreated,
          availableCreditRemaining: Number(availableCreditRemaining.toFixed(2)),
        },
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error submitting B2B order";
      return { success: false, error: msg };
    }
  });
}

// ============================================================================
// 5. SEND WHATSAPP DUE DATE REMINDER
// ============================================================================

export async function sendWhatsAppPaymentReminderAction(
  rawInput: unknown
): Promise<ActionResult<{ sentToPhone: string; messagePreview: string }>> {
  return withSpan("action.sendWhatsAppPaymentReminder", async () => {
    try {
      const parsed = SendWhatsAppReminderSchema.safeParse(rawInput);
      if (!parsed.success) {
        return { success: false, error: "Invalid reminder parameters" };
      }

      const plan = await prisma.installmentPlan.findUnique({
        where: { id: parsed.data.planId },
        include: {
          customer: true,
          payments: {
            where: { status: { in: ["PENDING", "OVERDUE"] } },
            orderBy: { installmentNumber: "asc" },
            take: 1,
          },
        },
      });

      if (!plan || !plan.customer) {
        return { success: false, error: "Plan or customer not found" };
      }

      const nextPayment = plan.payments[0];
      const dueDateFormatted = nextPayment
        ? nextPayment.dueDate.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })
        : plan.nextDueDate.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
      const amountDue = nextPayment ? nextPayment.dueAmountMad : plan.monthlyPaymentMad;

      const messagePreview = `السلام عليكم ورحمة الله، زبوننا الكريم ${plan.customer.companyName}. تذكير ودي بأن القسط الشهري رقم (${plan.planCode}) بمبلغ ${amountDue.toLocaleString("fr-FR")} درهم يستحق بتاريخ ${dueDateFormatted}. نشكركم على وفائكم لشركة ملحفنة القابضة. / Rappel d'échéance BNPL ${amountDue} MAD au ${dueDateFormatted}.`;

      // Log in WhatsApp Webhook log
      try {
        await prisma.whatsAppWebhookLog.create({
          data: {
            senderPhone: plan.customer.phone,
            incomingMessage: `DISPATCH_PAYMENT_REMINDER: ${plan.planCode}`,
            replyMessage: messagePreview,
            commandType: "BNPL_DUE_REMINDER",
          },
        });
      } catch {
        // Non-fatal
      }

      return {
        success: true,
        data: {
          sentToPhone: plan.customer.phone,
          messagePreview,
        },
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to dispatch reminder";
      return { success: false, error: msg };
    }
  });
}

// ============================================================================
// 6. QUERY HELPERS: FETCH INSTALLMENTS & CUSTOMERS FOR ADMIN & PORTAL
// ============================================================================

export async function getB2BCustomersWithInstallmentsAction(): Promise<
  ActionResult<{
    customers: B2bCustomerWithPlans[];
  }>
> {
  return withSpan("action.getB2BCustomersWithInstallments", async () => {
    try {
      await ensureB2BSeedDataAction();

      const customers = await prisma.customer.findMany({
        where: { isActive: true },
        include: {
          installmentPlans: {
            include: {
              payments: {
                orderBy: { installmentNumber: "asc" },
              },
            },
            orderBy: { createdAt: "desc" },
          },
        },
        orderBy: { companyName: "asc" },
      });

      const formatted = customers.map((c) => {
        const availableCredit = Number((c.creditLimit - c.currentDebt).toFixed(2));
        const totalRemainingBnpl = c.installmentPlans
          .filter((p) => p.status !== "SETTLED")
          .reduce((sum, p) => sum + p.remainingAmountMad, 0);

        return {
          id: c.id,
          customerCode: c.customerCode || c.id,
          companyName: c.companyName || c.fullName,
          contactName: c.contactName || c.fullName,
          phone: c.phone,
          city: c.city,
          ice: c.ice,
          creditLimit: c.creditLimit,
          currentDebt: c.currentDebt,
          availableCredit,
          tier: c.tier,
          activePlansCount: c.installmentPlans.filter((p) => p.status !== "SETTLED").length,
          totalRemainingBnpl: Number(totalRemainingBnpl.toFixed(2)),
          installmentPlans: c.installmentPlans.map((p) => ({
            id: p.id,
            planCode: p.planCode,
            orderId: p.orderId,
            totalAmountMad: p.totalAmountMad,
            paidAmountMad: p.paidAmountMad,
            remainingAmountMad: p.remainingAmountMad,
            monthsCount: p.monthsCount,
            monthlyPaymentMad: p.monthlyPaymentMad,
            status: p.status,
            nextDueDate: p.nextDueDate.toISOString(),
            payments: p.payments.map((pmt) => ({
              id: pmt.id,
              paymentCode: pmt.paymentCode,
              installmentNumber: pmt.installmentNumber,
              dueAmountMad: pmt.dueAmountMad,
              paidAmountMad: pmt.paidAmountMad,
              dueDate: pmt.dueDate.toISOString(),
              paidAt: pmt.paidAt ? pmt.paidAt.toISOString() : null,
              status: pmt.status,
              paymentMethod: pmt.paymentMethod,
              referenceDoc: pmt.referenceDoc,
            })),
          })),
        };
      });

      return { success: true, data: { customers: formatted } };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error fetching B2B installment data";
      return { success: false, error: msg };
    }
  });
}

// ============================================================================
// 7. SEED DATA HELPER (Moroccan B2B Wholesalers & BNPL Plans)
// ============================================================================

export async function ensureB2BSeedDataAction(): Promise<{ seeded: boolean }> {
  try {
    const existingCount = await prisma.customer.count();
    if (existingCount > 0) {
      return { seeded: false };
    }

    const company = await prisma.company.findFirst({
      where: { code: "MLAHFNA-HQ" },
      select: { id: true },
    });
    const companyId = company?.id ?? null;

    // 1. Seed Moroccan B2B Wholesalers
    const c1 = await prisma.customer.create({
      data: {
        customerCode: "B2B-LAY-001",
        companyName: "Comptoir Textile du Sud S.A.R.L",
        contactName: "Moulay Ahmed Ould Rachid",
        ice: "001928374000082",
        phone: "+212661203040",
        email: "contact@textiledusud.ma",
        city: "Laâyoune",
        address: "Zone Industrielle Al Marsa, Lot 45",
        creditLimit: 250000.0,
        currentDebt: 84000.0,
        tier: "VIP_ROYAL",
        cgncAccountCode: "3421100",
        companyId,
      },
    });

    const c2 = await prisma.customer.create({
      data: {
        customerCode: "B2B-FES-002",
        companyName: "Tissus & Négoces Atlas Fès",
        contactName: "Haj Larbi El Fassi",
        ice: "002847591000031",
        phone: "+212661778899",
        email: "larbi@negocestextile.ma",
        city: "Fès",
        address: "Quartier Industriel Dokkarat, Rue 12",
        creditLimit: 150000.0,
        currentDebt: 36000.0,
        tier: "GOLD",
        cgncAccountCode: "3421200",
        companyId,
      },
    });

    await prisma.customer.create({
      data: {
        customerCode: "B2B-AGA-003",
        companyName: "Boutique Sahara Élégance Souss",
        contactName: "Lalla Malika Ait Hmad",
        ice: "003102948000015",
        phone: "+212661334455",
        email: "malika@sahara-elegance.ma",
        city: "Agadir",
        address: "Avenue Hassan II, Galerie Marchande N° 8",
        creditLimit: 120000.0,
        currentDebt: 0.0,
        tier: "SILVER",
        cgncAccountCode: "3421300",
        companyId,
      },
    });

    // 2. Seed Installment Plans
    const now = new Date();

    // Plan for Customer 1 (Laâyoune) - 3 Months
    await prisma.installmentPlan.create({
      data: {
        planCode: "BNPL-2026-0081",
        customerId: c1.id,
        orderId: "CMD-B2B-2026-9481",
        totalAmountMad: 84000.0,
        paidAmountMad: 28000.0,
        remainingAmountMad: 56000.0,
        monthsCount: 3,
        monthlyPaymentMad: 28000.0,
        status: "ON_TIME",
        nextDueDate: new Date(now.getFullYear(), now.getMonth() + 1, 1),
        notes: "Lot 120 Melfas Ghaz Ghlid & 50 Selham Muqam",
        payments: {
          create: [
            {
              paymentCode: "PAY-BNPL-0081-1",
              installmentNumber: 1,
              dueAmountMad: 28000.0,
              paidAmountMad: 28000.0,
              dueDate: new Date(now.getFullYear(), now.getMonth(), 1),
              paidAt: new Date(now.getFullYear(), now.getMonth(), 2),
              status: "PAID",
              paymentMethod: "VIREMENT_BANCAIRE_5141",
              referenceDoc: "VIR-ATTIJARI-89210",
              journalEntryNumber: "EC-ENC-5141-008101",
            },
            {
              paymentCode: "PAY-BNPL-0081-2",
              installmentNumber: 2,
              dueAmountMad: 28000.0,
              paidAmountMad: 0,
              dueDate: new Date(now.getFullYear(), now.getMonth() + 1, 1),
              status: "PENDING",
            },
            {
              paymentCode: "PAY-BNPL-0081-3",
              installmentNumber: 3,
              dueAmountMad: 28000.0,
              paidAmountMad: 0,
              dueDate: new Date(now.getFullYear(), now.getMonth() + 2, 1),
              status: "PENDING",
            },
          ],
        },
      },
    });

    // Plan for Customer 2 (Fès) - 6 Months
    await prisma.installmentPlan.create({
      data: {
        planCode: "BNPL-2026-0082",
        customerId: c2.id,
        orderId: "CMD-B2B-2026-9482",
        totalAmountMad: 36000.0,
        paidAmountMad: 12000.0,
        remainingAmountMad: 24000.0,
        monthsCount: 6,
        monthlyPaymentMad: 6000.0,
        status: "LATE",
        nextDueDate: new Date(now.getFullYear(), now.getMonth(), 15),
        notes: "60 Pièces Tissus Satin Royal & Al-Mehjer",
        payments: {
          create: [
            {
              paymentCode: "PAY-BNPL-0082-1",
              installmentNumber: 1,
              dueAmountMad: 6000.0,
              paidAmountMad: 6000.0,
              dueDate: new Date(now.getFullYear(), now.getMonth() - 2, 1),
              paidAt: new Date(now.getFullYear(), now.getMonth() - 2, 3),
              status: "PAID",
              paymentMethod: "EFFET_DE_COMMERCE",
              referenceDoc: "LCN-48910-FES",
            },
            {
              paymentCode: "PAY-BNPL-0082-2",
              installmentNumber: 2,
              dueAmountMad: 6000.0,
              paidAmountMad: 6000.0,
              dueDate: new Date(now.getFullYear(), now.getMonth() - 1, 1),
              paidAt: new Date(now.getFullYear(), now.getMonth() - 1, 5),
              status: "PAID",
              paymentMethod: "VIREMENT_BANCAIRE_5141",
              referenceDoc: "VIR-BP-77410",
            },
            {
              paymentCode: "PAY-BNPL-0082-3",
              installmentNumber: 3,
              dueAmountMad: 6000.0,
              paidAmountMad: 0,
              dueDate: new Date(now.getFullYear(), now.getMonth(), 1),
              status: "OVERDUE",
            },
            {
              paymentCode: "PAY-BNPL-0082-4",
              installmentNumber: 4,
              dueAmountMad: 6000.0,
              paidAmountMad: 0,
              dueDate: new Date(now.getFullYear(), now.getMonth() + 1, 1),
              status: "PENDING",
            },
            {
              paymentCode: "PAY-BNPL-0082-5",
              installmentNumber: 5,
              dueAmountMad: 6000.0,
              paidAmountMad: 0,
              dueDate: new Date(now.getFullYear(), now.getMonth() + 2, 1),
              status: "PENDING",
            },
            {
              paymentCode: "PAY-BNPL-0082-6",
              installmentNumber: 6,
              dueAmountMad: 6000.0,
              paidAmountMad: 0,
              dueDate: new Date(now.getFullYear(), now.getMonth() + 3, 1),
              status: "PENDING",
            },
          ],
        },
      },
    });

    return { seeded: true };
  } catch {
    return { seeded: false };
  }
}
