import { app } from "./app.js";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";
import { ensurePlatformAdmin } from "./services/admin.service.js";
import { removeLegacyUsernameIndex } from "./models/user.model.js";

try {
  await connectDatabase();
  if (await removeLegacyUsernameIndex())
    console.info("Removed obsolete users.username_1 unique index");
  await ensurePlatformAdmin();
  app.listen(env.port, () => console.log(`API listening on port ${env.port}`));
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Unable to initialize the server.\n${message}`);
  process.exitCode = 1;
}
