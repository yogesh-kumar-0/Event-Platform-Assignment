import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { Button } from "../../components/ui/button";
import type { PageSection } from "../../types/event-page";
const labels: Record<PageSection["type"], string> = {
  hero: "Hero",
  highlights: "Highlights",
  about: "About the event",
  schedule: "Schedule",
  speakers: "Speakers / guests",
  sponsors: "Sponsors",
  venue: "Venue details",
  faq: "FAQs",
  contact: "Contact information",
  image: "Image",
};
export const SectionList = ({
  sections,
  selected,
  onSelect,
  onMove,
  onDelete,
}: {
  sections: PageSection[];
  selected: string;
  onSelect: (id: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
  onDelete: (id: string) => void;
}) => (
  <div className="space-y-2">
    {sections.map((section, index) => (
      <div
        key={section.id}
        className={`flex items-center gap-1 rounded-lg border p-2 ${selected === section.id ? "border-blue-300 bg-blue-50" : "border-slate-200 bg-white"}`}
      >
        <button
          type="button"
          onClick={() => onSelect(section.id)}
          className="min-w-0 flex-1 px-2 py-2 text-left text-sm font-semibold text-slate-800"
        >
          <span className="block truncate">{labels[section.type]}</span>
          <span className="mt-0.5 block truncate text-xs font-normal text-slate-500">
            {section.heading || "Untitled section"}
          </span>
        </button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          aria-label="Move section up"
          disabled={index === 0}
          onClick={() => onMove(section.id, -1)}
        >
          <ChevronUp size={15} />
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          aria-label="Move section down"
          disabled={index === sections.length - 1}
          onClick={() => onMove(section.id, 1)}
        >
          <ChevronDown size={15} />
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          aria-label="Delete section"
          onClick={() => onDelete(section.id)}
        >
          <Trash2 size={15} />
        </Button>
      </div>
    ))}
  </div>
);
