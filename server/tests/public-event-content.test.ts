import { afterEach, describe, expect, it, vi } from "vitest";
import { Types } from "mongoose";
import { EventModel } from "../src/models/event.model.js";
import { EventPageModel } from "../src/models/event-page.model.js";
import { OrganizationModel } from "../src/models/organization.model.js";
import { TicketCategoryModel } from "../src/models/ticket-category.model.js";
import { HttpError } from "../src/utils/http-error.js";
import { ensureDefaultRegistrationForm } from "../src/services/registration-form.service.js";
import { getPublicEvent } from "../src/services/public-event.service.js";

vi.mock("../src/services/registration-form.service.js", () => ({
  ensureDefaultRegistrationForm: vi.fn(),
}));

afterEach(() => vi.restoreAllMocks());

describe("public event content", () => {
  it("returns the persisted landing page and active ticket categories for its stable public slug", async () => {
    const eventId = new Types.ObjectId();
    const organizationId = new Types.ObjectId();
    const event = {
      _id: eventId,
      organizationId,
      slug: "community-meetup",
      title: "Community Meetup",
      description: "Latest saved description",
      category: "Community",
      status: "published",
      startsAt: new Date(Date.now() + 60 * 60_000),
      endsAt: new Date(Date.now() + 2 * 60 * 60_000),
      timezone: "UTC",
      locationType: "offline",
      organizer: "Community",
      contactEmail: "team@example.com",
      capacity: 10,
      registeredCount: 2,
      registrationsOpen: true,
    };
    const page = {
      template: "editorial",
      theme: {
        primaryColor: "#1d4ed8",
        accentColor: "#0f172a",
        fontFamily: "sans",
      },
      sections: [
        {
          id: "hero",
          type: "hero",
          order: 0,
          heading: "Updated program",
          body: "Current event information",
        },
      ],
    };
    const ticket = {
      _id: new Types.ObjectId(),
      name: "General admission",
      description: "Free entry",
      capacity: 5,
      allocatedCount: 2,
      status: "active",
    };
    const form = {
      fields: [{ key: "email", label: "Email", type: "email", required: true }],
      submitLabel: "Register",
      confirmationMessage: "You're registered.",
    };

    vi.spyOn(EventModel, "findOne").mockReturnValue({
      lean: vi.fn().mockResolvedValue(event),
    } as never);
    vi.spyOn(OrganizationModel, "exists").mockResolvedValue({ _id: organizationId } as never);
    vi.spyOn(EventPageModel, "findOne").mockReturnValue({
      lean: vi.fn().mockResolvedValue(page),
    } as never);
    vi.spyOn(TicketCategoryModel, "find").mockReturnValue({
      sort: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue([ticket]),
      }),
    } as never);
    vi.mocked(ensureDefaultRegistrationForm).mockResolvedValue(form as never);

    const result = await getPublicEvent("community-meetup");

    expect(result.event.title).toBe("Community Meetup");
    expect(result.event).not.toHaveProperty("organizationId");
    expect(result.event).not.toHaveProperty("createdBy");
    expect(result).not.toHaveProperty("registrations");
    expect(result.page?.sections[0]).toMatchObject({
      heading: "Updated program",
      body: "Current event information",
    });
    expect(result.tickets).toEqual([
      expect.objectContaining({
        name: "General admission",
        remainingSeats: 3,
        isAvailable: true,
      }),
    ]);
  });

  it("rejects a stale slug instead of serving a different or unpublished event", async () => {
    const eventQuery = vi.spyOn(EventModel, "findOne").mockReturnValue({
      lean: vi.fn().mockResolvedValue(null),
    } as never);

    await expect(getPublicEvent("old-event-link")).rejects.toMatchObject({
      statusCode: 404,
    } satisfies Partial<HttpError>);
    expect(eventQuery).toHaveBeenCalledWith({
      slug: "old-event-link",
      status: "published",
    });
  });
});
