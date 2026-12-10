import { Types } from "mongoose";
import { EventModel } from "../models/event.model.js";
import { RegistrationFormModel } from "../models/registration-form.model.js";
import { UserModel } from "../models/user.model.js";
import { HttpError } from "../utils/http-error.js";
import type { RegistrationFormInput } from "../validators/registration-form.validators.js";

const organizationFor = async (userId: string) => {
  const user = await UserModel.findById(userId).select("organizationId");
  if (!user?.organizationId)
    throw new HttpError(403, "Organization profile is required");
  return user.organizationId;
};
const ownedEvent = async (userId: string, eventId: string) => {
  if (!Types.ObjectId.isValid(eventId))
    throw new HttpError(400, "Invalid event ID");
  const organizationId = await organizationFor(userId);
  const event = await EventModel.exists({ _id: eventId, organizationId });
  if (!event) throw new HttpError(404, "Event not found");
  return organizationId;
};
const defaultForm = {
  submitLabel: "Register",
  confirmationMessage: "Registration received. We look forward to seeing you.",
  fields: [
    {
      key: "full_name",
      label: "Full name",
      type: "text" as const,
      required: true,
      order: 0,
      placeholder: "Your full name",
    },
    {
      key: "email",
      label: "Email address",
      type: "email" as const,
      required: true,
      order: 1,
      placeholder: "you@example.com",
    },
  ],
};
export const ensureDefaultRegistrationForm = (eventId: string | Types.ObjectId) => {
  const normalizedEventId =
    typeof eventId === "string" ? new Types.ObjectId(eventId) : eventId;
  return RegistrationFormModel.findOneAndUpdate(
    { eventId: normalizedEventId },
    {
      $setOnInsert: {
        eventId: normalizedEventId,
        ...defaultForm,
      },
    },
    {
      upsert: true,
      returnDocument: "after",
      setDefaultsOnInsert: true,
    },
  ).lean();
};
export const getForm = async (userId: string, eventId: string) => {
  await ownedEvent(userId, eventId);
  return ensureDefaultRegistrationForm(eventId);
};
export const saveForm = async (
  userId: string,
  eventId: string,
  input: RegistrationFormInput,
) => {
  await ownedEvent(userId, eventId);
  const fields = [...input.fields]
    .sort((a, b) => a.order - b.order)
    .map((field, order) => ({ ...field, order }));
  return RegistrationFormModel.findOneAndUpdate(
    { eventId },
    {
      $set: {
        fields,
        submitLabel: input.submitLabel,
        confirmationMessage: input.confirmationMessage,
      },
      $setOnInsert: { eventId: new Types.ObjectId(eventId) },
    },
    { upsert: true, returnDocument: "after", runValidators: true },
  ).lean();
};
