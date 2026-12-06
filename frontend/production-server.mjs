import { once } from "node:events";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";

const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

process.env.NODE_ENV = "production";
process.env.API_URL = `http://127.0.0.1:${port}`;
// Tells the web app it may trust CLIENT_IP_HEADER: this process sets it on every request.
process.env.WEBAI_CLIENT_IP_HEADER_TRUSTED = "1";
const CLIENT_IP_HEADER = "x-webai-client-ip";

const { default: next } = await import("next");
const { createApp, resolveForwardedClientIp } = await import("../backend/dist/app.js");
const api = createApp();

const frontendDir = fileURLToPath(new URL("./", import.meta.url));
// Resolve the TypeScript Next config and runtime files from the frontend workspace.
process.chdir(frontendDir);

// Next uses these values to construct absolute URLs, including auth redirects.
// Enhance terminates HTTPS on the public origin and forwards to the listener below.
const site = new URL(process.env.NEXT_PUBLIC_SITE_URL || `http://localhost:${port}`);
const web = next({
  dev: false,
  dir: frontendDir,
  hostname: site.hostname,
  port: Number(site.port || (site.protocol === "https:" ? 443 : 80)),
});
await web.prepare();
const render = web.getRequestHandler();

const server = createServer((req, res) => {
  const pathname = (req.url ?? "/").split("?", 1)[0];
  if (/^\/(?:v1|internal)(?:\/|$)|^\/health\/?$/i.test(pathname)) {
    api(req, res);
    return;
  }

  // Resolve the client address once, with the same proxy-hop rule the API uses,
  // so sign-in rate limits cannot be dodged by sending a fake X-Forwarded-For.
  // Any copy of the header sent by the client is discarded first.
  delete req.headers[CLIENT_IP_HEADER];
  req.headers[CLIENT_IP_HEADER] = resolveForwardedClientIp(req.socket.remoteAddress, req.headers["x-forwarded-for"]);

  void render(req, res).catch((error) => {
    console.error("[next] request failed", error);
    if (res.headersSent) {
      res.destroy();
      return;
    }
    res.statusCode = 500;
    res.end("Internal Server Error");
  });
});

server.listen(port, "0.0.0.0");
await once(server, "listening");
console.log(`WebAIServices listening on 0.0.0.0:${port} (PID ${process.pid})`);

let stopping = false;
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    if (stopping) return;
    stopping = true;
    setTimeout(() => process.exit(1), 10_000).unref();
    server.close((error) => {
      if (error) {
        console.error("[server] close failed", error);
        process.exitCode = 1;
      }
      void web.close().catch((error) => {
        console.error("[next] close failed", error);
        process.exitCode = 1;
      });
    });
  });
}
