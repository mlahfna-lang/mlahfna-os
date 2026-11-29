import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  BiAdvisorPayloadSchema,
  BiAdvisorRequestSchema,
  BiDecisionMutationSchema,
  BiTimeframeSchema,
  type BiAdvisorPayload,
  type BiAdvisorResponse,
  type CompactAiSummaryPayload,
} from "@/features/bi/schemas";
import {
  buildCompactAiSummaryPayload,
  generateDeterministicBiAdvice,
  getRealTimeBiSnapshot,
} from "@/features/bi/bi-analytics-service";

const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1]?.trim() ?? trimmed;
  return JSON.parse(candidate);
}

async function callExternalBiAdvisor(
  compact: CompactAiSummaryPayload
): Promise<{ payload: BiAdvisorPayload; provider: "OPENAI" | "GEMINI" } | null> {
  const systemPrompt = [
    "You are the Chief Business Intelligence & Financial AI Advisor for MLAHFNA SARL AU (Morocco, currency MAD).",
    "Analyze the compact real-time JSON metrics and return ONLY valid JSON matching this exact schema:",
    "{",
    '  "executiveSummary": "Concise Arabic executive summary citing real MAD figures",',
    '  "decisions": [',
    "    {",
    '      "id": "unique-stable-slug",',
    '      "priority": "CRITICAL" | "HIGH" | "OPPORTUNITY",',
    '      "category": "ADS" | "LOGISTICS" | "CASHFLOW" | "INVENTORY",',
    '      "title": "Short decisive Arabic title",',
    '      "diagnosis": "Exact Arabic diagnosis citing real numbers and percentages from the JSON",',
    '      "actionSteps": ["Step 1 in Arabic", "Step 2 in Arabic", "Step 3 in Arabic"],',
    '      "expectedFinancialImpactMad": 25000,',
    '      "confidencePct": 90,',
    '      "status": "PENDING"',
    "    }",
    "  ]",
    "}",
    "Produce 3 to 5 high-impact decisions covering Cashflow, Logistics, Ads/SKU Margin, and Inventory. Distinguish strictly between Projected Profit and Realized Bank Cash Profit.",
  ].join("\n");

  const userPrompt = `LIVE_BI_METRICS_JSON:\n${JSON.stringify(compact)}`;

  // 1. Try OpenAI if server key is configured
  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_BI_MODEL ?? "gpt-4o-mini",
          temperature: 0.2,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
        signal: AbortSignal.timeout(15000),
      });

      if (res.ok) {
        const body = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const content = body.choices?.[0]?.message?.content;
        if (content) {
          const parsed = BiAdvisorPayloadSchema.safeParse(extractJsonObject(content));
          if (parsed.success) {
            return { payload: parsed.data, provider: "OPENAI" };
          }
        }
      }
    } catch {
      // Fallback to Gemini or deterministic engine
    }
  }

  // 2. Try Gemini if server key is configured
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const model = process.env.GEMINI_BI_MODEL ?? "gemini-2.0-flash";
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
              },
            ],
            generationConfig: {
              temperature: 0.2,
              responseMimeType: "application/json",
            },
          }),
          signal: AbortSignal.timeout(15000),
        }
      );

      if (res.ok) {
        const body = (await res.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
          }>;
        };
        const content = body.candidates?.[0]?.content?.parts?.[0]?.text;
        if (content) {
          const parsed = BiAdvisorPayloadSchema.safeParse(extractJsonObject(content));
          if (parsed.success) {
            return { payload: parsed.data, provider: "GEMINI" };
          }
        }
      }
    } catch {
      // Fallback to deterministic engine
    }
  }

  return null;
}

