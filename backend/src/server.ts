import "@/env";
import "@/instrument";
import { env } from "@/env";
import { createApp } from "@/app";

const app = createApp();
const server = app.listen(env.port, () => {
  console.log(`API listening on http://localhost:${env.port} (allowed web origins: ${env.webOrigins.join(", ")})`);
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  });
}
