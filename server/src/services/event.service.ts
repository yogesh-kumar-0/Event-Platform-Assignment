import { Types } from "mongoose";
import { EventModel } from "../models/event.model.js";
import { RegistrationModel } from "../models/registration.model.js";
import { UploadedAssetModel } from "../models/uploaded-asset.model.js";
import { UserModel } from "../models/user.model.js";
import { HttpError } from "../utils/http-error.js";
import type { EventStatus } from "../types/models.js";

export interface EventInput {
  title: string;
  description?: string;
  category: string;
  startsAt: Date;
  endsAt: Date;
  timezone: string;
  locationType: "online" | "offline";
  venue?: {
    name?: string;
    address?: string;
    city?: string;
    country?: string;
    onlineUrl?: string;
  };
  organizer: string;
  contactEmail: string;
  contactPhone?: string;
  capacity: number;
  bannerAssetId?: string;
  logoAssetId?: string;
  status: "draft" | "published";
}

const userOrganizationId = async (userId: string): Promise<Types.ObjectId> => {
  const user = await UserModel.findById(userId).select("organizationId");
  if (!user?.organizationId)
    throw new HttpError(403, "Organization profile is required");
  return user.organizationId;
};

const slugify = (value: string): string =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const uniqueSlug = async (
  title: string,
  excludeId?: Types.ObjectId,
): Promise<string> => {
  const base = slugify(title) || "event";
  let slug = base;
  let suffix = 2;
  while (
    await EventModel.exists({
      slug,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    })
  )
    slug = `${base}-${suffix++}`;
  return slug;
};

const toEventDocument = (
  input: EventInput,
  organizationId: Types.ObjectId,
  userId: string,
  slug: string,
) => ({
  organizationId,
  createdBy: new Types.ObjectId(userId),
  title: input.title,
  description: input.description,
  category: input.category,
  startsAt: input.startsAt,
  endsAt: input.endsAt,
  timezone: input.timezone,
  locationType: input.locationType,
  venue: input.venue,
  organizer: input.organizer,
  contactEmail: input.contactEmail,
  contactPhone: input.contactPhone,
  capacity: input.capacity,
  status: input.status,
  slug,
  ...(input.bannerAssetId
    ? { bannerAssetId: new Types.ObjectId(input.bannerAssetId) }
    : {}),
  ...(input.logoAssetId
    ? { logoAssetId: new Types.ObjectId(input.logoAssetId) }
    : {}),
});

export const createEvent = async (userId: string, input: EventInput) => {
  const organizationId = await userOrganizationId(userId);
  const assetIds = [input.bannerAssetId, input.logoAssetId].filter(
    (assetId): assetId is string => Boolean(assetId),
  );
  if (assetIds.length) {
    const assets = await UploadedAssetModel.countDocuments({
      _id: { $in: assetIds },
      organizationId,
    });
    if (assets !== new Set(assetIds).size)
      throw new HttpError(400, "One or more event images are unavailable");
  }
  const event = new EventModel(
    toEventDocument(
      input,
      organizationId,
      userId,
      await uniqueSlug(input.title),
    ),
  );
  await event.save();
  return event.toObject();
};

export const updateEvent = async (
  userId: string,
  eventId: string,
  input: Partial<EventInput>,
) => {
  if (!Types.ObjectId.isValid(eventId))
    throw new HttpError(400, "Invalid event ID");
  const organizationId = await userOrganizationId(userId);
  const existing = await EventModel.findOne({ _id: eventId, organizationId });
  if (!existing) throw new HttpError(404, "Event not found");
  const assetIds = [input.bannerAssetId, input.logoAssetId].filter(
    (assetId): assetId is string => Boolean(assetId),
  );
  if (assetIds.length) {
    const assets = await UploadedAssetModel.countDocuments({
      _id: { $in: assetIds },
      organizationId,
    });
    if (assets !== new Set(assetIds).size)
      throw new HttpError(400, "One or more event images are unavailable");
  }
  if (input.capacity !== undefined && input.capacity < existing.registeredCount)
    throw new HttpError(
      400,
      "Capacity cannot be lower than current registrations",
    );
  const update: Record<string, unknown> = { ...input };
  if (input.bannerAssetId)
    update.bannerAssetId = new Types.ObjectId(input.bannerAssetId);
  if (input.logoAssetId)
    update.logoAssetId = new Types.ObjectId(input.logoAssetId);
  const updated = await EventModel.findOneAndUpdate(
    { _id: eventId, organizationId },
    { $set: update },
    { returnDocument: "after", runValidators: true },
  );
  if (!updated) throw new HttpError(404, "Event not found");
  return updated.toObject();
};

export const getEvent = async (userId: string, eventId: string) => {
  if (!Types.ObjectId.isValid(eventId))
    throw new HttpError(400, "Invalid event ID");
  const organizationId = await userOrganizationId(userId);
  const event = await EventModel.findOne({
    _id: eventId,
    organizationId,
  }).lean();
  if (!event) throw new HttpError(404, "Event not found");
  const assetIds = [event.bannerAssetId, event.logoAssetId].filter(Boolean);
  const assets = assetIds.length
    ? await UploadedAssetModel.find({
        _id: { $in: assetIds },
        organizationId,
      })
        .select("_id url")
        .lean()
    : [];
  const assetUrlById = new Map(
    assets.map((asset) => [String(asset._id), asset.url]),
  );
  return {
    ...event,
    bannerUrl: event.bannerAssetId
      ? assetUrlById.get(String(event.bannerAssetId))
      : undefined,
    logoUrl: event.logoAssetId
      ? assetUrlById.get(String(event.logoAssetId))
      : undefined,
    remainingSeats: Math.max(0, event.capacity - event.registeredCount),
  };
};

