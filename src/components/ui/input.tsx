import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "min-h-[44px] w-full rounded-xl border border-[#E8E2D9] bg-white px-3.5 py-2 text-sm text-[#262324] placeholder:text-stone-400 focus:border-[#007A9E] focus:outline-none focus:ring-2 focus:ring-[#0FBAE5]/25 disabled:bg-stone-50",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "min-h-[92px] w-full rounded-xl border border-[#E8E2D9] bg-white px-3.5 py-2.5 text-sm text-[#262324] placeholder:text-stone-400 focus:border-[#007A9E] focus:outline-none focus:ring-2 focus:ring-[#0FBAE5]/25",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "min-h-[44px] w-full rounded-xl border border-[#E8E2D9] bg-white px-3 py-2 text-sm text-[#262324] focus:border-[#007A9E] focus:outline-none focus:ring-2 focus:ring-[#0FBAE5]/25",
      className
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";

