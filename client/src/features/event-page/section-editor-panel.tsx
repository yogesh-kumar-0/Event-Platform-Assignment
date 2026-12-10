import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "../../components/ui/button";
import { FormField } from "../../components/ui/form-field";
import { Input } from "../../components/ui/input";
import { Select } from "../../components/ui/select";
import { Textarea } from "../../components/ui/textarea";
import { uploadAsset } from "../../services/asset.service";
import type { PageItem, PageSection } from "../../types/event-page";
export const SectionEditorPanel = ({
  section,
  eventId,
  onChange,
  onUploadStateChange,
}: {
  section?: PageSection;
  eventId: string;
  onChange: (value: PageSection) => void;
  onUploadStateChange?: (uploading: boolean) => void;
}) => {
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageError, setImageError] = useState<string>();
  if (!section)
    return (
      <p className="text-sm text-slate-500">Select a section to edit it.</p>
    );
  const update = (patch: Partial<PageSection>) =>
    onChange({ ...section, ...patch });
  const items = section.items ?? [];
  const updateItem = (index: number, patch: Partial<PageItem>) =>
    update({
      items: items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    });
  const itemLabel = ["speakers", "sponsors"].includes(section.type)
    ? "Name"
    : section.type === "faq"
      ? "Question"
      : "Title";
  return (
    <div className="space-y-5">
      <FormField label="Section type">
        <Select
          value={section.type}
          onChange={(event) =>
            update({ type: event.target.value as PageSection["type"] })
          }
        >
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
        </Select>
      </FormField>
      <FormField label="Heading">
        <Input
          value={section.heading ?? ""}
          onChange={(event) => update({ heading: event.target.value })}
          placeholder="Section heading"
        />
      </FormField>
      <FormField label="Content">
        <Textarea
          value={section.body ?? ""}
          onChange={(event) => update({ body: event.target.value })}
          placeholder="Add supporting content"
        />
      </FormField>
      {section.type === "hero" || section.type === "image" ? (
        <>
          <FormField label="Image URL" hint="Paste a hosted image URL or upload an image.">
            <Input
              value={section.imageUrl ?? ""}
              onChange={(event) =>
                update({ imageUrl: event.target.value || undefined })
              }
              placeholder="https://..."
            />
          </FormField>
          <FormField label="Upload image">
            <Input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              disabled={uploadingImage}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                setImageError(undefined);
                setUploadingImage(true);
                onUploadStateChange?.(true);
                void uploadAsset(file, `events/${eventId}/page`)
                  .then((asset) => update({ imageUrl: asset.url }))
                  .catch((error: unknown) =>
                    setImageError(
                      error instanceof Error
                        ? error.message
                        : "Image upload failed.",
                    ),
                  )
                  .finally(() => {
                    setUploadingImage(false);
                    onUploadStateChange?.(false);
                    event.target.value = "";
                  });
              }}
            />
          </FormField>
          {uploadingImage ? (
            <p className="text-sm text-slate-500">Uploading image…</p>
          ) : null}
          {imageError ? (
            <p role="alert" className="text-sm text-red-600">
              {imageError}
            </p>
          ) : null}
        </>
      ) : null}
      {["highlights", "speakers", "sponsors", "faq"].includes(section.type) ? (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-800">Items</p>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() =>
                update({
                  items: [
                    ...items,
                    section.type === "faq"
                      ? { question: "", answer: "" }
                      : { title: "" },
                  ],
                })
              }
            >
              <Plus size={14} />
              Add item
            </Button>
          </div>
          <div className="space-y-3">
            {items.map((item, index) => (
              <div
                key={index}
                className="rounded-lg border border-slate-200 p-3"
              >
                <div className="flex gap-2">
                  <Input
                    value={
                      section.type === "faq"
                        ? (item.question ?? "")
                        : section.type === "speakers" ||
                            section.type === "sponsors"
                          ? (item.name ?? "")
                          : (item.title ?? "")
                    }
                    onChange={(event) =>
                      updateItem(
                        index,
                        section.type === "faq"
                          ? { question: event.target.value }
                          : section.type === "speakers" ||
                              section.type === "sponsors"
                            ? { name: event.target.value }
                            : { title: event.target.value },
                      )
                    }
                    placeholder={itemLabel}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label="Remove item"
                    onClick={() =>
                      update({
                        items: items.filter(
                          (_, itemIndex) => itemIndex !== index,
                        ),
                      })
                    }
                  >
                    <Trash2 size={15} />
                  </Button>
                </div>
                <Textarea
                  className="mt-2"
                  value={
                    section.type === "faq"
                      ? (item.answer ?? "")
                      : (item.description ?? "")
                  }
                  onChange={(event) =>
                    updateItem(
                      index,
                      section.type === "faq"
                        ? { answer: event.target.value }
                        : { description: event.target.value },
                    )
                  }
                  placeholder={
                    section.type === "faq" ? "Answer" : "Description"
                  }
                />
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
};