export const listEvents = async (
  userId: string,
  input: {
    page: number;
    pageSize: number;
    status?: EventStatus | undefined;
  },
) => {
  const organizationId = await userOrganizationId(userId);
  const filter = {
    organizationId,
    ...(input.status ? { status: input.status } : {}),
  };
  const [items, total] = await Promise.all([
    EventModel.find(filter)
      .sort({ startsAt: 1 })
      .skip((input.page - 1) * input.pageSize)
      .limit(input.pageSize)
      .lean(),
    EventModel.countDocuments(filter),
  ]);
  return {
    items: items.map((event) => ({
      ...event,
      remainingSeats: Math.max(0, event.capacity - event.registeredCount),
    })),
    pagination: {
      page: input.page,
      pageSize: input.pageSize,
      total,
      pages: Math.max(1, Math.ceil(total / input.pageSize)),
    },
  };
};

export const getDashboardSummary = async (userId: string) => {
  const organizationId = await userOrganizationId(userId);
  const now = new Date();
  const firstTrendMonth = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1),
  );
  const trendMonths = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      Date.UTC(
        firstTrendMonth.getUTCFullYear(),
        firstTrendMonth.getUTCMonth() + index,
        1,
      ),
    );
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
  });
  const [
    eventCounts,
    registrationCounts,
    registrationTrendRows,
    activeEvents,
    upcomingCount,
    upcomingEvents,
    recentRegistrations,
  ] = await Promise.all([
    EventModel.aggregate<{ _id: string; count: number }>([
      { $match: { organizationId } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    RegistrationModel.aggregate<{ _id: null; count: number }>([
      { $match: { organizationId, status: "confirmed" } },
      { $group: { _id: null, count: { $sum: 1 } } },
    ]),
    RegistrationModel.aggregate<{ _id: string; count: number }>([
      {
        $match: {
          organizationId,
          status: "confirmed",
          registeredAt: { $gte: firstTrendMonth, $lte: now },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: "$registeredAt",
              timezone: "UTC",
            },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    EventModel.countDocuments({
      organizationId,
      status: "published",
      startsAt: { $lte: now },
      endsAt: { $gte: now },
    }),
    EventModel.countDocuments({
      organizationId,
      status: "published",
      startsAt: { $gt: now },
    }),
    EventModel.find({
      organizationId,
      status: "published",
      startsAt: { $gt: now },
    })
      .sort({ startsAt: 1 })
      .limit(5)
      .select("title slug startsAt endsAt capacity registeredCount status")
      .lean(),
    RegistrationModel.find({ organizationId })
      .sort({ registeredAt: -1 })
      .limit(6)
      .select("registrationId participant eventId registeredAt status")
      .populate({ path: "eventId", select: "title" })
      .lean(),
  ]);
  const past = await EventModel.countDocuments({
    organizationId,
    $or: [{ status: "completed" }, { endsAt: { $lt: now } }],
  });
  const registrationCountsByMonth = new Map(
    registrationTrendRows.map((row) => [row._id, row.count]),
  );
  return {
    totals: {
      totalEvents: eventCounts.reduce((sum, item) => sum + item.count, 0),
      activeEvents,
      totalRegistrations: registrationCounts[0]?.count ?? 0,
      upcomingEvents: upcomingCount,
      pastEvents: past,
    },
    registrationTrend: trendMonths.map((month) => ({
      month,
      registrations: registrationCountsByMonth.get(month) ?? 0,
    })),
    upcomingEvents,
    recentRegistrations,
  };
};

export const setPublishing = async (
  userId: string,
  eventId: string,
  action: "publish" | "unpublish" | "close" | "open" | "cancel",
) => {
  if (!Types.ObjectId.isValid(eventId))
    throw new HttpError(400, "Invalid event ID");
  const organizationId = await userOrganizationId(userId);
  const event = await EventModel.findOne({ _id: eventId, organizationId });
  if (!event) throw new HttpError(404, "Event not found");
  if (action === "publish") {
    if (event.endsAt <= new Date())
      throw new HttpError(400, "Past events cannot be published");
    event.status = "published";
    event.publishedAt = new Date();
  }
  if (action === "unpublish") event.status = "draft";
  if (action === "cancel") event.status = "cancelled";
  if (action === "close") event.registrationsOpen = false;
  if (action === "open") {
    if (event.status !== "published")
      throw new HttpError(
        400,
        "Only published events can accept registrations",
      );
    event.registrationsOpen = true;
  }
  await event.save();
  return {
    ...event.toObject(),
    remainingSeats: Math.max(0, event.capacity - event.registeredCount),
  };
};

export const deleteEvent = async (userId: string, eventId: string) => {
  if (!Types.ObjectId.isValid(eventId))
    throw new HttpError(400, "Invalid event ID");
  const organizationId = await userOrganizationId(userId);
  const event = await EventModel.findOne({ _id: eventId, organizationId });
  if (!event) throw new HttpError(404, "Event not found");
  if (event.registeredCount > 0)
    throw new HttpError(409, "Events with registrations cannot be deleted");
  await EventModel.deleteOne({ _id: event._id });
};
