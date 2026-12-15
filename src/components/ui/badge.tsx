import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "cyan" | "orange" | "green" | "muted" | "danger" | "outline";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const styles: Record<NonNullable<BadgeProps["variant"]>, string> = {
    default: "bg-[#373334] text-white",
    cyan: "bg-[#E6F8FD] text-[#005B75] border border-[#0FBAE5]/30",
    orange: "bg-[#FFF4E6] text-[#A84D00] border border-[#F89733]/40",
    green: "bg-[#F1F9E4] text-[#355A09] border border-[#93C849]/40",
    muted: "bg-stone-100 text-stone-700 border border-stone-200",
    danger: "bg-rose-50 text-rose-700 border border-rose-200",
    outline: "bg-white text-[#373334] border border-[#E8E2D9]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        styles[variant],
        className
      )}
      {...props}
    />
  );
}

