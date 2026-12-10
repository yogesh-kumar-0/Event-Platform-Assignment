import { Types } from "mongoose";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EventModel } from "../src/models/event.model.js";
import { TicketCategoryModel } from "../src/models/ticket-category.model.js";
import { allocateCapacity } from "../src/services/ticket-category.service.js";

describe("ticket capacity allocation", () => {
  afterEach(() => vi.restoreAllMocks());

  it("allows only one concurrent request for the final event and ticket seat", async () => {
    let eventSeats = 1;
    let ticketSeats = 1;
    vi.spyOn(EventModel, "findOneAndUpdate").mockImplementation(() => {
      if (eventSeats === 0) return Promise.resolve(null) as never;
      eventSeats -= 1;
      return Promise.resolve({ registeredCount: 1, capacity: 1 }) as never;
    });
    vi.spyOn(TicketCategoryModel, "findOneAndUpdate").mockImplementation(() => {
      if (ticketSeats === 0) return Promise.resolve(null) as never;
      ticketSeats -= 1;
      return Promise.resolve({ allocatedCount: 1, capacity: 1 }) as never;
    });

    const results = await Promise.allSettled([
      allocateCapacity(new Types.ObjectId(), new Types.ObjectId()),
      allocateCapacity(new Types.ObjectId(), new Types.ObjectId()),
    ]);

    expect(
      results.filter((result) => result.status === "fulfilled"),
    ).toHaveLength(1);
    expect(
      results.filter((result) => result.status === "rejected"),
    ).toHaveLength(1);
  });
});
