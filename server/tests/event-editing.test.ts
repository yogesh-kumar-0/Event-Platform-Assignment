import { afterEach, describe, expect, it, vi } from "vitest";
import { Types } from "mongoose";
import { EventModel } from "../src/models/event.model.js";
import { UserModel } from "../src/models/user.model.js";
import { updateEvent } from "../src/services/event.service.js";
import { HttpError } from "../src/utils/http-error.js";

afterEach(() => vi.restoreAllMocks());

describe("updating an existing event", () => {
  it("keeps its public slug when the event title changes", async () => {
    const userId = new Types.ObjectId().toString();
    const organizationId = new Types.ObjectId();
    const eventId = new Types.ObjectId().toString();
    const existing = {
      _id: new Types.ObjectId(eventId),
      organizationId,
      title: "Original title",
      slug: "original-title",
      registeredCount: 0,
    };
    const updated = {
      ...existing,
      title: "Revised title",
      toObject() {
        return { ...this };
      },
    };

    vi.spyOn(UserModel, "findById").mockReturnValue({
      select: vi.fn().mockResolvedValue({ organizationId }),
    } as never);
    vi.spyOn(EventModel, "findOne").mockResolvedValue(existing as never);
    const saveSpy = vi
      .spyOn(EventModel, "findOneAndUpdate")
      .mockResolvedValue(updated as never);

    const result = await updateEvent(userId, eventId, {
      title: "Revised title",
    });

    expect(result.slug).toBe("original-title");
    expect(saveSpy).toHaveBeenCalledWith(
      { _id: eventId, organizationId },
      { $set: { title: "Revised title" } },
      { returnDocument: "after", runValidators: true },
    );
  });

  it("does not update an event owned by another organization", async () => {
    const userId = new Types.ObjectId().toString();
    const organizationId = new Types.ObjectId();
    const eventId = new Types.ObjectId().toString();
    const findOwnedEvent = vi
      .spyOn(EventModel, "findOne")
      .mockResolvedValue(null);
    const saveSpy = vi.spyOn(EventModel, "findOneAndUpdate");

    vi.spyOn(UserModel, "findById").mockReturnValue({
      select: vi.fn().mockResolvedValue({ organizationId }),
    } as never);

    await expect(
      updateEvent(userId, eventId, { title: "Not yours" }),
    ).rejects.toMatchObject({
      statusCode: 404,
      message: "Event not found",
    } satisfies Partial<HttpError>);

    expect(findOwnedEvent).toHaveBeenCalledWith({ _id: eventId, organizationId });
    expect(saveSpy).not.toHaveBeenCalled();
  });
});
