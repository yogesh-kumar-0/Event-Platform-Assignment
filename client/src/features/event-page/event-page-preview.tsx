import type { EventRecord } from "../../types/event";
import type { EventPageConfig } from "../../types/event-page";
import { SectionRenderer } from "./section-renderer";
export const EventPagePreview = ({
  event,
  config,
}: {
  event: EventRecord;
  config: EventPageConfig;
}) => (
  <div
    className={`overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-5 ${config.theme.fontFamily === "serif" ? "font-serif" : config.theme.fontFamily === "display" ? "font-sans" : "font-sans"}`}
  >
    <div className="mx-auto max-w-3xl">
      {[...config.sections]
        .sort((a, b) => a.order - b.order)
        .map((section) => (
          <SectionRenderer
            key={section.id}
            section={section}
            event={event}
            theme={config.theme}
          />
        ))}
    </div>
  </div>
);
