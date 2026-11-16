import { PredictiveAiCopilot } from "@/features/predictive/components/PredictiveAiCopilot";

export const metadata = {
  title: "AI Predictive Engine & What-If Simulator | MLAHFNA OS",
  description: "Dynamic ad budget simulator, seasonal demand forecasting for Ramadan surges, and ROAS drop anomaly detection.",
};

export default function PredictivePage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-white">AI Predictive Engine &amp; What-If Simulator</h1>
        <p className="text-sm text-gray-400">
          Media budget allocation • Real-time ROAS &amp; Net Profit simulator • Ramadan demand forecasting
        </p>
      </div>
      <PredictiveAiCopilot />
    </div>
  );
}
