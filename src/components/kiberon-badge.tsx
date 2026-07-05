import { cn } from "@/lib/utils";

export function KiberonBadge({
  amount,
  className,
  size = "md",
}: {
  amount: number;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-kiberon/15 font-semibold text-kiberon ring-1 ring-inset ring-kiberon/30",
        size === "sm" && "px-2 py-0.5 text-xs",
        size === "md" && "px-3 py-1 text-sm",
        size === "lg" && "px-4 py-1.5 text-base",
        className,
      )}
    >
      <span aria-hidden>🪙</span>
      {amount.toLocaleString("uz-UZ")}
    </span>
  );
}
