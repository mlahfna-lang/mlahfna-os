import { InventoryManager } from "@/features/inventory/components/InventoryManager";

export const metadata = {
  title: "Inventory & Traditional Fabrics | MLAHFNA OS",
  description: "Mlahfa fabrics inventory, dimensions, wholesale rules, and multi-warehouse transfers.",
};

export default function InventoryPage() {
  return <InventoryManager />;
}
