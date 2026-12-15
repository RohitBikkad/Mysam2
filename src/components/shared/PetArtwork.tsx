import { cn } from "@/lib/utils";

export function PetIllustration({
  species = "dog",
  className = "h-12 w-12",
}: {
  species?: "dog" | "cat" | "bird" | "fish" | "other";
  className?: string;
}) {
  const palette =
    species === "cat"
      ? { bg: "#E6F8FD", accent: "#007A9E", ear: "#0FBAE5" }
      : species === "bird"
      ? { bg: "#F1F9E4", accent: "#3F6B0B", ear: "#93C849" }
      : species === "fish"
      ? { bg: "#E6F8FD", accent: "#0FBAE5", ear: "#F89733" }
      : { bg: "#FFF4E6", accent: "#C25E00", ear: "#F89733" };

  return (
    <svg
      viewBox="0 0 64 64"
      className={cn("shrink-0 rounded-2xl", className)}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill={palette.bg} />
      {species === "fish" ? (
        <g>
          <path d="M16 32 C22 20, 42 20, 48 32 C42 44, 22 44, 16 32 Z" fill={palette.accent} />
          <path d="M46 32 L56 23 L54 32 L56 41 Z" fill={palette.ear} />
          <circle cx="25" cy="30" r="2.5" fill="#fff" />
          <circle cx="24.5" cy="30" r="1.2" fill="#262324" />
        </g>
      ) : species === "bird" ? (
        <g>
          <circle cx="32" cy="34" r="14" fill={palette.ear} />
          <path d="M44 31 L53 34 L44 37 Z" fill="#F89733" />
          <circle cx="37" cy="30" r="2.2" fill="#262324" />
          <path d="M22 36 Q28 42 35 37" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </g>
      ) : species === "cat" ? (
        <g>
          <path d="M18 28 L20 14 L30 22 Z" fill={palette.ear} />
          <path d="M46 28 L44 14 L34 22 Z" fill={palette.ear} />
          <circle cx="32" cy="35" r="15" fill={palette.accent} />
          <circle cx="26" cy="33" r="2.2" fill="#fff" />
          <circle cx="38" cy="33" r="2.2" fill="#fff" />
          <polygon points="32,37 29.5,40 34.5,40" fill="#F89733" />
          <path d="M14 35 L22 36 M14 39 L22 38 M50 35 L42 36 M50 39 L42 38" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <ellipse cx="18" cy="31" rx="6" ry="12" transform="rotate(15 18 31)" fill={palette.ear} />
          <ellipse cx="46" cy="31" rx="6" ry="12" transform="rotate(-15 46 31)" fill={palette.ear} />
          <circle cx="32" cy="34" r="15" fill={palette.accent} />
          <circle cx="26" cy="31" r="2.2" fill="#fff" />
          <circle cx="38" cy="31" r="2.2" fill="#fff" />
          <ellipse cx="32" cy="37" rx="4" ry="3" fill="#262324" />
          <path d="M28 42 Q32 45 36 42" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E8E2D9] bg-[#FFFDF9] p-8 text-center">
      <PetIllustration species="dog" className="mb-3 h-14 w-14" />
      <h4 className="text-base font-semibold text-[#262324]">{title}</h4>
      <p className="mt-1 max-w-sm text-xs text-stone-600">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

