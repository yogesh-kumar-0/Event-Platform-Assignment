import * as ToastPrimitive from "@radix-ui/react-toast";
import { X } from "lucide-react";
import type { ReactNode } from "react";

export const ToastProvider = ({ children }: { children: ReactNode }) => (
  <ToastPrimitive.Provider swipeDirection="right">
    {children}
    <ToastPrimitive.Viewport className="fixed bottom-4 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 outline-none" />
  </ToastPrimitive.Provider>
);
export const Toast = ({
  title,
  description,
  open,
  onOpenChange,
}: {
  title: string;
  description?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => (
  <ToastPrimitive.Root
    open={open}
    onOpenChange={onOpenChange}
    className="relative rounded-lg border border-slate-200 bg-white p-4 pr-10 shadow-lg"
  >
    <ToastPrimitive.Title className="text-sm font-bold text-slate-900">
      {title}
    </ToastPrimitive.Title>
    {description ? (
      <ToastPrimitive.Description className="mt-1 text-sm text-slate-500">
        {description}
      </ToastPrimitive.Description>
    ) : null}
    <ToastPrimitive.Close
      className="absolute right-3 top-3 text-slate-400"
      aria-label="Close notification"
    >
      <X size={16} />
    </ToastPrimitive.Close>
  </ToastPrimitive.Root>
);
