import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "../../components/ui/button";
import { FormField } from "../../components/ui/form-field";
import { Input } from "../../components/ui/input";
import { Select } from "../../components/ui/select";
import { Textarea } from "../../components/ui/textarea";
import { ErrorState, LoadingState } from "../../components/ui/states";
import type {
  FormFieldDefinition,
  FormFieldType,
  RegistrationFormDefinition,
} from "../../types/registration-form";
import { FieldEditor } from "./field-editor";

const fieldLabels: Record<FormFieldType, string> = {
  text: "Short text",
  textarea: "Long text",
  email: "Email",
  phone: "Phone",
  number: "Number",
  date: "Date",
  select: "Dropdown",
  radio: "Radio",
  checkbox: "Checkbox",
};

const createField = (
  type: FormFieldType,
  order: number,
  existingFields: FormFieldDefinition[],
): FormFieldDefinition => {
  const baseKey = `${type}_${Date.now()}`;
  let key = baseKey;
  let suffix = 1;
  while (existingFields.some((field) => field.key === key)) {
    key = `${baseKey}_${suffix}`;
    suffix += 1;
  }
  return {
    key,
    label: fieldLabels[type],
    type,
    required: false,
    order,
    placeholder: type === "email" ? "you@example.com" : undefined,
    options: ["select", "radio", "checkbox"].includes(type)
      ? [{ label: "Option 1", value: "option_1" }]
      : undefined,
  };
};

export const RegistrationFormStep = ({
  form,
  isLoading,
  error,
  onRetry,
  onChange,
}: {
  form?: RegistrationFormDefinition;
  isLoading: boolean;
  error?: string;
  onRetry: () => void;
  onChange: (form: RegistrationFormDefinition) => void;
}) => {
  const [selectedKey, setSelectedKey] = useState("");

  if (isLoading) return <LoadingState />;
  if (error || !form)
    return (
      <ErrorState
        message={error ?? "The registration form could not be loaded."}
        onRetry={onRetry}
      />
    );

  const fields = [...form.fields].sort((a, b) => a.order - b.order);
  const selectedField =
    fields.find((field) => field.key === selectedKey) ?? fields[0];
  const updateFields = (nextFields: FormFieldDefinition[]) =>
    onChange({ ...form, fields: nextFields });
  const moveField = (key: string, direction: -1 | 1) => {
    const nextFields = [...fields];
    const index = nextFields.findIndex((field) => field.key === key);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= nextFields.length) return;
    [nextFields[index], nextFields[target]] = [
      nextFields[target],
      nextFields[index],
    ];
    updateFields(nextFields.map((field, order) => ({ ...field, order })));
  };
  const removeField = (key: string) => {
    const nextFields = fields
      .filter((field) => field.key !== key)
      .map((field, order) => ({ ...field, order }));
    updateFields(nextFields);
    if (selectedKey === key) setSelectedKey(nextFields[0]?.key ?? "");
  };
  const addField = (type: FormFieldType) => {
    const field = createField(type, fields.length, fields);
    updateFields([...fields, field]);
    setSelectedKey(field.key);
  };

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-navy-950">
          Build your registration form
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Choose the details participants provide. Your changes are saved when
          you continue.
        </p>
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(230px,0.8fr)_minmax(0,1.2fr)]">
        <aside className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Form fields</h3>
            <span className="text-xs text-slate-500">
              {fields.length} / 30
            </span>
          </div>
          <div className="space-y-2">
            {fields.map((field, index) => (
              <div
                key={field.key}
                className={`flex items-center gap-1 rounded-lg border p-2 ${selectedField?.key === field.key ? "border-blue-300 bg-blue-50" : "border-slate-200 bg-white"}`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedKey(field.key)}
                  className="min-w-0 flex-1 px-2 py-2 text-left"
                >
                  <span className="block truncate text-sm font-semibold">
                    {field.label}
                  </span>
                  <span className="block text-xs text-slate-500">
                    {fieldLabels[field.type]}
                    {field.required ? " · required" : ""}
                  </span>
                </button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-label={`Move ${field.label} up`}
                  disabled={index === 0}
                  onClick={() => moveField(field.key, -1)}
                >
                  <ChevronUp size={15} />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-label={`Move ${field.label} down`}
                  disabled={index === fields.length - 1}
                  onClick={() => moveField(field.key, 1)}
                >
                  <ChevronDown size={15} />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-label={`Delete ${field.label}`}
                  disabled={["full_name", "name", "email"].includes(field.key)}
                  onClick={() => removeField(field.key)}
                >
                  <Trash2 size={15} />
                </Button>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <FormField label="Add a field">
              <Select
                value=""
                disabled={fields.length >= 30}
                onChange={(event) => {
                  if (event.target.value)
                    addField(event.target.value as FormFieldType);
                }}
              >
                <option value="">Choose field type…</option>
                {Object.entries(fieldLabels).map(([type, label]) => (
                  <option key={type} value={type}>
                    {label}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>
        </aside>
        <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-5">
          <section>
            <h3 className="mb-4 font-semibold text-slate-900">
              Field settings
            </h3>
            {selectedField ? (
              <FieldEditor
                field={selectedField}
                identityField={["full_name", "name", "email"].includes(
                  selectedField.key,
                )}
                onChange={(nextField) =>
                  updateFields(
                    fields.map((field) =>
                      field.key === selectedField.key ? nextField : field,
                    ),
                  )
                }
              />
            ) : (
              <p className="text-sm text-slate-500">
                Add a field to start building your form.
              </p>
            )}
          </section>
          <div className="grid gap-4 border-t border-slate-100 pt-5">
            <FormField label="Submit button label" required>
              <Input
                value={form.submitLabel}
                maxLength={80}
                onChange={(event) =>
                  onChange({ ...form, submitLabel: event.target.value })
                }
              />
            </FormField>
            <FormField label="Confirmation message" required>
              <Textarea
                value={form.confirmationMessage}
                maxLength={500}
                onChange={(event) =>
                  onChange({
                    ...form,
                    confirmationMessage: event.target.value,
                  })
                }
              />
            </FormField>
          </div>
        </div>
      </div>
    </section>
  );
};
