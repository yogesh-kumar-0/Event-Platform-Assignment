import { Types } from "mongoose";
import { EventModel } from "../models/event.model.js";
import { RegistrationModel } from "../models/registration.model.js";
import { UserModel } from "../models/user.model.js";
import { HttpError } from "../utils/http-error.js";
import type { ParticipantQuery } from "../validators/participant.validators.js";

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const organizationIdFor = async (userId: string) => {
  const user = await UserModel.findById(userId).select("organizationId").lean();
  if (!user?.organizationId)
    throw new HttpError(403, "Organization profile is required");
  return user.organizationId;
};
const ownedEvent = async (userId: string, eventId: string) => {
  if (!Types.ObjectId.isValid(eventId))
    throw new HttpError(400, "Invalid event ID");
  const organizationId = await organizationIdFor(userId);
  const event = await EventModel.findOne({
    _id: eventId,
    organizationId,
  }).lean();
  if (!event) throw new HttpError(404, "Event not found");
  return { event, organizationId };
};
const filterFor = (
  organizationId: Types.ObjectId,
  eventId: Types.ObjectId,
  query: ParticipantQuery,
) => {
  const filter: Record<string, unknown> = {
    organizationId,
    eventId,
    status: "confirmed",
  };
  if (query.search) {
    const search = new RegExp(escapeRegex(query.search), "i");
    filter.$or = [
      { "participant.name": search },
      { "participant.email": search },
      { "participant.phone": search },
    ];
  }
  if (query.ticketCategoryId) filter.ticketCategoryId = query.ticketCategoryId;
  if (query.fromDate || query.toDate) {
    filter.registeredAt = {
      ...(query.fromDate ? { $gte: query.fromDate } : {}),
      ...(query.toDate ? { $lte: query.toDate } : {}),
    };
  }
  return filter;
};

export const listParticipants = async (
  userId: string,
  eventId: string,
  query: ParticipantQuery,
) => {
  const { event, organizationId } = await ownedEvent(userId, eventId);
  const filter = filterFor(organizationId, event._id, query);
  const [items, total] = await Promise.all([
    RegistrationModel.find(filter)
      .sort({ registeredAt: -1 })
      .skip((query.page - 1) * query.pageSize)
      .limit(query.pageSize)
      .select(
        "registrationId participant ticketCategoryId status registeredAt answers",
      )
      .populate({ path: "ticketCategoryId", select: "name" })
      .lean(),
    RegistrationModel.countDocuments(filter),
  ]);
  return {
    items,
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      pages: Math.max(1, Math.ceil(total / query.pageSize)),
    },
  };
};

export const getStats = async (userId: string, eventId: string) => {
  const { event, organizationId } = await ownedEvent(userId, eventId);
  const [total, byTicket, overTime] = await Promise.all([
    RegistrationModel.countDocuments({
      organizationId,
      eventId: event._id,
      status: "confirmed",
    }),
    RegistrationModel.aggregate([
      {
        $match: {
          organizationId,
          eventId: event._id,
          status: "confirmed",
        },
      },
      { $group: { _id: "$ticketCategoryId", count: { $sum: 1 } } },
      {
        $lookup: {
          from: "ticketcategories",
          localField: "_id",
          foreignField: "_id",
          as: "ticket",
        },
      },
      { $unwind: { path: "$ticket", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          ticketCategoryId: "$_id",
          name: { $ifNull: ["$ticket.name", "General"] },
          count: 1,
        },
      },
    ]),
    RegistrationModel.aggregate([
      {
        $match: {
          organizationId,
          eventId: event._id,
          status: "confirmed",
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$registeredAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);
  const currentEvent = await EventModel.findOne({
    _id: event._id,
    organizationId,
  })
    .select("capacity registeredCount")
    .lean();
  return {
    total,
    capacity: currentEvent?.capacity ?? 0,
    remainingSeats: Math.max(
      0,
      (currentEvent?.capacity ?? 0) - (currentEvent?.registeredCount ?? 0),
    ),
    byTicket,
    overTime,
  };
};

const csvValue = (value: unknown) => {
  let text = value == null ? "" : String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};
export const toParticipantsCsv = (rows: Array<Record<string, unknown>>) => {
  const headers = [
    "Registration ID",
    "Name",
    "Email",
    "Phone",
    "Ticket",
    "Status",
    "Registered At",
  ];
  const lines = rows.map((row) =>
    [
      row.registrationId,
      (row.participant as { name?: string })?.name,
      (row.participant as { email?: string })?.email,
      (row.participant as { phone?: string })?.phone,
      (row.ticketCategoryId as { name?: string })?.name,
      row.status,
      row.registeredAt,
    ]
      .map(csvValue)
      .join(","),
  );
  return [headers.map(csvValue).join(","), ...lines].join("\r\n");
};
export const exportParticipants = async (
  userId: string,
  eventId: string,
  query: ParticipantQuery,
) => {
  const { event, organizationId } = await ownedEvent(userId, eventId);
  const rows = await RegistrationModel.find(
    filterFor(organizationId, event._id, query),
  )
    .sort({ registeredAt: -1 })
    .select("registrationId participant ticketCategoryId status registeredAt")
    .populate({ path: "ticketCategoryId", select: "name" })
    .lean();
  return toParticipantsCsv(rows as unknown as Array<Record<string, unknown>>);
};
