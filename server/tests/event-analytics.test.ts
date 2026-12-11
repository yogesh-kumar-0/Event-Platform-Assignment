import { afterEach, describe, expect, it, vi } from "vitest";
import { Types } from "mongoose";
import { EventModel } from "../src/models/event.model.js";
import { RegistrationModel } from "../src/models/registration.model.js";
import { UserModel } from "../src/models/user.model.js";
import { getDashboardSummary } from "../src/services/event.service.js";

afterEach(() => vi.restoreAllMocks());

const queryResult = (value: unknown) => ({
  sort: vi.fn().mockReturnThis(),
  limit: vi.fn().mockReturnThis(),
  select: vi.fn().mockReturnThis(),
  populate: vi.fn().mockReturnThis(),
  lean: vi.fn().mockResolvedValue(value),
});

const mockOrganization = (organizationId: Types.ObjectId) => {
  vi.spyOn(UserModel, "findById").mockReturnValue({
    select: vi.fn().mockResolvedValue({ organizationId }),
  } as never);
};

describe("organization dashboard analytics", () => {
  it("computes insights from persisted records scoped to the current organization", async () => {
    const organizationId = new Types.ObjectId();
    const userId = new Types.ObjectId().toString();
    const upcoming = [
      {
        _id: new Types.ObjectId(),
        organizationId,
        title: "Next meetup",
        startsAt: new Date("2027-01-01T10:00:00Z"),
        endsAt: new Date("2027-01-01T12:00:00Z"),
        capacity: 50,
        registeredCount: 12,
        status: "published",
      },
    ];
    const recent = [
      {
        registrationId: "REG-1",
        organizationId,
        participant: { name: "Ada Lovelace", email: "ada@example.com" },
        registeredAt: new Date("2026-12-01T10:00:00Z"),
        status: "confirmed",
        eventId: { title: "Next meetup" },
      },
    ];
    mockOrganization(organizationId);
    const eventAggregate = vi
      .spyOn(EventModel, "aggregate")
      .mockResolvedValue([
        { _id: "published", count: 2 },
        { _id: "draft", count: 1 },
      ] as never);
    const registrationAggregate = vi
      .spyOn(RegistrationModel, "aggregate")
      .mockResolvedValue(
        [
          { _id: null, count: 7 },
          {
            _id: `${new Date().getUTCFullYear()}-${String(new Date().getUTCMonth() + 1).padStart(2, "0")}`,
            count: 3,
          },
        ] as never,
      );
    const eventCounts = vi
      .spyOn(EventModel, "countDocuments")
      .mockImplementation((filter) => {
        const criteria = filter ?? {};
        if ("$or" in criteria) return Promise.resolve(3) as never;
        if (
          "startsAt" in criteria &&
          criteria.startsAt &&
          typeof criteria.startsAt === "object" &&
          "$gt" in criteria.startsAt
        )
          return Promise.resolve(1) as never;
        return Promise.resolve(2) as never;
      });
    const upcomingQuery = queryResult(upcoming);
    const recentQuery = queryResult(recent);
    const eventList = vi
      .spyOn(EventModel, "find")
      .mockReturnValue(upcomingQuery as never);
    const registrationList = vi
      .spyOn(RegistrationModel, "find")
      .mockReturnValue(recentQuery as never);

    const summary = await getDashboardSummary(userId);

    expect(summary.totals).toEqual({
      totalEvents: 3,
      activeEvents: 2,
      totalRegistrations: 7,
      upcomingEvents: 1,
      pastEvents: 3,
    });
    expect(summary.upcomingEvents).toEqual(upcoming);
    expect(summary.recentRegistrations).toEqual(recent);
    expect(summary.registrationTrend).toHaveLength(6);
    expect(summary.registrationTrend[5]).toMatchObject({
      month: `${new Date().getUTCFullYear()}-${String(new Date().getUTCMonth() + 1).padStart(2, "0")}`,
      registrations: 3,
    });
    expect(eventAggregate.mock.calls[0]?.[0][0]).toMatchObject({
      $match: { organizationId },
    });
    expect(registrationAggregate.mock.calls[0]?.[0][0]).toMatchObject({
      $match: { organizationId, status: "confirmed" },
    });
    expect(registrationAggregate.mock.calls[1]?.[0][0]).toMatchObject({
      $match: {
        organizationId,
        status: "confirmed",
        registeredAt: { $gte: expect.any(Date), $lte: expect.any(Date) },
      },
    });
    expect(eventCounts.mock.calls.every(([filter]) =>
      Boolean(
        filter &&
          "organizationId" in filter &&
          String(filter.organizationId) === String(organizationId),
      ),
    )).toBe(true);
    expect(eventList.mock.calls[0]?.[0]).toMatchObject({ organizationId });
    expect(registrationList.mock.calls[0]?.[0]).toMatchObject({
      organizationId,
    });
  });

  it("returns zero counts and empty lists when the organization has no data", async () => {
    const organizationId = new Types.ObjectId();
    mockOrganization(organizationId);
    vi.spyOn(EventModel, "aggregate").mockResolvedValue([] as never);
    vi.spyOn(RegistrationModel, "aggregate").mockResolvedValue([] as never);
    vi.spyOn(EventModel, "countDocuments").mockResolvedValue(0 as never);
    vi.spyOn(EventModel, "find").mockReturnValue(queryResult([]) as never);
    vi.spyOn(RegistrationModel, "find").mockReturnValue(queryResult([]) as never);

    const summary = await getDashboardSummary(new Types.ObjectId().toString());

    expect(summary.totals).toEqual({
      totalEvents: 0,
      activeEvents: 0,
      totalRegistrations: 0,
      upcomingEvents: 0,
      pastEvents: 0,
    });
    expect(summary.registrationTrend).toHaveLength(6);
    expect(summary.registrationTrend.every((month) => month.registrations === 0)).toBe(true);
    expect(summary.upcomingEvents).toEqual([]);
    expect(summary.recentRegistrations).toEqual([]);
  });
});
