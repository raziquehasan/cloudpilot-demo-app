"use strict";

const http = require("node:http");

const port = Number.parseInt(process.env.PORT || "3000", 10);
const host = "0.0.0.0";
const startedAt = Date.now();
let count = 0;

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    res.end(JSON.stringify({ status: "healthy", service: "cloudpilot-demo-app", uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000) }));
    return;
  }

  if (req.url === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(`<!doctype html><html><head><title>CloudPilot Demo</title><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="font:16px system-ui;background:#0b1120;color:#e2e8f0;display:grid;min-height:100vh;place-items:center;text-align:center"><main><h1>CloudPilot Demo App</h1><p>Container started successfully.</p><p><a style="color:#60a5fa" href="/health">Check health endpoint</a></p></main></body></html>`);
    console.log(JSON.stringify({ level: "INFO", event: "http_request", route: "/", at: new Date().toISOString() }));
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not found");
});

const timer = setInterval(() => {
  count += 1;
  console.log(JSON.stringify({ level: "INFO", event: "heartbeat", count, at: new Date().toISOString() }));
  if (count % 3 === 0) {
    console.warn(JSON.stringify({ level: "WARN", event: "test_warning", message: "Synthetic warning for log filters", at: new Date().toISOString() }));
  }
  if (count % 6 === 0) {
    console.error(JSON.stringify({ level: "ERROR", event: "test_error", message: "Synthetic error only; app remains healthy", at: new Date().toISOString() }));
  }
}, 5000);

server.listen(port, host, () => {
  console.log(JSON.stringify({ level: "INFO", event: "server_started", port, at: new Date().toISOString() }));
});

function shutdown(signal) {
  clearInterval(timer);
  console.log(JSON.stringify({ level: "INFO", event: "shutdown", signal, at: new Date().toISOString() }));
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5000).unref();
}

process.once("SIGTERM", () => shutdown("SIGTERM"));
process.once("SIGINT", () => shutdown("SIGINT"));
