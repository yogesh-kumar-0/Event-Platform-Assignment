export type UploadedAsset = {
  _id: string;
  provider: "local" | "cloudinary";
  storageKey: string;
  publicId?: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
};
