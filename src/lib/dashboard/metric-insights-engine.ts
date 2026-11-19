import type { UnifiedMetricReportData } from "@/components/dashboard/DashboardMetricReportModal";

function parseNumeric(raw: string): number {
  const cleaned = raw.replace(/[^0-9.-]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function formatNum(n: number): string {
  return Number.isInteger(n)
    ? n.toLocaleString("en-US")
    : n.toLocaleString("en-US", { maximumFractionDigits: 1 });
}

export interface ComputedMetricInsights {
  justifications: string[];
  actionableStep: string;
}

/**
 * Compute concrete, quantitative justifications and a time-aware operational action
 * directly from a metric's segments, geography, sparkline velocity, and target gap.
 */
export function computeMetricInsights(
  report: UnifiedMetricReportData,
  exactTimestamp?: string
): ComputedMetricInsights {
  const justifications: string[] = [];
  const unit = report.currency ? ` ${report.currency}` : "";

  // 1. Segment Composition, Top vs Second Spread & Concentration Ratio
  if (report.segments.length > 0) {
    const parsedSegs = report.segments
      .map((s) => ({
        label: s.nameAr ?? s.name,
        rawVal: s.value,
        num: parseNumeric(s.value),
        badge: s.badge,
      }))
      .sort((a, b) => b.num - a.num);

    const segTotal = parsedSegs.reduce((acc, s) => acc + Math.max(0, s.num), 0);
    const top = parsedSegs[0];
    const second = parsedSegs[1];

    if (segTotal > 0 && top.num > 0) {
      const topShare = ((top.num / segTotal) * 100).toFixed(1);
      if (second && second.num > 0) {
        const secondShare = ((second.num / segTotal) * 100).toFixed(1);
        const spread = top.num - second.num;
        justifications.push(
          `تركيب الشرائح (إجمالي ${formatNum(segTotal)}${unit}): يتصدر "${top.label}" بـ ${top.rawVal} (${topShare}%)، يليه "${second.label}" بـ ${second.rawVal} (${secondShare}%) بفارق ${formatNum(spread)}${unit}.`
        );
      } else {
        justifications.push(
          `تركيب الشرائح: يستحوذ "${top.label}" على ${topShare}% (${top.rawVal}) من إجمالي ${formatNum(segTotal)}${unit}.`
        );
      }

      if (Number(topShare) >= 45) {
        const rest = Math.max(0, segTotal - top.num);
        justifications.push(
          `تنبيه تركز (${topShare}%): أكثر من ${Number(topShare) >= 50 ? "نصف" : "45% من"} القيمة مركّز في "${top.label}" مقابل ${formatNum(rest)}${unit} موزعة على باقي الشرائح.`
        );
      }
    } else {
      justifications.push(
        `المحرك الرئيسي للشرائح: "${top.label}" بقيمة ${top.rawVal} (${top.badge}).`
      );
    }
  }

  // 2. Geographic / Line Spread (Top vs Lagging)
  if (report.geography.length >= 2) {
    const sortedGeo = [...report.geography].sort(
      (a, b) => (b.numericAmount ?? 0) - (a.numericAmount ?? 0)
    );
    const geoTotal = sortedGeo.reduce(
      (acc, g) => acc + Math.max(0, g.numericAmount ?? 0),
      0
    );
    const topGeo = sortedGeo[0];
    const lagGeo = sortedGeo[sortedGeo.length - 1];
    const topNum = topGeo.numericAmount ?? 0;
    const lagNum = lagGeo.numericAmount ?? 0;

    if (geoTotal > 0) {
      const topPct = ((topNum / geoTotal) * 100).toFixed(1);
      const lagPct = ((lagNum / geoTotal) * 100).toFixed(1);
      const geoSpread = topNum - lagNum;
      justifications.push(
        `التوزيع الميداني: أعلى تركّز في "${topGeo.label}" بحصة ${topPct}% (${topGeo.amount}) مقابل ${lagPct}% في "${lagGeo.label}" (${lagGeo.amount})، بفارق ${formatNum(geoSpread)}${unit}.`
      );
    }
  } else if (report.geography.length === 1) {
    justifications.push(
      `النطاق المسجل: "${report.geography[0].label}" بقيمة ${report.geography[0].amount}.`
    );
  }

  // 3. Sparkline Velocity & Latest Period Acceleration
  if (report.sparkline && report.sparkline.length >= 2) {
    const pts = report.sparkline;
    const first = pts[0];
    const prev = pts[pts.length - 2];
    const last = pts[pts.length - 1];
    const totalDelta = Number((last.value - first.value).toFixed(2));
    const latestStep = Number((last.value - prev.value).toFixed(2));
    const avgStep = Number((totalDelta / (pts.length - 1)).toFixed(2));
    const pct =
      first.value !== 0
        ? (((last.value - first.value) / Math.abs(first.value)) * 100).toFixed(1)
        : "0.0";

    justifications.push(
      `الديناميكية الزمنية (${first.period} ➔ ${last.period}): تغيّر إجمالي ${
        totalDelta >= 0 ? `+${formatNum(totalDelta)}` : formatNum(totalDelta)
      }${unit} (${totalDelta >= 0 ? `+${pct}%` : `${pct}%`}) بمعدل ${
        avgStep >= 0 ? `+${formatNum(avgStep)}` : formatNum(avgStep)
      }${unit}/فترة، وآخر قفزة (${prev.period} ➔ ${last.period}) بلغت ${
        latestStep >= 0 ? `+${formatNum(latestStep)}` : formatNum(latestStep)
      }${unit}.`
    );
  }

  // 4. Target Gap / Cost Reduction Math
  const deltaGoal = Number((report.goalPercent - 100).toFixed(1));
  if (report.tone === "red") {
    const topNum = report.segments[0]
      ? parseNumeric(report.segments[0].value)
      : parseNumeric(report.value);
    const save10 = Math.round(topNum * 0.1);
    justifications.push(
      `أثر التكلفة / المخاطر (حالة حمراء): نسبة التحقيق ${report.achievementRate}؛ خفض البند الأعلى "${
        report.segments[0]?.nameAr ?? report.segments[0]?.name ?? report.titleAr
      }" بنسبة 10% يحقق وفراً فورياً بقيمة ${formatNum(save10)}${unit}.`
    );
  } else {
    justifications.push(
      `مقارنة المستهدف (100%): نسبة التحقيق الحالية ${report.achievementRate} (${
        deltaGoal >= 0 ? `فائض +${deltaGoal}%` : `فجوة متبقية ${deltaGoal}%`
      }).`
    );
  }

  // 5. Time-Aware Actionable Next Step
  const stampNote = exactTimestamp ? ` (مرصود عند ${exactTimestamp})` : "";
  const topSeg = report.segments[0];
  const lagGeo =
    report.geography.length > 1
      ? [...report.geography].sort(
          (a, b) => (a.numericAmount ?? 0) - (b.numericAmount ?? 0)
        )[0]
      : null;

  let actionableStep = "";
  if (report.tone === "red") {
    const targetName = topSeg?.nameAr ?? topSeg?.name ?? report.titleAr;
    const tenPct = topSeg ? formatNum(Math.round(parseNumeric(topSeg.value) * 0.1)) : "";
    actionableStep = `أولوية عاجلة${stampNote}: تدقيق "${targetName}" (${
      topSeg?.value ?? report.value
    }) واستهداف تقليص 10% (${tenPct}${unit})${
      lagGeo ? ` مع معالجة "${lagGeo.label}" (${lagGeo.amount})` : ""
    } قبل إغلاق 00:00.`;
  } else if (report.tone === "amber") {
    actionableStep = `تحسين مرحلي${stampNote}: سد الفجوة المتبقية (${Math.abs(
      deltaGoal
    )}%) عبر تكثيف المتابعة على "${
      lagGeo?.label ?? topSeg?.nameAr ?? report.titleAr
    }" (${lagGeo?.amount ?? topSeg?.value ?? report.value}) قبل تصفير اليوم.`;
  } else {
    actionableStep = `تحسين السيولة والتوازن${stampNote}: إعادة موازنة التركز في "${
      topSeg?.nameAr ?? topSeg?.name ?? report.titleAr
    }" (${topSeg?.value ?? report.value})${
      lagGeo ? ` ودعم "${lagGeo.label}" (${lagGeo.amount})` : ""
    } للحفاظ على الفائض حتى إغلاق 00:00.`;
  }

  return { justifications, actionableStep };
}
