// Environment first, then error monitoring, before anything else is loaded.
import "@/env";
import { captureServerError } from "@/instrument";
import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import helmet from "helmet";
import { env } from "@/env";
import { errors, fail, send } from "@/lib/api/response";
import { authenticate } from "@/lib/auth/session";
import { trustedProxyHops } from "@/lib/security/request";
import { crmRouter } from "@/routes/crm";
import { internalRouter } from "@/routes/internal";
import { publicRouter } from "@/routes/public";

/** Re-exported for the single-process production server (frontend/production-server.mjs). */
export { resolveForwardedClientIp } from "@/lib/security/request";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  // Behind one reverse proxy (Enhance's web server): trust only the X-Forwarded-For entry it appends.
  app.set("trust proxy", trustedProxyHops());

  // JSON-only API: nothing may be loaded or framed from its responses.
  app.use(
    helmet({
      contentSecurityPolicy: { useDefaults: false, directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } },
      crossOriginResourcePolicy: { policy: "same-site" },
    }),
  );
  app.use(
    cors({
      origin: (origin, cb) => cb(null, !origin || env.webOrigins.includes(origin)),
      methods: ["GET", "POST", "PATCH", "DELETE"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Demo-Member"],
      maxAge: 600,
    }),
  );
  // CSV import bodies are larger; only that route accepts them (parsed first, so the global limit skips it).
  app.use("/v1/leads/import", express.json({ limit: "3mb" }));
  app.use(express.json({ limit: "64kb", type: "application/json" }));

  app.get("/health", (_req, res) => {
    res.json({ ok: true, data: { status: "up", time: new Date().toISOString() } });
  });

  app.use("/internal", internalRouter);
  app.use("/v1", publicRouter);
  app.use("/v1", authenticate, crmRouter);

  app.use((_req, res) => send(res, fail(404, "not_found", "Endpoint not found.")));

  const onError: ErrorRequestHandler = (error, _req, res, _next) => {
    const type = (error as { type?: string }).type;
    if (type === "entity.too.large") return send(res, fail(413, "payload_too_large", "The request body is too large."));
    if (type === "entity.parse.failed") return send(res, errors.badRequest("The JSON body could not be parsed."));
    console.error("[api] unhandled", error);
    captureServerError(error);
    send(res, errors.internal());
  };
  app.use(onError);
  return app;
}
