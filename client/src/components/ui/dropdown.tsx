import * as DropdownPrimitive from "@radix-ui/react-dropdown-menu";
import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export const Dropdown = DropdownPrimitive.Root;
export const DropdownTrigger = DropdownPrimitive.Trigger;
export const DropdownContent = ({ children }: { children: ReactNode }) => (
  <DropdownPrimitive.Portal>
    <DropdownPrimitive.Content
      sideOffset={6}
      className="z-50 flex min-w-44 flex-col items-stretch rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
    >
      {children}
    </DropdownPrimitive.Content>
  </DropdownPrimitive.Portal>
);
export const DropdownItem = ({
  children,
  onSelect,
  destructive = false,
  asChild = false,
}: {
  children: ReactNode;
  onSelect?: () => void;
  destructive?: boolean;
  asChild?: boolean;
}) => (
  <DropdownPrimitive.Item
    asChild={asChild}
    onSelect={onSelect}
    className={cn(
      "block w-full cursor-pointer rounded-md px-3 py-2 text-left text-sm outline-none focus:bg-slate-100",
      destructive ? "text-red-600 focus:bg-red-50" : "text-slate-700",
    )}
  >
    {children}
  </DropdownPrimitive.Item>
);
