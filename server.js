import { createServer } from "node:http";

const port = Number.parseInt(process.env.PORT ?? "3000", 10);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error("Invalid PORT");
  process.exit(1);
}

// Failure state lives only in process memory and resets to healthy
// whenever the process restarts.
let unhealthy = false;

function isLoopback(address) {
  return address === "127.0.0.1" || address === "::1" || address === "::ffff:127.0.0.1";
}

const server = createServer((req, res) => {
  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);

  if (req.method === "GET" && url.pathname === "/health") {
    res.writeHead(unhealthy ? 503 : 200, { "content-type": "application/json" });
    res.end(JSON.stringify({ status: unhealthy ? "unhealthy" : "healthy" }));
    return;
  }

  // Protected, local-only failure trigger. It never restarts or
  // terminates the process; it only flips the in-memory flag.
  if (req.method === "POST" && url.pathname === "/__fail") {
    if (!isLoopback(req.socket.remoteAddress ?? "")) {
      res.writeHead(403, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: "forbidden" }));
      return;
    }
    unhealthy = true;
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ status: "unhealthy" }));
    return;
  }

  res.writeHead(404, { "content-type": "application/json" });
  res.end(JSON.stringify({ error: "not_found" }));
});

server.listen(port, "0.0.0.0", () => {
  console.log(`cloudpilot-recovery-validation listening on ${port}`);
});