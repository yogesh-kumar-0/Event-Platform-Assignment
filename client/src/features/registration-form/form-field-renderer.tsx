import type { FormFieldDefinition } from "../../types/registration-form";
export const FormFieldRenderer = ({
  field,
  value,
  onChange,
}: {
  field: FormFieldDefinition;
  value?: string | number | boolean | string[];
  onChange?: (value: string | number | boolean | string[]) => void;
}) => {
  const common = {
    id: field.key,
    name: field.key,
    required: field.required,
    placeholder: field.placeholder,
    value:
      typeof value === "string" || typeof value === "number"
        ? value
        : undefined,
    onChange: (
      event: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => onChange?.(event.target.value),
  };
  return (
    <div className="space-y-2">
      <label
        htmlFor={field.key}
        className="text-sm font-semibold text-slate-800"
      >
        {field.label}
        {field.required ? <span className="ml-1 text-blue-600">*</span> : null}
      </label>
      {field.type === "textarea" ? (
        <textarea
          {...common}
          rows={4}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
        />
      ) : field.type === "select" ? (
        <select
          {...common}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
        >
          <option value="">Select an option</option>
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : field.type === "radio" ? (
        <div className="space-y-2">
          {field.options?.map((option) => (
            <label
              key={option.value}
              className="flex items-center gap-2 text-sm"
            >
              <input
                type="radio"
                name={field.key}
                value={option.value}
                required={field.required}
                onChange={(event) => onChange?.(event.target.value)}
              />
              {option.label}
            </label>
          ))}
        </div>
      ) : field.type === "checkbox" ? (
        <div className="space-y-2">
          {field.options?.map((option) => (
            <label
              key={option.value}
              className="flex items-center gap-2 text-sm"
            >
              <input
                type="checkbox"
                name={`${field.key}[]`}
                value={option.value}
                onChange={(event) => {
                  const current = Array.isArray(value) ? value : [];
                  onChange?.(
                    event.target.checked
                      ? [...current, option.value]
                      : current.filter((item) => item !== option.value),
                  );
                }}
              />
              {option.label}
            </label>
          ))}
        </div>
      ) : (
        <input
          {...common}
          type={field.type === "phone" ? "tel" : field.type}
          min={field.type === "number" ? field.validation?.min : undefined}
          max={field.type === "number" ? field.validation?.max : undefined}
          pattern={
            field.type === "phone" ? "\\+?[0-9 ()-]{7,30}" : undefined
          }
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
        />
      )}
    </div>
  );
};
