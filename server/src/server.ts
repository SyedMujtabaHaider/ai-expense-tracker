import "dotenv/config";

import { env } from "./config/env";
import { logger } from "./config/logger";
import { createApp } from "./app";

const app = createApp();

app.listen(env.PORT, () => {
  logger.info("Server listening", { port: env.PORT, nodeEnv: env.NODE_ENV });
});

