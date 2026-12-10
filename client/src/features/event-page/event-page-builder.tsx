/* eslint-disable react-hooks/set-state-in-effect */
import { Eye, Palette, Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { ErrorState, LoadingState } from "../../components/ui/states";
import { PageHeader } from "../../components/ui/page-header";
import { useEvent } from "../../hooks/use-events";
import { useEventPage, useSaveEventPage } from "../../hooks/use-event-page";
import { OrganizationDashboardLayout } from "../../layouts/organization-dashboard-layout";
import type {
  EventPageConfig,
  PageSection,
  SectionType,
} from "../../types/event-page";
import { EventPagePreview } from "./event-page-preview";
import { SectionEditorPanel } from "./section-editor-panel";
import { SectionList } from "./section-list";
const newSection = (type: SectionType, order: number): PageSection => ({
  id: `${type}-${Date.now()}`,
  type,
  order,
  heading: type === "hero" ? "Your event starts here" : "",
  body: "",
  items: ["highlights", "speakers", "sponsors", "faq"].includes(type)
    ? []
    : undefined,
});
export const EventPageBuilder = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const event = useEvent(eventId);
  const page = useEventPage(eventId);
  const save = useSaveEventPage(eventId ?? "");
  const [config, setConfig] = useState<EventPageConfig>();
  const [selected, setSelected] = useState("");
  const [status, setStatus] = useState<
    "saved" | "unsaved" | "saving" | "error"
  >("saved");
  const [showPreview, setShowPreview] = useState(false);
  useEffect(() => {
    if (page.data) {
      setConfig(page.data);
      setSelected((value) => value || page.data.sections[0]?.id || "");
      setStatus("saved");
    }
  }, [page.data]);
  const selectedSection = useMemo(
    () => config?.sections.find((section) => section.id === selected),
    [config, selected],
  );
  if (event.isPending || page.isPending)
    return (
      <OrganizationDashboardLayout>
        <LoadingState />
      </OrganizationDashboardLayout>
    );
  if (event.isError || page.isError || !event.data || !config)
    return (
      <OrganizationDashboardLayout>
        <ErrorState
          message={
            event.error?.message ??
            page.error?.message ??
            "Unable to load landing page"
          }
          onRetry={() => {
            void event.refetch();
            void page.refetch();
          }}
        />
      </OrganizationDashboardLayout>
    );
  const updateConfig = (next: EventPageConfig) => {
    setConfig(next);
    setStatus("unsaved");
  };
  const move = (id: string, direction: -1 | 1) => {
    const sections = [...config.sections].sort((a, b) => a.order - b.order);
    const index = sections.findIndex((section) => section.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= sections.length) return;
    [sections[index], sections[target]] = [sections[target], sections[index]];
    updateConfig({
      ...config,
      sections: sections.map((section, order) => ({ ...section, order })),
    });
  };
  const add = (type: SectionType) => {
    const section = newSection(type, config.sections.length);
    updateConfig({ ...config, sections: [...config.sections, section] });
    setSelected(section.id);
  };
  const remove = (id: string) => {
    const sections = config.sections
      .filter((section) => section.id !== id)
      .map((section, order) => ({ ...section, order }));
    updateConfig({ ...config, sections });
    setSelected(sections[0]?.id ?? "");
  };
  const saveConfig = async () => {
    setStatus("saving");
    try {
      await save.mutateAsync({
        template: config.template,
        theme: config.theme,
        sections: config.sections,
      });
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  };
  return (
    <OrganizationDashboardLayout>
      <PageHeader
        eyebrow="Landing page"
        title={event.data.title}
        description="Shape a polished event website with reusable sections and a live preview."
        action={
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => setShowPreview((value) => !value)}
            >
              <Eye size={16} />
              {showPreview ? "Editor" : "Preview"}
            </Button>
            <Button
              onClick={() => void saveConfig()}
              disabled={status === "saving"}
            >
              <Save size={16} />
              {status === "saving" ? "Saving…" : "Save page"}
            </Button>
          </div>
        }
      />
      <div className="mb-5 flex items-center gap-2">
        <Badge
          tone={
            status === "saved" ? "green" : status === "error" ? "red" : "amber"
          }
        >
          {status === "saved"
            ? "Saved"
            : status === "saving"
              ? "Saving"
              : status === "error"
                ? "Save failed"
                : "Unsaved changes"}
        </Badge>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(`/dashboard/events/${eventId}/edit`)}
        >
          Back to event
        </Button>
      </div>
      {showPreview ? (
        <EventPagePreview event={event.data} config={config} />
      ) : (
        <div className="grid gap-5 xl:grid-cols-[260px_300px_minmax(0,1fr)]">
          <aside className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Sections</h2>
              <Palette size={17} className="text-slate-400" />
            </div>
            <SectionList
              sections={[...config.sections].sort((a, b) => a.order - b.order)}
              selected={selected}
              onSelect={setSelected}
              onMove={move}
              onDelete={remove}
            />
            <div className="mt-4">
              <select
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                defaultValue=""
                onChange={(event) => {
                  if (event.target.value) {
                    add(event.target.value as SectionType);
                    event.target.value = "";
                  }
                }}
              >
                <option value="">Add a section…</option>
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
            </div>
          </aside>
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-5 font-semibold text-slate-900">Edit section</h2>
            <SectionEditorPanel
              section={selectedSection}
              eventId={event.data._id}
              onChange={(value) =>
                updateConfig({
                  ...config,
                  sections: config.sections.map((item) =>
                    item.id === value.id ? value : item,
                  ),
                })
              }
            />
            <div className="mt-8 border-t border-slate-100 pt-5">
              <h2 className="mb-4 font-semibold text-slate-900">Page style</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="text-sm text-slate-600">
                  Primary
                  <input
                    type="color"
                    value={config.theme.primaryColor}
                    onChange={(e) =>
                      updateConfig({
                        ...config,
                        theme: {
                          ...config.theme,
                          primaryColor: e.target.value,
                        },
                      })
                    }
                    className="mt-2 block h-10 w-full"
                  />
                </label>
                <label className="text-sm text-slate-600">
                  Accent
                  <input
                    type="color"
                    value={config.theme.accentColor}
                    onChange={(e) =>
                      updateConfig({
                        ...config,
                        theme: { ...config.theme, accentColor: e.target.value },
                      })
                    }
                    className="mt-2 block h-10 w-full"
                  />
                </label>
                <label className="text-sm text-slate-600">
                  Font
                  <select
                    value={config.theme.fontFamily}
                    onChange={(e) =>
                      updateConfig({
                        ...config,
                        theme: {
                          ...config.theme,
                          fontFamily: e.target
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
          <EventPagePreview event={event.data} config={config} />
        </div>
      )}
    </OrganizationDashboardLayout>
  );
};
