import { randomBytes } from "node:crypto";
import { Types } from "mongoose";
import { env } from "../config/env.js";
import { EventModel } from "../models/event.model.js";
import { OrganizationModel } from "../models/organization.model.js";
import { RegistrationModel } from "../models/registration.model.js";
import { sendParticipantRegistrationConfirmation } from "./email.service.js";
import { ensureDefaultRegistrationForm } from "./registration-form.service.js";
import {
  allocateCapacity,
  releaseCapacity,
} from "./ticket-category.service.js";
import { HttpError } from "../utils/http-error.js";
import type { RegistrationInput } from "../validators/registration.validators.js";
const registrationId = () =>
  `REG-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString("hex").toUpperCase()}`;
const valueProvided = (value: unknown) =>
  value !== undefined &&
  value !== null &&
  value !== "" &&
  !(Array.isArray(value) && value.length === 0);
export const validateAnswers = (
  input: RegistrationInput,
  fields: Array<{
    key: string;
    label: string;
    type: string;
    required: boolean;
    options?: Array<{ value: string }>;
    validation?: { min?: number; max?: number };
  }>,
) => {
  const allowed = new Set(fields.map((field) => field.key));
  for (const key of Object.keys(input.answers))
    if (!allowed.has(key))
      throw new HttpError(400, "Unknown registration field");
  const answers = fields
    .map((field) => {
      const value = input.answers[field.key];
      if (field.required && !valueProvided(value))
        throw new HttpError(400, `${field.label} is required`);
      if (!valueProvided(value)) return undefined;
      if (
        field.type === "email" &&
        (typeof value !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
      )
        throw new HttpError(400, `${field.label} must be a valid email`);
      if (
        field.type === "phone" &&
        (typeof value !== "string" || !/^\+?[0-9 ()-]{7,30}$/.test(value))
      )
        throw new HttpError(400, `${field.label} must be a valid phone number`);
      if (
        field.type === "number" &&
        typeof value !== "number" &&
        (typeof value !== "string" ||
          value.trim() === "" ||
          Number.isNaN(Number(value)))
      )
        throw new HttpError(400, `${field.label} must be a number`);
      if (field.type === "number") {
        const number = Number(value);
        if (
          field.validation?.min !== undefined &&
          number < field.validation.min
        )
          throw new HttpError(
            400,
            `${field.label} must be at least ${field.validation.min}`,
          );
        if (
          field.validation?.max !== undefined &&
          number > field.validation.max
        )
          throw new HttpError(
            400,
            `${field.label} must be at most ${field.validation.max}`,
          );
      }
      if (
        ["select", "radio"].includes(field.type) &&
        !field.options?.some((option) => option.value === value)
      )
        throw new HttpError(400, `${field.label} has an invalid option`);
      if (
        field.type === "checkbox" &&
        (!Array.isArray(value) ||
          value.some(
            (item) => !field.options?.some((option) => option.value === item),
          ))
      )
        throw new HttpError(400, `${field.label} has an invalid option`);
      return { fieldKey: field.key, label: field.label, value };
    })
    .filter(
      (answer): answer is { fieldKey: string; label: string; value: unknown } =>
        Boolean(answer),
    );
  return answers;
};
export const createRegistration = async (
  slug: string,
  input: RegistrationInput,
) => {
  const event = await EventModel.findOne({
    slug: slug.toLowerCase(),
    status: "published",
  });
  if (!event) throw new HttpError(404, "Event not found");
  const organizationIsActive = await OrganizationModel.exists({
    _id: event.organizationId,
    isActive: true,
  });
  if (!organizationIsActive) throw new HttpError(404, "Event not found");
  if (!event.registrationsOpen || event.endsAt <= new Date()) {
    throw new HttpError(409, "Registrations are closed");
  }
  const form = await ensureDefaultRegistrationForm(event._id);
  if (input.submissionKey) {
    const previous = await RegistrationModel.findOne({
      eventId: event._id,
      submissionKey: input.submissionKey,
    })
      .select("registrationId")
      .lean<{ registrationId: string }>();
    if (previous)
      return { registrationId: previous.registrationId, duplicate: true };
  }
  const answers = validateAnswers(input, form.fields);
  if (!Types.ObjectId.isValid(input.ticketCategoryId)) {
    throw new HttpError(400, "Invalid ticket category");
  }
  const allocation = await allocateCapacity(
    event._id,
    new Types.ObjectId(input.ticketCategoryId),
  );
  let registration;
  try {
    registration = await RegistrationModel.create({
      organizationId: event.organizationId,
      eventId: event._id,
      ticketCategoryId: input.ticketCategoryId,
      registrationId: registrationId(),
      ...(input.submissionKey ? { submissionKey: input.submissionKey } : {}),
      participant: {
        name: input.participant.name,
        email: input.participant.email,
        ...(input.participant.phone ? { phone: input.participant.phone } : {}),
      },
      answers,
      status: "confirmed",
      confirmedAt: new Date(),
    });
  } catch (error) {
    await releaseCapacity(
      event._id,
      new Types.ObjectId(input.ticketCategoryId),
    );
    throw error;
  }
  const email = await sendParticipantRegistrationConfirmation(
    input.participant.email,
    {
      participantName: input.participant.name,
      eventTitle: event.title,
      registrationId: registration.registrationId,
      ...(allocation.ticket?.name
        ? { ticketCategoryName: allocation.ticket.name }
        : {}),
      startsAt: event.startsAt,
      eventUrl: `${env.clientUrl}/event/${event.slug}`,
    },
    {
      organizationId: event.organizationId,
      eventId: event._id,
      registrationId: registration._id,
    },
  );
  return {
    registrationId: registration.registrationId,
    participantName: registration.participant.name,
    eventTitle: event.title,
    emailSent: email.ok,
    remainingSeats: Math.max(
      0,
      allocation.event.capacity - allocation.event.registeredCount,
    ),
    ticketRemainingSeats: allocation.ticket
      ? Math.max(
          0,
          allocation.ticket.capacity - allocation.ticket.allocatedCount,
        )
      : undefined,
    duplicate: false,
  };
};
