import { EventModel } from "../models/event.model.js";
import { EventPageModel } from "../models/event-page.model.js";
import { OrganizationModel } from "../models/organization.model.js";
import { TicketCategoryModel } from "../models/ticket-category.model.js";
import { UploadedAssetModel } from "../models/uploaded-asset.model.js";
import { ensureDefaultRegistrationForm } from "./registration-form.service.js";
import { HttpError } from "../utils/http-error.js";
export const getPublicEvent = async (slug: string) => {
  const event = await EventModel.findOne({
    slug: slug.toLowerCase(),
    status: "published",
  }).lean();
  if (!event) throw new HttpError(404, "Event not found");
  const organizationIsActive = await OrganizationModel.exists({
    _id: event.organizationId,
    isActive: true,
  });
  if (!organizationIsActive) throw new HttpError(404, "Event not found");
  const [page, form, tickets] = await Promise.all([
    EventPageModel.findOne({ eventId: event._id }).lean(),
    ensureDefaultRegistrationForm(event._id),
    TicketCategoryModel.find({ eventId: event._id, status: "active" })
      .sort({ "metadata.sortOrder": 1, createdAt: 1 })
      .lean(),
  ]);
  const assetIds = [event.bannerAssetId, event.logoAssetId].filter(Boolean);
  const assets = assetIds.length
    ? await UploadedAssetModel.find({
        _id: { $in: assetIds },
        organizationId: event.organizationId,
      })
        .select("_id url")
        .lean()
    : [];
  const assetUrlById = new Map(
    assets.map((asset) => [String(asset._id), asset.url]),
  );
  const now = new Date();
  const remainingSeats = Math.max(0, event.capacity - event.registeredCount);
  const registrationsOpen =
    event.registrationsOpen &&
    event.startsAt > now &&
    event.endsAt > now &&
    remainingSeats > 0;
  return {
    event: {
      _id: event._id,
      title: event.title,
      slug: event.slug,
      bannerUrl: event.bannerAssetId
        ? assetUrlById.get(String(event.bannerAssetId))
        : undefined,
      logoUrl: event.logoAssetId
        ? assetUrlById.get(String(event.logoAssetId))
        : undefined,
      description: event.description,
      category: event.category,
      startsAt: event.startsAt,
      endsAt: event.endsAt,
      timezone: event.timezone,
      locationType: event.locationType,
      venue: event.venue,
      organizer: event.organizer,
      contactEmail: event.contactEmail,
      contactPhone: event.contactPhone,
      capacity: event.capacity,
      registeredCount: event.registeredCount,
      remainingSeats,
      registrationsOpen,
    },
    page: page
      ? { template: page.template, theme: page.theme, sections: page.sections }
      : null,
    form: form
      ? {
          fields: form.fields,
          submitLabel: form.submitLabel,
          confirmationMessage: form.confirmationMessage,
        }
      : null,
    tickets: tickets.map((ticket) => ({
      _id: ticket._id,
      name: ticket.name,
      description: ticket.description,
      capacity: ticket.capacity,
      allocatedCount: ticket.allocatedCount,
      remainingSeats: Math.max(0, ticket.capacity - ticket.allocatedCount),
      isAvailable:
        registrationsOpen &&
        ticket.capacity > ticket.allocatedCount &&
        (!ticket.registrationStartsAt || ticket.registrationStartsAt <= now) &&
        (!ticket.registrationEndsAt || ticket.registrationEndsAt > now),
      registrationStartsAt: ticket.registrationStartsAt,
      registrationEndsAt: ticket.registrationEndsAt,
    })),
  };
};
