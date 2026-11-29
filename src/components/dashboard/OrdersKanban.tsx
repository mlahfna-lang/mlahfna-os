"use client";

import React from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  useDroppable,
  useDraggable,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import {
  Phone,
  MapPin,
  Truck,
  Merge,
  Eye,
} from "lucide-react";
import type { Order, MoroccanOrderStatus } from "@/types/orders";
import { AiRiskShield } from "@/components/dashboard/OrdersTable";

// ============================================================================
// KANBAN COLUMN DEFINITIONS
// ============================================================================

export type KanbanColumnId = "TO_CONFIRM" | "CONFIRMED" | "SHIPPED" | "DELIVERED";

export interface KanbanColumnConfig {
  id: KanbanColumnId;
  title: string;
  titleAr: string;
  badgeColor: string;
  accentBorder: string;
  targetStatus: MoroccanOrderStatus;
}

export const KANBAN_COLUMNS: KanbanColumnConfig[] = [
  {
    id: "TO_CONFIRM",
    title: "À Confirmer",
    titleAr: "في انتظار التأكيد",
    badgeColor: "bg-[#5483B3]/10 text-[#5483B3] border-[#5483B3]/30",
    accentBorder: "border-[#5483B3]/30",
    targetStatus: "En Cours",
  },
  {
    id: "CONFIRMED",
    title: "Confirmé & En Préparation",
    titleAr: "مؤكد وجاري التجهيز",
    badgeColor: "bg-[#5483B3]/10 text-[#5483B3] border-[#5483B3]/30",
    accentBorder: "border-[#5483B3]/30",
    targetStatus: "Payé",
  },
  {
    id: "SHIPPED",
    title: "Expédié (En Transit)",
    titleAr: "قيد الشحن والتوصيل",
    badgeColor: "bg-[#5483B3]/10 text-[#5483B3] border-[#5483B3]/30",
    accentBorder: "border-[#5483B3]/30",
    targetStatus: "Ramassé",
  },
  {
    id: "DELIVERED",
    title: "Livré & Encaissé",
    titleAr: "تم التسليم والتحصيل",
    badgeColor: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
    accentBorder: "border-emerald-500/30",
    targetStatus: "Livré",
  },
];

// Map an order's status to its corresponding Kanban column
export function mapOrderStatusToColumn(status: MoroccanOrderStatus): KanbanColumnId {
  switch (status) {
    case "Livré":
      return "DELIVERED";
    case "Ramassé":
      return "SHIPPED";
    case "Payé":
    case "Reporté aujourd'hui":
      return "CONFIRMED";
    case "En Cours":
    case "Reporté":
    case "Injoignable":
    case "Boite Vocal":
    case "Zone Non-couverte":
    case "Retourné":
    case "Refusé":
    case "Annulé":
    default:
      return "TO_CONFIRM";
  }
}

// ============================================================================
// DRAGGABLE ORDER CARD COMPONENT
// ============================================================================

interface DraggableOrderCardProps {
  order: Order;
  onSelectOrder: (order: Order) => void;
  onMergeOrders?: (primaryId: string, duplicateId: string) => void;
  duplicatePhoneMap: Record<string, string[]>;
}

function DraggableOrderCard({
  order,
  onSelectOrder,
  onMergeOrders,
  duplicatePhoneMap,
}: DraggableOrderCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: order.id,
    data: { order },
  });

  const duplicates = duplicatePhoneMap[order.phone] || [];
  const hasDuplicate = duplicates.length > 1;
  const otherDuplicateId = duplicates.find((id) => id !== order.id);

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.4 : 1,
    cursor: "grab",
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`group relative rounded-2xl border border-[#5483B3]/25 bg-[#021024]/85 p-3.5 shadow-lg backdrop-blur-md transition-all duration-200 hover:border-[#5483B3]/60 hover:shadow-2xl ${
        isDragging ? "ring-2 ring-[#5483B3] z-50 shadow-2xl" : ""
      }`}
    >
      {/* Top Header: ID & Price */}
      <div className="flex items-center justify-between text-xs font-mono">
        <span className="font-bold text-white tracking-wide">{order.id}</span>
        <span className="font-black text-[#5483B3] tabular-nums">
          {order.price.toLocaleString("fr-FR")} MAD
        </span>
      </div>

      {/* Customer Name & AI Risk Shield */}
      <div className="mt-2 flex items-center gap-2">
        <AiRiskShield
          returnRate={order.returnRate ?? order.risk.returnsCount * 10}
          riskScore={order.customerRiskScore ?? order.risk.scorePercent}
          returnsCount={order.risk.returnsCount}
        />
        <h4 className="truncate text-xs font-semibold text-white group-hover:text-[#5483B3] transition-colors">
          {order.customerName}
        </h4>
      </div>

      {/* City & Carrier */}
      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
        <span className="flex items-center gap-1 truncate">
          <MapPin className="h-3 w-3 text-[#5483B3] shrink-0" />
          <span className="truncate">{order.city}</span>
        </span>
        <span className="flex items-center gap-1 font-mono text-[10px] text-slate-500">
          <Truck className="h-3 w-3" />
          <span className="truncate">{order.carrier}</span>
        </span>
      </div>

      {/* Footer: Phone + Duplicate Merge Alert + Drawer Button */}
      <div className="mt-3 flex items-center justify-between border-t border-[#5483B3]/20 pt-2 text-[11px] font-mono text-[#7DA0CA]">
        <span className="flex items-center gap-1 text-[10px]">
          <Phone className="h-3 w-3 text-[#5483B3] shrink-0" />
          <span>{order.phone}</span>
        </span>

        <div className="flex items-center gap-1.5">
          {/* Smart Merge Button */}
          {hasDuplicate && otherDuplicateId && onMergeOrders && (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onMergeOrders(order.id, otherDuplicateId);
              }}
              title={`Numéro en double avec ${otherDuplicateId}. Fusionner ?`}
              className="flex items-center gap-1 rounded border border-[#EF4444]/40 bg-[#EF4444]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#EF4444] hover:bg-[#EF4444]/30 animate-pulse"
            >
              <Merge className="h-2.5 w-2.5" />
              <span>Fusionner</span>
            </button>
          )}

          {/* Quick Drawer View */}
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onSelectOrder(order)}
            title="Inspecter détails 360"
            className="rounded p-1 text-[#7DA0CA] hover:bg-white/10 hover:text-white"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// DROPPABLE KANBAN COLUMN COMPONENT
