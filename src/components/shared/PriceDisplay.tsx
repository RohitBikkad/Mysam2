import { calcDiscountPct, formatINR } from "@/lib/formatters";
import { cn } from "@/lib/utils";

export function PriceDisplay({
  price,
  mrp,
  size = "md",
  className,
}: {
  price: number;
  mrp?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const discount = mrp ? calcDiscountPct(mrp, price) : 0;
  return (
    <div className={cn("inline-flex flex-wrap items-baseline gap-1.5", className)}>
      <span
        className={cn(
          "font-bold text-[#262324]",
          size === "sm" && "text-sm",
          size === "md" && "text-base",
          size === "lg" && "text-xl"
        )}
      >
        {formatINR(price)}
      </span>
      {mrp && mrp > price && (
        <>
          <span className="text-xs text-stone-400 line-through">{formatINR(mrp)}</span>
          {discount > 0 && (
            <span className="rounded-md bg-[#F1F9E4] px-1.5 py-0.5 text-[10px] font-bold text-[#3F6B0B]">
              {discount}% OFF
            </span>
          )}
        </>
      )}
    </div>
  );
}

