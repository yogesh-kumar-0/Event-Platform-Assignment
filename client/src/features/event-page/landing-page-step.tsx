import { Eye, Palette } from "lucide-react";
import { useState } from "react";
import { Button } from "../../components/ui/button";
import { ErrorState, LoadingState } from "../../components/ui/states";
import type { EventRecord } from "../../types/event";
import type {
  EventPageConfig,
  PageSection,
  SectionType,
} from "../../types/event-page";
import { EventPagePreview } from "./event-page-preview";
import { SectionEditorPanel } from "./section-editor-panel";
import { SectionList } from "./section-list";

const createSection = (
  type: SectionType,
  order: number,
  existingSections: PageSection[],
): PageSection => {
  const baseId = `${type}-${Date.now()}`;
  let id = baseId;
  let suffix = 1;
  while (existingSections.some((section) => section.id === id)) {
    id = `${baseId}-${suffix}`;
    suffix += 1;
  }
  return {
    id,
    type,
    order,
    heading: type === "hero" ? "Your event starts here" : "",
    body: "",
    items: ["highlights", "speakers", "sponsors", "faq"].includes(type)
      ? []
      : undefined,
  };
};

export const LandingPageStep = ({
  event,
  config,
  isLoading,
  error,
  onRetry,
  onChange,
  onBusyChange,
}: {
  event?: EventRecord;
  config?: EventPageConfig;
  isLoading: boolean;
  error?: string;
  onRetry: () => void;
  onChange: (config: EventPageConfig) => void;
  onBusyChange: (busy: boolean) => void;
}) => {
  const [selectedId, setSelectedId] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  if (isLoading) return <LoadingState />;
  if (error || !event || !config)
    return (
      <ErrorState
        message={error ?? "The landing page could not be loaded."}
        onRetry={onRetry}
      />
    );

  const sections = [...config.sections].sort((a, b) => a.order - b.order);
  const selectedSection =
    sections.find((section) => section.id === selectedId) ?? sections[0];
  const updateConfig = (nextConfig: EventPageConfig) => onChange(nextConfig);
  const moveSection = (id: string, direction: -1 | 1) => {
    const nextSections = [...sections];
    const index = nextSections.findIndex((section) => section.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= nextSections.length) return;
    [nextSections[index], nextSections[target]] = [
      nextSections[target],
      nextSections[index],
    ];
    updateConfig({
      ...config,
      sections: nextSections.map((section, order) => ({ ...section, order })),
    });
  };
  const addSection = (type: SectionType) => {
    if (sections.length >= 20) return;
    const section = createSection(type, sections.length, sections);
    updateConfig({ ...config, sections: [...sections, section] });
    setSelectedId(section.id);
  };
  const removeSection = (id: string) => {
    const nextSections = sections
      .filter((section) => section.id !== id)
      .map((section, order) => ({ ...section, order }));
    updateConfig({ ...config, sections: nextSections });
    if (selectedId === id) setSelectedId(nextSections[0]?.id ?? "");
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-navy-950">
            Build your event landing page
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Arrange sections, customize the appearance, and preview the page.
            Changes are saved when you continue.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={() => setShowPreview((value) => !value)}
        >
          <Eye size={16} />
          {showPreview ? "Edit page" : "Preview page"}
        </Button>
      </div>
      {showPreview ? (
        <EventPagePreview event={event} config={config} />
      ) : (
        <div className="grid gap-5 xl:grid-cols-[230px_minmax(300px,0.9fr)_minmax(0,1.3fr)]">
          <aside className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">Sections</h3>
              <Palette size={17} className="text-slate-400" />
            </div>
            <SectionList
              sections={sections}
              selected={selectedSection?.id ?? ""}
              onSelect={setSelectedId}
              onMove={moveSection}
              onDelete={removeSection}
            />
            <div className="mt-4">
              <select
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                value=""
                disabled={sections.length >= 20}
                onChange={(input) => {
                  if (input.target.value)
                    addSection(input.target.value as SectionType);
                }}
              >
                <option value="">Add a section…</option>
                <option value="hero">Hero</option>
                <option value="highlights">Highlights</option>
                <option value="about">About the event</option>
                <option value="schedule">Schedule</option>
                <option value="speakers">Speakers / guests</option>
                <option value="sponsors">Sponsors</option>
                <option value="venue">Venue details</option>
                <option value="faq">FAQs</option>
                <option value="contact">Contact information</option>
                <option value="image">Image</option>
              </select>
              <p className="mt-1 text-xs text-slate-500">
                Up to 20 sections per page.
              </p>
            </div>
          </aside>
          <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-5">
            <div>
              <h3 className="mb-4 font-semibold text-slate-900">
                Edit section
              </h3>
              <SectionEditorPanel
                section={selectedSection}
                eventId={event._id}
                onUploadStateChange={onBusyChange}
                onChange={(value) =>
                  updateConfig({
                    ...config,
                    sections: config.sections.map((section) =>
                      section.id === value.id ? value : section,
                    ),
                  })
                }
              />
            </div>
            <div className="border-t border-slate-100 pt-5">
              <h3 className="mb-4 font-semibold text-slate-900">Page style</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="text-sm text-slate-600">
                  Primary color
                  <input
                    type="color"
                    value={config.theme.primaryColor}
                    onChange={(input) =>
                      updateConfig({
                        ...config,
                        theme: {
                          ...config.theme,
                          primaryColor: input.target.value,
                        },
                      })
                    }
                    className="mt-2 block h-10 w-full"
                  />
                </label>
                <label className="text-sm text-slate-600">
                  Accent color
                  <input
                    type="color"
                    value={config.theme.accentColor}
                    onChange={(input) =>
                      updateConfig({
                        ...config,
                        theme: {
                          ...config.theme,
                          accentColor: input.target.value,
                        },
                      })
                    }
                    className="mt-2 block h-10 w-full"
                  />
                </label>
                <label className="text-sm text-slate-600">
                  Font
                  <select
                    value={config.theme.fontFamily}
                    onChange={(input) =>
                      updateConfig({
                        ...config,
                        theme: {
                          ...config.theme,
                          fontFamily: input.target
                            .value as EventPageConfig["theme"]["fontFamily"],
                        },
                      })
                    }
                    className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2"
                  >
                    <option value="sans">Sans</option>
                    <option value="serif">Serif</option>
                    <option value="display">Display</option>
                  </select>
                </label>
              </div>
            </div>
          </section>
          <div className="hidden xl:block">
            <EventPagePreview event={event} config={config} />
          </div>
        </div>
      )}
    </section>
  );
};
