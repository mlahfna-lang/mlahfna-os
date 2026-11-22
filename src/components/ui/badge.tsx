import * as React from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "default"
  | "secondary"
  | "success"
  | "warning"
  | "destructive"
  | "outline";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const badgeVariants: Record<BadgeVariant, string> = {
  default: "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/35",
  secondary: "bg-white/[0.06] text-slate-200 border-white/15 backdrop-blur-md",
  success: "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/35",
  warning: "bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/35",
  destructive: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35",
  outline: "bg-transparent text-slate-200 border-white/20",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium font-mono tabular-nums transition-colors",
        badgeVariants[variant],
        className
      )}
      {...props}
    />
  );
}
