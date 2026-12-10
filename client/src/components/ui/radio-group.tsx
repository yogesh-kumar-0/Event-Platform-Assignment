import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { Circle } from "lucide-react";
import { cn } from "../../lib/utils";

export const RadioGroup = RadioGroupPrimitive.Root;
export const RadioItem = ({ value, id }: { value: string; id: string }) => (
  <RadioGroupPrimitive.Item
    value={value}
    id={id}
    className={cn(
      "flex h-4 w-4 items-center justify-center rounded-full border border-slate-300 bg-white text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600",
    )}
  >
    <RadioGroupPrimitive.Indicator>
      <Circle size={8} fill="currentColor" />
    </RadioGroupPrimitive.Indicator>
  </RadioGroupPrimitive.Item>
);