// ============================================================================

interface DroppableKanbanColumnProps {
  config: KanbanColumnConfig;
  orders: Order[];
  onSelectOrder: (order: Order) => void;
  onMergeOrders?: (primaryId: string, duplicateId: string) => void;
  duplicatePhoneMap: Record<string, string[]>;
}

function DroppableKanbanColumn({
  config,
  orders,
  onSelectOrder,
  onMergeOrders,
  duplicatePhoneMap,
}: DroppableKanbanColumnProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: config.id,
  });

  const totalAmount = orders.reduce((sum, o) => sum + o.price, 0);

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col rounded-3xl border bg-[#052659]/80 p-4 shadow-xl backdrop-blur-xl transition-all duration-200 ${
        isOver
          ? "border-[#5483B3] bg-[#052659]/95 ring-2 ring-[#5483B3]/30"
          : `${config.accentBorder}`
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#5483B3]/20">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-bold text-white tracking-wide">
              {config.title}
            </h3>
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-mono font-bold ${config.badgeColor}`}
            >
              {orders.length}
            </span>
          </div>
          <div className="text-[10px] text-[#7DA0CA] font-sans mt-0.5">
            {config.titleAr}
          </div>
        </div>

        <div className="text-right font-mono text-[11px] text-[#7DA0CA]">
          <span className="font-bold text-white tabular-nums">
            {totalAmount.toLocaleString("fr-FR")}
          </span>{" "}
          <span className="text-[9px]">MAD</span>
        </div>
      </div>

      {/* Cards Area */}
      <div className="mt-3 flex-1 space-y-2.5 overflow-y-auto min-h-[480px] max-h-[700px] pr-1">
        {orders.length === 0 ? (
          <div className="flex h-32 flex-col items-center justify-center rounded-2xl border border-dashed border-[#5483B3]/30 text-center p-3">
            <span className="text-[11px] text-[#7DA0CA] font-mono">
              Glissez une commande ici
            </span>
          </div>
        ) : (
          orders.map((order) => (
            <DraggableOrderCard
              key={order.id}
              order={order}
              onSelectOrder={onSelectOrder}
              onMergeOrders={onMergeOrders}
              duplicatePhoneMap={duplicatePhoneMap}
            />
          ))
        )}
      </div>
    </div>
  );
}

// ============================================================================
// MAIN ORDERS KANBAN COMPONENT
// ============================================================================

export interface OrdersKanbanProps {
  orders: Order[];
  onSelectOrder: (order: Order) => void;
  onUpdateStatus: (orderId: string, newStatus: MoroccanOrderStatus) => void;
  onMergeOrders?: (primaryId: string, duplicateId: string) => void;
  duplicatePhoneMap?: Record<string, string[]>;
}

export function OrdersKanban({
  orders,
  onSelectOrder,
  onUpdateStatus,
  onMergeOrders,
  duplicatePhoneMap = {},
}: OrdersKanbanProps) {
  // Setup pointer sensor with threshold so normal clicks aren't intercepted as drags
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  // Group orders into the 4 columns
  const ordersByColumn = React.useMemo(() => {
    const map: Record<KanbanColumnId, Order[]> = {
      TO_CONFIRM: [],
      CONFIRMED: [],
      SHIPPED: [],
      DELIVERED: [],
    };

    orders.forEach((order) => {
      const colId = mapOrderStatusToColumn(order.status);
      map[colId].push(order);
    });

    return map;
  }, [orders]);

  // Handle Drag & Drop End
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const orderId = active.id as string;
    const targetColumnId = over.id as KanbanColumnId;

    const columnConfig = KANBAN_COLUMNS.find((col) => col.id === targetColumnId);
    if (!columnConfig) return;

    const targetStatus = columnConfig.targetStatus;
    const currentOrder = orders.find((o) => o.id === orderId);

    if (currentOrder && currentOrder.status !== targetStatus) {
      onUpdateStatus(orderId, targetStatus);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        {KANBAN_COLUMNS.map((col) => (
          <DroppableKanbanColumn
            key={col.id}
            config={col}
            orders={ordersByColumn[col.id]}
            onSelectOrder={onSelectOrder}
            onMergeOrders={onMergeOrders}
            duplicatePhoneMap={duplicatePhoneMap}
          />
        ))}
      </div>
    </DndContext>
  );
}
