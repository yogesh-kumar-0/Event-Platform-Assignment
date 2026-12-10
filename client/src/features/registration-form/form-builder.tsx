/* eslint-disable react-hooks/set-state-in-effect */
import { ChevronDown, ChevronUp, FileText, Save, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { ErrorState, LoadingState } from "../../components/ui/states";
import { PageHeader } from "../../components/ui/page-header";
import { useEvent } from "../../hooks/use-events";
import {
  useRegistrationForm,
  useSaveRegistrationForm,
} from "../../hooks/use-registration-form";
import { OrganizationDashboardLayout } from "../../layouts/organization-dashboard-layout";
import type {
  FormFieldDefinition,
  FormFieldType,
  RegistrationFormDefinition,
} from "../../types/registration-form";
import { DynamicFormRenderer } from "./dynamic-form-renderer";
import { FieldEditor } from "./field-editor";

const labels: Record<FormFieldType, string> = {
  text: "Short text",
  textarea: "Long text",
  email: "Email",
  phone: "Phone",
  number: "Number",
  select: "Dropdown",
  radio: "Radio",
  checkbox: "Checkbox",
  date: "Date",
};
const createField = (
  type: FormFieldType,
  order: number,
): FormFieldDefinition => ({
  key: `${type}_${Date.now()}`,
  label: labels[type],
  type,
  required: false,
  order,
  placeholder: type === "email" ? "you@example.com" : undefined,
  options: ["select", "radio", "checkbox"].includes(type)
    ? [{ label: "Option 1", value: "option_1" }]
    : undefined,
});
export const FormBuilder = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const event = useEvent(eventId);
  const query = useRegistrationForm(eventId);
  const save = useSaveRegistrationForm(eventId ?? "");
  const [form, setForm] = useState<RegistrationFormDefinition>();
  const [selected, setSelected] = useState("");
  const [status, setStatus] = useState<
    "saved" | "unsaved" | "saving" | "error"
  >("saved");
  const [previewValues, setPreviewValues] = useState<
    Record<string, string | number | boolean | string[]>
  >({});
  useEffect(() => {
    if (query.data) {
      setForm(query.data);
      setSelected((current) => current || query.data.fields[0]?.key || "");
      setStatus("saved");
    }
  }, [query.data]);
  const selectedField = useMemo(
    () => form?.fields.find((field) => field.key === selected),
    [form, selected],
  );
  if (event.isPending || query.isPending)
    return (
      <OrganizationDashboardLayout>
        <LoadingState />
      </OrganizationDashboardLayout>
    );
  if (event.isError || query.isError || !event.data || !form)
    return (
      <OrganizationDashboardLayout>
        <ErrorState
          message={
            event.error?.message ??
            query.error?.message ??
            "Unable to load registration form"
          }
          onRetry={() => {
            void event.refetch();
            void query.refetch();
          }}
        />
      </OrganizationDashboardLayout>
    );
  const update = (next: RegistrationFormDefinition) => {
    setForm(next);
    setStatus("unsaved");
  };
  const move = (key: string, direction: -1 | 1) => {
    const fields = [...form.fields].sort((a, b) => a.order - b.order);
    const index = fields.findIndex((field) => field.key === key);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= fields.length) return;
    [fields[index], fields[target]] = [fields[target], fields[index]];
    update({
      ...form,
      fields: fields.map((field, order) => ({ ...field, order })),
    });
  };
  const remove = (key: string) => {
    const fields = form.fields
      .filter((field) => field.key !== key)
      .map((field, order) => ({ ...field, order }));
    update({ ...form, fields });
    setSelected(fields[0]?.key ?? "");
  };
  const saveForm = async () => {
    setStatus("saving");
    try {
      await save.mutateAsync({
        fields: form.fields,
        submitLabel: form.submitLabel,
        confirmationMessage: form.confirmationMessage,
      });
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  };
  return (
    <OrganizationDashboardLayout>
      <PageHeader
        eyebrow="Registration form"
        title={event.data.title}
        description="Collect participant details with a form that adapts to your event."
        action={
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => navigate(`/dashboard/events/${eventId}/edit`)}
            >
              Back to event
            </Button>
            <Button
              onClick={() => void saveForm()}
              disabled={status === "saving"}
            >
              <Save size={16} />
              {status === "saving" ? "Saving…" : "Save form"}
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
        <span className="text-sm text-slate-500">
          {form.fields.length} field{form.fields.length === 1 ? "" : "s"}
        </span>
      </div>
      <div className="grid gap-5 xl:grid-cols-[250px_330px_minmax(0,1fr)]">
        <aside className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="mb-3 flex items-center gap-2">
            <FileText size={17} className="text-blue-600" />
            <h2 className="font-semibold">Fields</h2>
          </div>
          <div className="space-y-2">
            {[...form.fields]
              .sort((a, b) => a.order - b.order)
              .map((field, index) => (
                <div
                  key={field.key}
                  className={`flex items-center gap-1 rounded-lg border p-2 ${selected === field.key ? "border-blue-300 bg-blue-50" : "border-slate-200 bg-white"}`}
                >
                  <button
                    type="button"
                    onClick={() => setSelected(field.key)}
                    className="min-w-0 flex-1 px-2 py-2 text-left"
                  >
                    <span className="block truncate text-sm font-semibold">
                      {field.label}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {labels[field.type]}
                      {field.required ? " · required" : ""}
                    </span>
                  </button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Move field up"
                    disabled={index === 0}
                    onClick={() => move(field.key, -1)}
                  >
                    <ChevronUp size={15} />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Move field down"
                    disabled={index === form.fields.length - 1}
                    onClick={() => move(field.key, 1)}
                  >
                    <ChevronDown size={15} />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Delete field"
                    disabled={
                      field.key === "full_name" ||
                      field.key === "name" ||
                      field.key === "email"
                    }
                    onClick={() => remove(field.key)}
                  >
                    <Trash2 size={15} />
                  </Button>
                </div>
              ))}
          </div>
          <select
            className="mt-4 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            defaultValue=""
            onChange={(event) => {
              if (event.target.value) {
                const field = createField(
                  event.target.value as FormFieldType,
                  form.fields.length,
                );
                update({ ...form, fields: [...form.fields, field] });
                setSelected(field.key);
                event.target.value = "";
              }
            }}
          >
            <option value="">Add a field…</option>
            {Object.entries(labels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </aside>
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-5 font-semibold">Field settings</h2>
          {selectedField ? (
            <FieldEditor
              field={selectedField}
              identityField={
                selectedField.key === "full_name" ||
                selectedField.key === "name" ||
                selectedField.key === "email"
              }
              onChange={(field) =>
                update({
                  ...form,
                  fields: form.fields.map((item) =>
                    item.key === selectedField.key ? field : item,
                  ),
                })
              }
            />
          ) : (
            <p className="text-sm text-slate-500">Add a field to begin.</p>
          )}
          <div className="mt-8 space-y-4 border-t border-slate-100 pt-5">
            <label className="block text-sm font-semibold text-slate-800">
              Submit button label
              <input
                value={form.submitLabel}
                onChange={(e) =>
                  update({ ...form, submitLabel: e.target.value })
                }
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-sm font-semibold text-slate-800">
              Confirmation message
              <textarea
                value={form.confirmationMessage}
                onChange={(e) =>
                  update({ ...form, confirmationMessage: e.target.value })
                }
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </label>
          </div>
        </section>
        <section className="rounded-xl border border-slate-200 bg-slate-50 p-5">
          <h2 className="mb-4 font-semibold">Live preview</h2>
          <div className="rounded-xl bg-white p-5">
            <DynamicFormRenderer
              fields={form.fields}
              submitLabel={form.submitLabel}
              onSubmit={setPreviewValues}
            />
            {Object.keys(previewValues).length > 0 ? (
              <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
                Preview submitted successfully.
              </p>
            ) : null}
          </div>
        </section>
      </div>
    </OrganizationDashboardLayout>
  );
};