async function answerFollowUpQuestion(
  compact: CompactAiSummaryPayload,
  question: { decisionId: string; decisionTitle: string; message: string }
): Promise<{ reply: string; provider: "OPENAI" | "GEMINI" | "DETERMINISTIC_ENGINE" }> {
  const prompt = [
    "أنت المستشار المالي والتنفيذي الذكي لمجموعة ملحفنا القابضة (MLAHFNA OS - المغرب).",
    `القرار قيد النقاش: ${question.decisionTitle} (${question.decisionId}).`,
    `سؤال المدير: ${question.message}`,
    `المؤشرات الحية (JSON): ${JSON.stringify(compact)}`,
    "أجب بالعربية بشكل تنفيذي مختصر ودقيق مدعوم بالأرقام الحقيقية بالدرهم المغربي (MAD) مع خطوة عملية فورية.",
  ].join("\n");

  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_BI_MODEL ?? "gpt-4o-mini",
          temperature: 0.3,
          messages: [{ role: "user", content: prompt }],
        }),
        signal: AbortSignal.timeout(12000),
      });
      if (res.ok) {
        const body = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const text = body.choices?.[0]?.message?.content?.trim();
        if (text) return { reply: text, provider: "OPENAI" };
      }
    } catch {
      // fallback below
    }
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const model = process.env.GEMINI_BI_MODEL ?? "gemini-2.0-flash";
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
          }),
          signal: AbortSignal.timeout(12000),
        }
      );
      if (res.ok) {
        const body = (await res.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
          }>;
        };
        const text = body.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) return { reply: text, provider: "GEMINI" };
      }
    } catch {
      // fallback below
    }
  }

  return {
    provider: "DETERMINISTIC_ENGINE",
    reply: `بخصوص "${question.decisionTitle}": تشير البيانات الحية إلى ربح نقدي محقق فعلياً في البنك قدره ${compact.realizedBankCashProfitMad.toLocaleString("fr-MA")} MAD مقابل ${compact.pendingCarrierCashMad.toLocaleString("fr-MA")} MAD معلقة لدى شركات الشحن، ونسبة تسليم ${compact.deliveryRatePct}% (بعائد ROAS ${compact.roas}x). التوصية الفورية: تطبيق القرار تدريجياً خلال 48 ساعة مع مراقبة تأثيره المباشر على التدفق النقدي البنكي ومعدل الإرجاع في الجهات الأبطأ.`,
  };
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const parsedTimeframe = BiTimeframeSchema.safeParse(
      url.searchParams.get("timeframe") ?? "30d"
    );
    const timeframe = parsedTimeframe.success ? parsedTimeframe.data : "30d";
    const snapshot = await getRealTimeBiSnapshot(timeframe);

    return NextResponse.json({
      success: true,
      data: snapshot,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "تعذر تحميل بيانات ذكاء الأعمال الحية." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body: unknown = await req.json().catch(() => ({}));
    const parsed = BiAdvisorRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "بيانات طلب المستشار الذكي غير صالحة.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { timeframe, forceRefresh, followUpQuestion } = parsed.data;
    const snapshot = await getRealTimeBiSnapshot(timeframe);
    const compact = buildCompactAiSummaryPayload(snapshot);

    // Interactive follow-up discussion about a specific decision card
    if (followUpQuestion) {
      const answer = await answerFollowUpQuestion(compact, followUpQuestion);
      return NextResponse.json({
        success: true,
        data: {
          decisionId: followUpQuestion.decisionId,
          reply: answer.reply,
          provider: answer.provider,
          answeredAtIso: new Date().toISOString(),
        },
      });
    }

    const cacheKey = `bi-advisor:${timeframe}`;
    const now = Date.now();

    // 1. Check 6-Hour Database Cache unless forceRefresh is requested
    if (!forceRefresh) {
      try {
        const cached = await prisma.auditLog.findFirst({
          where: {
            entity: "BI_AI_ADVISOR_CACHE",
            entityId: cacheKey,
          },
          orderBy: { createdAt: "desc" },
          select: {
            details: true,
            createdAt: true,
          },
        });

        if (cached && now - cached.createdAt.getTime() < CACHE_TTL_MS) {
          const cachedObj = cached.details as {
            payload?: unknown;
            provider?: "OPENAI" | "GEMINI" | "DETERMINISTIC_ENGINE";
          } | null;
          const validatedPayload = BiAdvisorPayloadSchema.safeParse(
            cachedObj?.payload
          );

          if (validatedPayload.success) {
            const response: BiAdvisorResponse = {
              executiveSummary: validatedPayload.data.executiveSummary,
              decisions: validatedPayload.data.decisions.map((d) => ({
                ...d,
                status: snapshot.decisionStatuses[d.id] ?? d.status,
              })),
              generatedAtIso: cached.createdAt.toISOString(),
              nextAutoRefreshIso: new Date(
                cached.createdAt.getTime() + CACHE_TTL_MS
              ).toISOString(),
              cacheHit: true,
              provider: cachedObj?.provider ?? "DETERMINISTIC_ENGINE",
              timeframe,
            };

            return NextResponse.json({ success: true, data: response });
          }
        }
      } catch {
        // Proceed to fresh generation if cache table read fails
      }
    }

    // 2. Generate fresh AI Executive Analysis (Server-Side Only)
    const external = await callExternalBiAdvisor(compact);
    const payload: BiAdvisorPayload =
      external?.payload ?? generateDeterministicBiAdvice(compact);
    const provider: BiAdvisorResponse["provider"] =
      external?.provider ?? "DETERMINISTIC_ENGINE";

    const validatedFinal = BiAdvisorPayloadSchema.safeParse(payload);
    const safePayload = validatedFinal.success
      ? validatedFinal.data
      : generateDeterministicBiAdvice(compact);

    const generatedAt = new Date();
    const nextAutoRefresh = new Date(generatedAt.getTime() + CACHE_TTL_MS);

    // 3. Persist validated analysis to PostgreSQL Cache
    try {
      await prisma.auditLog.create({
        data: {
          action: "BI_AI_ADVISOR_SNAPSHOT",
          entity: "BI_AI_ADVISOR_CACHE",
          entityId: cacheKey,
          details: {
            timeframe,
            provider,
            payload: safePayload,
          },
        },
      });
    } catch {
      // Non-fatal if DB write is unavailable
    }

    const response: BiAdvisorResponse = {
      executiveSummary: safePayload.executiveSummary,
      decisions: safePayload.decisions.map((d) => ({
        ...d,
        status: snapshot.decisionStatuses[d.id] ?? d.status,
      })),
      generatedAtIso: generatedAt.toISOString(),
      nextAutoRefreshIso: nextAutoRefresh.toISOString(),
      cacheHit: false,
      provider,
      timeframe,
    };

    return NextResponse.json({
      success: true,
      data: response,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "حدث خطأ غير متوقع في محرك القرارات الذكي.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body: unknown = await req.json().catch(() => ({}));
    const parsed = BiDecisionMutationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "بيانات تحديث حالة القرار غير صالحة.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { decisionId, status, note } = parsed.data;

    try {
      await prisma.auditLog.create({
        data: {
          action: "BI_AI_DECISION_UPDATE",
          entity: "BI_AI_DECISION_STATE",
          entityId: decisionId,
          details: {
            decisionId,
            status,
            note: note ?? null,
            updatedAtIso: new Date().toISOString(),
          },
        },
      });
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: "تعذر حفظ حالة القرار في قاعدة البيانات.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        decisionId,
        status,
        persistedAtIso: new Date().toISOString(),
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "تعذر معالجة طلب تحديث القرار." },
      { status: 500 }
    );
  }
}
