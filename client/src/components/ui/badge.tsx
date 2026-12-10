import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export const Badge = ({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "blue" | "green" | "amber" | "red";
  className?: string;
}) => (
  <span
    className={cn(
      "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
      {
        "bg-slate-100 text-slate-600": tone === "neutral",
        "bg-blue-50 text-blue-700": tone === "blue",
        "bg-emerald-50 text-emerald-700": tone === "green",
        "bg-amber-50 text-amber-700": tone === "amber",
        "bg-red-50 text-red-700": tone === "red",
      },
      className,
    )}
  >
    {children}
  </span>
);
