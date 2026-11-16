import { AutomationEngine } from "@/features/automation/components/AutomationEngine";

export const metadata = {
  title: "n8n Automation & Webhooks | MLAHFNA OS",
  description: "WhatsApp API bot flows, automated WebP image processing pipeline, and webhook status monitors.",
};

export default function AutomationPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-white">n8n Automation, WhatsApp &amp; Image Pipelines</h1>
        <p className="text-sm text-gray-400">
          Event-driven orchestrations • Meta WhatsApp Cloud API order confirmation • WebP automated SKU processing
        </p>
      </div>
      <AutomationEngine />
    </div>
  );
}
