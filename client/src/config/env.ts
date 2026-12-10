const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
export const clientEnv = {
  apiUrl:
    configuredApiUrl ||
    (import.meta.env.DEV ? "http://localhost:4000/api" : ""),
};
if (!clientEnv.apiUrl)
  throw new Error("VITE_API_URL is required for a production frontend build");
