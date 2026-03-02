const http = require("http");
const { URL } = require("url");

const port = process.env.PORT || 3000;
const host = process.env.HOST || (process.env.RENDER ? "0.0.0.0" : "127.0.0.1");
const appName = process.env.APP_NAME || "Render Node.js Example";
function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";

    req.on("data", (chunk) => {
      data += chunk;
    });

    req.on("end", () => {
      if (!data) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(data));
      } catch (error) {
        reject(error);
      }
    });

    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "GET" && url.pathname === "/") {
    sendJson(res, 200, {
      message: "Node.js backend is running on Render.",
      appName,
      docs: "/api/info",
      health: "/health"
    });
    return;
  }

  if (req.method === "GET" && url.pathname === "/health") {
    sendJson(res, 200, {
      status: "ok",
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/info") {
    sendJson(res, 200, {
      project: appName,
      environment: process.env.RENDER ? "render" : "local",
      nodeVersion: process.version
    });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/echo") {
    try {
      const body = await readJsonBody(req);
      sendJson(res, 200, { received: body });
    } catch (error) {
      sendJson(res, 400, { error: "Invalid JSON body" });
    }
    return;
  }

  sendJson(res, 404, { error: "Route not found" });
});

server.listen(port, host, () => {
  console.log(`${appName} listening on http://${host}:${port}`);
});
