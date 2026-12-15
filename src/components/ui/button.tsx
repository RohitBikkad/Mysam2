import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "orange";
  size?: "sm" | "md" | "lg" | "icon";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[#007A9E] text-white hover:bg-[#006380] shadow-sm focus-visible:ring-[#0FBAE5]",
      orange:
        "bg-[#F89733] text-[#262324] font-semibold hover:bg-[#e8851d] shadow-sm focus-visible:ring-[#F89733]",
      secondary:
        "bg-[#E6F8FD] text-[#005B75] hover:bg-[#d2f2fc] focus-visible:ring-[#0FBAE5]",
      outline:
        "border border-[#E8E2D9] bg-white text-[#262324] hover:bg-[#FFF4E6]/60 focus-visible:ring-[#007A9E]",
      ghost:
        "text-[#373334] hover:bg-stone-100 focus-visible:ring-[#007A9E]",
      danger:
        "bg-rose-600 text-white hover:bg-rose-700 shadow-sm focus-visible:ring-rose-500",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "min-h-[38px] px-3 py-1.5 text-xs rounded-xl",
      md: "min-h-[44px] px-4 py-2.5 text-sm rounded-xl",
      lg: "min-h-[48px] px-6 py-3 text-base rounded-2xl",
      icon: "min-h-[44px] min-w-[44px] p-2 rounded-xl",
    };

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.99]",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

