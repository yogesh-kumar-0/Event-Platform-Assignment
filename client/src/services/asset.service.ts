import type { UploadedAsset } from "../types/asset";
import { API_URL, apiClient } from "./api-client";

export const resolveAssetUrl = (url?: string) => {
  if (!url || !url.startsWith("/")) return url;
  const apiOrigin = new URL(API_URL, window.location.origin).origin;
  return new URL(url, apiOrigin).toString();
};

export const uploadAsset = async (
  file: File,
  folder: string,
): Promise<UploadedAsset> => {
  const form = new FormData();
  form.append("file", file);
  form.append("folder", folder);
  return apiClient<UploadedAsset>("/assets", {
    method: "POST",
    body: form,
  });
};
