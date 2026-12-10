import { AlertCircle, Inbox, LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./button";

export const LoadingSkeleton = ({ className = "" }: { className?: string }) => (
  <div
    aria-label="Loading"
    className={`animate-pulse rounded-lg bg-slate-200 ${className}`}
  />
);
export const EmptyState = ({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
    <Inbox className="mb-4 text-slate-400" size={28} />
    <h3 className="font-bold text-slate-900">{title}</h3>
    <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>
    {action ? <div className="mt-5">{action}</div> : null}
  </div>
);
export const ErrorState = ({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) => (
  <div
    role="alert"
    className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 px-6 py-14 text-center"
  >
    <AlertCircle className="mb-4 text-red-500" size={28} />
    <h3 className="font-bold text-red-900">Something went wrong</h3>
    <p className="mt-1 text-sm text-red-700">{message}</p>
    {onRetry ? (
      <Button className="mt-5" variant="secondary" onClick={onRetry}>
        Try again
      </Button>
    ) : null}
  </div>
);
export const LoadingState = () => (
  <div className="flex items-center justify-center py-12 text-sm text-slate-500">
    <LoaderCircle className="mr-2 animate-spin" size={18} />
    Loading…
  </div>
);
export const ConfirmDialog = ({
  open,
  title,
  description,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  onConfirm: () => void;
  onCancel: () => void;
}) =>
  open ? (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
      >
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        <p className="mt-2 text-sm text-slate-500">{description}</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            Confirm
          </Button>
        </div>
      </div>
    </div>
  ) : null;
