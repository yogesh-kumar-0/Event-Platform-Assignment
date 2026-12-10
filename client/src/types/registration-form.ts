export type FormFieldType =
  | "text"
  | "textarea"
  | "email"
  | "phone"
  | "number"
  | "date"
  | "select"
  | "radio"
  | "checkbox";
export interface FormOption {
  label: string;
  value: string;
}
export interface FormFieldDefinition {
  key: string;
  label: string;
  type: FormFieldType;
  required: boolean;
  order: number;
  placeholder?: string;
  options?: FormOption[];
  validation?: { min?: number; max?: number; pattern?: string };
}
export interface RegistrationFormDefinition {
  _id?: string;
  eventId: string;
  fields: FormFieldDefinition[];
  submitLabel: string;
  confirmationMessage: string;
  version: number;
}
