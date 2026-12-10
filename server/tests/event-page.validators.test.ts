import { describe, expect, it } from "vitest";
import { eventPageSchema } from "../src/validators/event-page.validators.js";

const config = (imageUrl: string) => ({
  template: "editorial" as const,
  theme: {
    primaryColor: "#1d4ed8",
    accentColor: "#0f172a",
    fontFamily: "sans" as const,
  },
  sections: [
    {
      id: "hero",
      type: "hero" as const,
      order: 0,
      imageUrl,
    },
  ],
});

describe("event page image URL validation", () => {
  it("accepts local uploaded image paths and hosted HTTPS images", () => {
    expect(
      eventPageSchema.safeParse(
        config("/api/assets/file/events-123/banner/image.png"),
      ).success,
    ).toBe(true);
    expect(
      eventPageSchema.safeParse(
        config("/api/assets/file/events-123%2Fimage.png"),
      ).success,
    ).toBe(true);
    expect(
      eventPageSchema.safeParse(
        config("https://res.cloudinary.com/example/image/upload/banner.png"),
      ).success,
    ).toBe(true);
  });

  it("rejects local paths that traverse outside the uploads directory", () => {
    expect(
      eventPageSchema.safeParse(
        config("/api/assets/file/events-123/../private.png"),
      ).success,
    ).toBe(false);
  });
});
