import { describe, expect, it } from "vitest";
import { eventEditorPayload, eventToEditorFields } from "./event-editor";
import type { EventRecord } from "../types/event";

const savedEvent: EventRecord = {
  _id: "event-1",
  organizationId: "organization-1",
  title: "Saved event",
  description: "Persisted description",
  category: "Workshop",
  slug: "saved-event",
  status: "published",
  startsAt: "2027-03-10T09:30:00.000Z",
  endsAt: "2027-03-10T11:00:00.000Z",
  timezone: "Europe/London",
  locationType: "offline",
  venue: {
    name: "Main hall",
    address: "12 Example Road",
    city: "London",
    country: "United Kingdom",
  },
  organizer: "Example Organization",
  contactEmail: "events@example.com",
  contactPhone: "+44 20 1234 5678",
  capacity: 120,
  registeredCount: 8,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-02T00:00:00.000Z",
};

describe("existing event editor data", () => {
  it("hydrates saved values and builds a round-trip update without losing hidden venue data", () => {
    const fields = eventToEditorFields(savedEvent);
    const payload = eventEditorPayload(fields, savedEvent);

    expect(fields).toMatchObject({
      title: savedEvent.title,
      description: savedEvent.description,
      category: savedEvent.category,
      locationType: savedEvent.locationType,
      venueName: savedEvent.venue?.name,
      address: savedEvent.venue?.address,
      organizer: savedEvent.organizer,
      contactEmail: savedEvent.contactEmail,
      contactPhone: savedEvent.contactPhone,
      capacity: savedEvent.capacity,
    });
    expect(payload).toMatchObject({
      title: savedEvent.title,
      description: savedEvent.description,
      category: savedEvent.category,
      timezone: savedEvent.timezone,
      venue: savedEvent.venue,
    });
    expect(new Date(payload.startsAt).toISOString()).toBe(
      new Date(savedEvent.startsAt).toISOString(),
    );
    expect(new Date(payload.endsAt).toISOString()).toBe(
      new Date(savedEvent.endsAt).toISOString(),
    );
  });
});
