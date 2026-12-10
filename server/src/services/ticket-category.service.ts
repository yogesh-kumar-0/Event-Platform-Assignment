import { Types, type ClientSession, type HydratedDocument } from "mongoose";
import { EventModel } from "../models/event.model.js";
import {
  TicketCategoryModel,
  type TicketCategoryDocument,
} from "../models/ticket-category.model.js";
import { UserModel } from "../models/user.model.js";
import { HttpError } from "../utils/http-error.js";
import type { TicketCategoryInput } from "../validators/ticket-category.validators.js";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "ticket";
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
  const event = await EventModel.findOne({ _id: eventId, organizationId });
  if (!event) throw new HttpError(404, "Event not found");
  return event;
};
const uniqueSlug = async (
  eventId: string,
  name: string,
  excludeId?: string,
) => {
  const base = slugify(name);
  let slug = base;
  let suffix = 2;
  while (
    await TicketCategoryModel.exists({
      eventId,
      slug,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    })
  )
    slug = `${base}-${suffix++}`;
  return slug;
};
const present = (ticket: HydratedDocument<TicketCategoryDocument>) => ({
  ...ticket.toObject(),
  remainingSeats: Math.max(0, ticket.capacity - ticket.allocatedCount),
});
export const list = async (userId: string, eventId: string) => {
  const event = await ownedEvent(userId, eventId);
  const tickets = await TicketCategoryModel.find({ eventId: event._id }).sort({
    "metadata.sortOrder": 1,
    createdAt: 1,
  });
  return tickets.map(present);
};
export const create = async (
  userId: string,
  eventId: string,
  input: TicketCategoryInput,
) => {
  const event = await ownedEvent(userId, eventId);
  const total = await TicketCategoryModel.aggregate([
    { $match: { eventId: event._id, status: "active" } },
    { $group: { _id: null, capacity: { $sum: "$capacity" } } },
  ]);
  if ((total[0]?.capacity ?? 0) + input.capacity > event.capacity)
    throw new HttpError(400, "Ticket capacities cannot exceed event capacity");
  const document = Object.fromEntries(
    Object.entries({
      eventId: event._id,
      slug: await uniqueSlug(eventId, input.name),
      ...input,
    }).filter(([, value]) => value !== undefined),
  );
  const ticket = await TicketCategoryModel.create(document);
  return present(ticket);
};
export const update = async (
  userId: string,
  eventId: string,
  ticketId: string,
  input: Partial<TicketCategoryInput>,
) => {
  const event = await ownedEvent(userId, eventId);
  if (!Types.ObjectId.isValid(ticketId))
    throw new HttpError(400, "Invalid ticket ID");
  const current = await TicketCategoryModel.findOne({
    _id: ticketId,
    eventId: event._id,
  });
  if (!current) throw new HttpError(404, "Ticket category not found");
  if (input.capacity !== undefined && input.capacity < current.allocatedCount)
    throw new HttpError(400, "Quantity cannot be lower than allocated tickets");
  if (input.capacity !== undefined && input.status !== "inactive") {
    const other = await TicketCategoryModel.aggregate([
      {
        $match: {
          eventId: event._id,
          status: "active",
          _id: { $ne: current._id },
        },
      },
      { $group: { _id: null, capacity: { $sum: "$capacity" } } },
    ]);
    if ((other[0]?.capacity ?? 0) + input.capacity > event.capacity)
      throw new HttpError(
        400,
        "Ticket capacities cannot exceed event capacity",
      );
  }
  const patch: Record<string, unknown> = { ...input };
  if (input.name && input.name !== current.name)
    patch.slug = await uniqueSlug(eventId, input.name, ticketId);
  const ticket = await TicketCategoryModel.findOneAndUpdate(
    { _id: ticketId, eventId: event._id },
    { $set: patch },
    { returnDocument: "after", runValidators: true },
  );
  if (!ticket) throw new HttpError(404, "Ticket category not found");
  return present(ticket);
};
export const remove = async (
  userId: string,
  eventId: string,
  ticketId: string,
) => {
  const event = await ownedEvent(userId, eventId);
  const ticket = await TicketCategoryModel.findOne({
    _id: ticketId,
    eventId: event._id,
  });
  if (!ticket) throw new HttpError(404, "Ticket category not found");
  if (ticket.allocatedCount > 0)
    throw new HttpError(400, "Allocated ticket categories cannot be deleted");
  await ticket.deleteOne();
};

export const allocateCapacity = async (
  eventId: Types.ObjectId,
  ticketCategoryId?: Types.ObjectId,
  session?: ClientSession,
) => {
  const now = new Date();
  const event = await EventModel.findOneAndUpdate(
    {
      _id: eventId,
      status: "published",
      registrationsOpen: true,
      startsAt: { $gt: now },
      endsAt: { $gt: now },
      $expr: { $lt: ["$registeredCount", "$capacity"] },
    },
    { $inc: { registeredCount: 1 } },
    session
      ? { returnDocument: "after", session }
      : { returnDocument: "after" },
  );
  if (!event)
    throw new HttpError(409, "Event registration is no longer available");
  if (!ticketCategoryId) return { event, ticket: undefined };
  const ticket = await TicketCategoryModel.findOneAndUpdate(
    {
      _id: ticketCategoryId,
      eventId,
      status: "active",
      $or: [
        { registrationStartsAt: { $exists: false } },
        { registrationStartsAt: { $lte: now } },
      ],
      $and: [
        {
          $or: [
            { registrationEndsAt: { $exists: false } },
            { registrationEndsAt: { $gt: now } },
          ],
        },
      ],
      $expr: { $lt: ["$allocatedCount", "$capacity"] },
    },
    { $inc: { allocatedCount: 1 } },
    session
      ? { returnDocument: "after", session }
      : { returnDocument: "after" },
  );
  if (!ticket) {
    await EventModel.updateOne(
      { _id: eventId, registeredCount: { $gt: 0 } },
      { $inc: { registeredCount: -1 } },
      session ? { session } : {},
    );
    throw new HttpError(409, "Ticket category is no longer available");
  }
  return { event, ticket };
};

export const releaseCapacity = async (
  eventId: Types.ObjectId,
  ticketCategoryId?: Types.ObjectId,
) => {
  await EventModel.updateOne(
    { _id: eventId, registeredCount: { $gt: 0 } },
    { $inc: { registeredCount: -1 } },
  );
  if (ticketCategoryId)
    await TicketCategoryModel.updateOne(
      { _id: ticketCategoryId, allocatedCount: { $gt: 0 } },
      { $inc: { allocatedCount: -1 } },
    );
};
