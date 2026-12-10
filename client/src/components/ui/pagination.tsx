import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./button";

export const Pagination = ({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}) => (
  <div className="flex items-center justify-between gap-3 text-sm text-slate-500">
    <span>
      Page {page} of {pages}
    </span>
    <div className="flex gap-2">
      <Button
        size="sm"
        variant="secondary"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        aria-label="Previous page"
      >
        <ChevronLeft size={16} />
      </Button>
      <Button
        size="sm"
        variant="secondary"
        disabled={page === pages}
        onClick={() => onChange(page + 1)}
        aria-label="Next page"
      >
        <ChevronRight size={16} />
      </Button>
    </div>
  </div>
);
