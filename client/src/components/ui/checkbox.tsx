import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";
import { cn } from "../../lib/utils";

export const Checkbox = ({
  checked,
  onCheckedChange,
  id,
  disabled,
}: {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  id?: string;
  disabled?: boolean;
}) => (
  <CheckboxPrimitive.Root
    id={id}
    checked={checked}
    disabled={disabled}
    onCheckedChange={(value) => onCheckedChange?.(value === true)}
    className={cn(
      "flex h-4 w-4 items-center justify-center rounded border border-slate-300 bg-white text-white data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600",
      disabled && "cursor-not-allowed opacity-50",
    )}
  >
    <CheckboxPrimitive.Indicator>
      <Check size={12} strokeWidth={3} />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
);
