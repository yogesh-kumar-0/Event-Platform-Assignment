import { describe, expect, it } from "vitest";
import {
  createEventSchema,
  updateEventSchema,
} from "../src/validators/event.validators.js";

const eventInput = {
  title: "Two-day workshop",
  category: "Workshop",
  startsAt: "2026-12-10T23:07:00.000Z",
  endsAt: "2026-12-11T01:07:00.000Z",
  locationType: "offline",
  venue: { name: "Main hall" },
  organizer: "Event team",
  contactEmail: "events@example.com",
};

describe("event schedule validation", () => {
  it("accepts events whose end date is after the start date", () => {
    expect(createEventSchema.safeParse(eventInput).success).toBe(true);
  });

  it("rejects event schedules that end before they start", () => {
    expect(
      createEventSchema.safeParse({
        ...eventInput,
        endsAt: "2026-12-10T22:07:00.000Z",
      }).success,
    ).toBe(false);
  });

  it("accepts partial updates while ignoring client-supplied ownership fields", () => {
    const result = updateEventSchema.safeParse({
      title: "Revised title",
      organizationId: "another-organization",
      slug: "client-selected-slug",
    });

    expect(result.success).toBe(true);
    if (result.success)
      expect(result.data).toEqual({ title: "Revised title" });
  });

  it("rejects partial updates with an invalid event schedule", () => {
    expect(
      updateEventSchema.safeParse({
        startsAt: "2026-12-11T10:00:00.000Z",
        endsAt: "2026-12-10T10:00:00.000Z",
      }).success,
    ).toBe(false);
  });
});
