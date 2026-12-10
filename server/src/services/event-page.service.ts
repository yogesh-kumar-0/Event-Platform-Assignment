import { Types } from "mongoose";
import { EventModel } from "../models/event.model.js";
import { EventPageModel } from "../models/event-page.model.js";
import { UserModel } from "../models/user.model.js";
import { HttpError } from "../utils/http-error.js";
import type { EventPageInput } from "../validators/event-page.validators.js";

const defaultSections = [
  {
    id: "hero",
    type: "hero" as const,
    order: 0,
    heading: "Your event starts here",
    body: "Share the experience, invite your audience and make every moment count.",
  },
  {
    id: "highlights",
    type: "highlights" as const,
    order: 1,
    heading: "Why attend?",
    items: [
      {
        title: "Meaningful connections",
        description: "Meet people who share your curiosity.",
      },
      {
        title: "Practical insights",
        description: "Leave with ideas you can use.",
      },
    ],
  },
  {
    id: "about",
    type: "about" as const,
    order: 2,
    heading: "About the event",
    body: "Tell your audience what makes this gathering worth their time.",
  },
  {
    id: "schedule",
    type: "schedule" as const,
    order: 3,
    heading: "Event schedule",
  },
  {
    id: "speakers",
    type: "speakers" as const,
    order: 4,
    heading: "Speakers and guests",
    items: [],
  },
  {
    id: "sponsors",
    type: "sponsors" as const,
    order: 5,
    heading: "Our sponsors",
    items: [],
  },
  { id: "venue", type: "venue" as const, order: 6, heading: "Venue details" },
  {
    id: "faq",
    type: "faq" as const,
    order: 7,
    heading: "Frequently asked questions",
    items: [],
  },
  {
    id: "contact",
    type: "contact" as const,
    order: 8,
    heading: "Have a question?",
  },
];
const defaultConfig = {
  template: "editorial" as const,
  theme: {
    primaryColor: "#1d4ed8",
    accentColor: "#0f172a",
    fontFamily: "sans" as const,
  },
  sections: defaultSections,
};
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
  const event = await EventModel.findOne({
    _id: eventId,
    organizationId,
  }).lean();
  if (!event) throw new HttpError(404, "Event not found");
  return { organizationId, event };
};
export const getPage = async (userId: string, eventId: string) => {
  const { organizationId } = await ownedEvent(userId, eventId);
  const page = await EventPageModel.findOneAndUpdate(
    { eventId },
    {
      $setOnInsert: { eventId: new Types.ObjectId(eventId), ...defaultConfig },
    },
    {
      upsert: true,
      returnDocument: "after",
      setDefaultsOnInsert: true,
    },
  ).lean();
  return { ...page, organizationId };
};
export const savePage = async (
  userId: string,
  eventId: string,
  input: EventPageInput,
) => {
  const { organizationId } = await ownedEvent(userId, eventId);
  const sections = [...input.sections]
    .sort((a, b) => a.order - b.order)
    .map((section, order) => ({ ...section, order }));
  const page = await EventPageModel.findOneAndUpdate(
    { eventId },
    {
      $set: { template: input.template, theme: input.theme, sections },
      $setOnInsert: { eventId: new Types.ObjectId(eventId) },
    },
    { upsert: true, returnDocument: "after", runValidators: true },
  ).lean();
  return { ...page, organizationId };
};
