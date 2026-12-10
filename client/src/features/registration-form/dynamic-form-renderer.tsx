import { useState } from "react";
import type { FormFieldDefinition } from "../../types/registration-form";
import { FormFieldRenderer } from "./form-field-renderer";
export const DynamicFormRenderer = ({
  fields,
  submitLabel = "Register",
  onSubmit,
}: {
  fields: FormFieldDefinition[];
  submitLabel?: string;
  onSubmit?: (
    values: Record<string, string | number | boolean | string[]>,
  ) => void;
}) => {
  const [values, setValues] = useState<
    Record<string, string | number | boolean | string[]>
  >({});
  const [validationError, setValidationError] = useState<string>();
  const validate = () => {
    for (const field of [...fields].sort((a, b) => a.order - b.order)) {
      const value = values[field.key];
      const provided =
        value !== undefined &&
        value !== null &&
        value !== "" &&
        !(Array.isArray(value) && value.length === 0);
      if (field.required && !provided) return `${field.label} is required.`;
      if (!provided) continue;
      if (
        field.type === "email" &&
        (typeof value !== "string" ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
      )
        return `${field.label} must be a valid email address.`;
      if (
        field.type === "phone" &&
        (typeof value !== "string" || !/^\+?[0-9 ()-]{7,30}$/.test(value))
      )
        return `${field.label} must be a valid phone number.`;
      if (
        field.type === "number" &&
        (typeof value !== "number" &&
          (typeof value !== "string" ||
            value.trim() === "" ||
            Number.isNaN(Number(value))))
      )
        return `${field.label} must be a number.`;
      if (field.type === "number") {
        const number = Number(value);
        if (
          field.validation?.min !== undefined &&
          number < field.validation.min
        )
          return `${field.label} must be at least ${field.validation.min}.`;
        if (
          field.validation?.max !== undefined &&
          number > field.validation.max
        )
          return `${field.label} must be at most ${field.validation.max}.`;
      }
      if (
        ["select", "radio"].includes(field.type) &&
        !field.options?.some((option) => option.value === value)
      )
        return `${field.label} has an invalid option.`;
      if (
        field.type === "checkbox" &&
        (!Array.isArray(value) ||
          value.some(
            (item) => !field.options?.some((option) => option.value === item),
          ))
      )
        return `${field.label} has an invalid option.`;
    }
    return undefined;
  };
  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        const error = validate();
        if (error) {
          setValidationError(error);
          return;
        }
        setValidationError(undefined);
        onSubmit?.(values);
      }}
    >
      {[...fields]
        .sort((a, b) => a.order - b.order)
        .map((field) => (
          <FormFieldRenderer
            key={field.key}
            field={field}
            value={values[field.key]}
            onChange={(value) => {
              setValidationError(undefined);
              setValues((current) => ({ ...current, [field.key]: value }));
            }}
          />
        ))}
      {validationError ? (
        <p role="alert" className="text-sm text-red-600">
          {validationError}
        </p>
      ) : null}
      <button
        type="submit"
        className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
      >
        {submitLabel}
      </button>
    </form>
  );
};
