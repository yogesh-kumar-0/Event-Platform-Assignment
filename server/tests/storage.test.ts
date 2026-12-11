import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  LocalStorageService,
  uploadTempDirectory,
} from "../src/services/storage.service.js";
import { validateImageFile } from "../src/utils/file-validation.js";

const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0]);

describe("file storage", () => {
  it("validates image content and stores local files safely", async () => {
    const temp = path.join(uploadTempDirectory, "storage-test.png");
    await mkdir(path.dirname(temp), { recursive: true });
    await writeFile(temp, png);
    await validateImageFile(
      { path: temp, mimetype: "image/png", size: png.length },
      1000,
    );
    const storage = new LocalStorageService();
    const stored = await storage.upload(
      {
        path: temp,
        originalName: "logo.png",
        mimeType: "image/png",
        sizeBytes: png.length,
      },
      "organization/logo",
    );
    expect(stored.provider).toBe("local");
    expect(stored.storageKey).toMatch(/^organization-logo\/[a-f0-9-]+\.png$/);
    expect(stored.url).toMatch(
      /^\/api\/assets\/file\/organization-logo\/[a-f0-9-]+\.png$/,
    );
    await storage.delete(stored);
  });

  it("rejects a file whose content does not match its MIME type", async () => {
    const temp = path.join(uploadTempDirectory, "invalid.png");
    await mkdir(path.dirname(temp), { recursive: true });
    await writeFile(temp, Buffer.from("not an image"));
    await expect(
      validateImageFile({ path: temp, mimetype: "image/png", size: 12 }, 1000),
    ).rejects.toThrow("content");
    await rm(temp, { force: true });
  });
});
