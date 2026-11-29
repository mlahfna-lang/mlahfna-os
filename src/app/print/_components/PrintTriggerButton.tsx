"use client";

import * as React from "react";
import { Printer } from "lucide-react";

export interface PrintTriggerButtonProps {
  label?: string;
  className?: string;
}

export function PrintTriggerButton({
  label = "طباعة / Imprimer",
  className,
}: PrintTriggerButtonProps) {
  const handlePrint = React.useCallback(() => {
    window.print();
  }, []);

  return (
    <button
      type="button"
      onClick={handlePrint}
      className={
        className ??
        "print:hidden inline-flex items-center gap-2 rounded-xl bg-[#5483B3] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-rose-950/40 transition-colors hover:bg-[#052659]"
      }
    >
      <Printer className="h-4 w-4" />
      <span>{label}</span>
    </button>
  );
}
