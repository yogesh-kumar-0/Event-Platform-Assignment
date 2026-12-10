import { afterEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "./api-client";

describe("apiClient", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("preserves the JSON content type when a request adds custom headers", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ success: true, data: { id: "REG-1" } }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await apiClient<{ id: string }>("/public/events/demo/registrations", {
      method: "POST",
      headers: { "Idempotency-Key": "submission-key-123" },
      body: JSON.stringify({ participant: { name: "Ada" } }),
    });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/public/events/demo/registrations"),
      expect.objectContaining({
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": "submission-key-123",
        },
      }),
    );
  });
});
