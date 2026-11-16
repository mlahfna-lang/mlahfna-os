import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { GAMIFICATION_INCENTIVES_DATA } from "@/lib/pillars-data";

export const metadata = {
  title: "Gamification & Performance Incentives | MLAHFNA OS",
  description: "Sales leaderboards, instant commission bonus payouts for top-performing tracking agents and retail sales reps.",
};

export default function GamificationPage() {
  return <PillarModuleView pillar={GAMIFICATION_INCENTIVES_DATA} />;
}
