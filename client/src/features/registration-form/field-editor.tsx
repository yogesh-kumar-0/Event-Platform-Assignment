import { Plus, Trash2 } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Checkbox } from "../../components/ui/checkbox";
import { FormField } from "../../components/ui/form-field";
import { Input } from "../../components/ui/input";
import { Select } from "../../components/ui/select";
import { Textarea } from "../../components/ui/textarea";
import type {
  FormFieldDefinition,
  FormOption,
} from "../../types/registration-form";
export const FieldEditor = ({
  field,
  identityField = false,
  onChange,
}: {
  field: FormFieldDefinition;
  identityField?: boolean;
  onChange: (field: FormFieldDefinition) => void;
}) => {
  const update = (patch: Partial<FormFieldDefinition>) =>
    onChange({ ...field, ...patch });
  const options = field.options ?? [];
  const option = (index: number, patch: Partial<FormOption>) =>
    update({
      options: options.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    });
  const needsOptions = ["select", "radio", "checkbox"].includes(field.type);
  return (
    <div className="space-y-4">
      <FormField label="Field label" required>
        <Input
          value={field.label}
          onChange={(event) => update({ label: event.target.value })}
        />
      </FormField>
      <FormField
        label="Field key"
        hint={
          identityField
            ? "Required for participant registration."
            : "Lowercase letters, numbers and underscores only."
        }
      >
        <Input
          value={field.key}
          disabled={identityField}
          onChange={(event) =>
            update({
              key: event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "_"),
            })
          }
        />
      </FormField>
      <FormField label="Field type">
        <Select
          value={field.type}
          disabled={identityField}
          onChange={(event) =>
            update({
              type: event.target.value as FormFieldDefinition["type"],
              options: ["select", "radio", "checkbox"].includes(
                event.target.value,
              )
                ? (field.options ?? [{ label: "Option 1", value: "option_1" }])
                : undefined,
            })
          }
        >
          <option value="text">Short text</option>
          <option value="textarea">Long text</option>
          <option value="email">Email</option>
          <option value="phone">Phone</option>
          <option value="number">Number</option>
          <option value="date">Date</option>
          <option value="select">Dropdown</option>
          <option value="radio">Radio</option>
          <option value="checkbox">Checkbox</option>
        </Select>
      </FormField>
      <FormField label="Placeholder">
        <Input
          value={field.placeholder ?? ""}
          onChange={(event) =>
            update({ placeholder: event.target.value || undefined })
          }
        />
      </FormField>
      <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
        <Checkbox
          checked={field.required}
          disabled={identityField}
          onCheckedChange={(checked) => update({ required: checked === true })}
        />
        Required field
      </label>
      {needsOptions ? (
        <div className="space-y-3 rounded-lg border border-slate-200 p-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">Options</p>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() =>
                update({
                  options: [
                    ...options,
                    {
                      label: `Option ${options.length + 1}`,
                      value: `option_${options.length + 1}`,
                    },
                  ],
                })
              }
            >
              <Plus size={14} />
              Add
            </Button>
          </div>
          {options.map((item, index) => (
            <div key={index} className="flex gap-2">
              <Input
                value={item.label}
                onChange={(event) =>
                  option(index, { label: event.target.value })
                }
                placeholder="Label"
              />
              <Input
                value={item.value}
                onChange={(event) =>
                  option(index, { value: event.target.value })
                }
                placeholder="Value"
              />
              <Button
                type="button"
                size="sm"
                variant="ghost"
                aria-label="Remove option"
                onClick={() =>
                  update({
                    options: options.filter(
                      (_, itemIndex) => itemIndex !== index,
                    ),
                  })
                }
              >
                <Trash2 size={15} />
              </Button>
            </div>
          ))}
        </div>
      ) : null}
      {field.type === "number" ? (
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Minimum">
            <Input
              type="number"
              value={field.validation?.min ?? ""}
              onChange={(event) =>
                update({
                  validation: {
                    ...field.validation,
                    min: event.target.value
                      ? Number(event.target.value)
                      : undefined,
                  },
                })
              }
            />
          </FormField>
          <FormField label="Maximum">
            <Input
              type="number"
              value={field.validation?.max ?? ""}
              onChange={(event) =>
                update({
                  validation: {
                    ...field.validation,
                    max: event.target.value
                      ? Number(event.target.value)
                      : undefined,
                  },
                })
              }
            />
          </FormField>
        </div>
      ) : null}
      <Textarea className="hidden" value="" readOnly />
    </div>
  );
};
