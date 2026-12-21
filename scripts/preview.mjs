import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import zlib from "node:zlib";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml; charset=utf-8",
  ".ico": "image/x-icon",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".map": "application/json; charset=utf-8",
};

const COMPRESSIBLE_RE = /^(?:text\/|application\/(?:javascript|json|xml)|image\/svg\+xml)/i;

function parsePort(argv) {
  const idx = argv.indexOf("--port");
  if (idx !== -1 && argv[idx + 1]) {
    const parsed = Number.parseInt(argv[idx + 1], 10);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  const envPort = Number.parseInt(process.env.PORT ?? "", 10);
  if (Number.isFinite(envPort) && envPort > 0) return envPort;
  return 4173;
}

function pickEncoding(acceptEncoding) {
  const header = String(acceptEncoding ?? "").toLowerCase();
  if (header.includes("br")) return "br";
  if (header.includes("gzip")) return "gzip";
  return null;
}

function compressBody(buf, encoding) {
  if (encoding === "br") {
    return zlib.brotliCompressSync(buf, {
      params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 },
    });
  }
  if (encoding === "gzip") {
    return zlib.gzipSync(buf, { level: 6 });
  }
  return buf;
}

function appendVary(existing, token) {
  if (!existing) return token;
  const parts = existing
    .split(",")
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);
  return parts.includes(token.toLowerCase()) ? existing : `${existing}, ${token}`;
}

const rootDir = path.resolve(process.cwd());
const publicDir = path.join(rootDir, ".output", "public");
const serverEntry = path.join(rootDir, ".output", "server", "index.mjs");

if (!fs.existsSync(serverEntry)) {
  console.error(`Missing Nitro build output at ${serverEntry}. Run "bun run build" first.`);
  process.exit(1);
}

const serverMod = await import(pathToFileURL(serverEntry).href);
const nitroHandler = serverMod.default;
const port = parsePort(process.argv.slice(2));

const httpServer = http.createServer(async (req, res) => {
  try {
    const method = req.method ?? "GET";
    const host = req.headers.host ?? `localhost:${port}`;
    const url = new URL(req.url ?? "/", `http://${host}`);
    const pathname = decodeURIComponent(url.pathname);

    if ((method === "GET" || method === "HEAD") && pathname !== "/") {
      const candidate = path.resolve(publicDir, `.${pathname}`);
      if (
        candidate.startsWith(publicDir + path.sep) &&
        fs.existsSync(candidate) &&
        fs.statSync(candidate).isFile()
      ) {
        const ext = path.extname(candidate).toLowerCase();
        const contentType = MIME_TYPES[ext] ?? "application/octet-stream";
        const raw = fs.readFileSync(candidate);
        const isAsset = pathname.startsWith("/assets/");
        const cacheControl = isAsset
          ? "public, max-age=31536000, immutable"
          : "public, max-age=3600";

        const encoding =
          raw.byteLength > 512 && COMPRESSIBLE_RE.test(contentType)
            ? pickEncoding(req.headers["accept-encoding"])
            : null;
        const body = encoding ? compressBody(raw, encoding) : raw;

        const headers = {
          "Content-Type": contentType,
          "Cache-Control": cacheControl,
          "Content-Length": String(body.byteLength),
        };
        if (encoding) {
          headers["Content-Encoding"] = encoding;
          headers.Vary = "Accept-Encoding";
        }

        res.writeHead(200, headers);
        if (method === "HEAD") {
          res.end();
        } else {
          res.end(body);
        }
        return;
      }
    }

    const chunks = [];
    if (method !== "GET" && method !== "HEAD") {
      for await (const chunk of req) chunks.push(chunk);
    }

    const reqHeaders = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (Array.isArray(value)) {
        for (const v of value) reqHeaders.append(key, v);
      } else if (value !== undefined) {
        reqHeaders.set(key, value);
      }
    }

    const webReq = new Request(url.toString(), {
      method,
      headers: reqHeaders,
      body: chunks.length > 0 ? Buffer.concat(chunks) : undefined,
    });

    const webRes = await nitroHandler.fetch(
      webReq,
      {},
      {
        waitUntil: () => {},
        passThroughOnException: () => {},
      },
    );

    const rawBuf = Buffer.from(await webRes.arrayBuffer());
    const contentType = webRes.headers.get("content-type") ?? "";
    const alreadyEncoded = webRes.headers.has("content-encoding");
    const encoding =
      !alreadyEncoded && rawBuf.byteLength > 512 && COMPRESSIBLE_RE.test(contentType)
        ? pickEncoding(req.headers["accept-encoding"])
        : null;
    const outBuf = encoding ? compressBody(rawBuf, encoding) : rawBuf;

    const outHeaders = {};
    webRes.headers.forEach((value, key) => {
      const lower = key.toLowerCase();
      if (lower === "content-length" || lower === "transfer-encoding") return;
      if (encoding && lower === "content-encoding") return;
      outHeaders[key] = value;
    });

    if (typeof webRes.headers.getSetCookie === "function") {
      const cookies = webRes.headers.getSetCookie();
      if (cookies.length > 0) outHeaders["set-cookie"] = cookies;
    }

    if (encoding) {
      outHeaders["content-encoding"] = encoding;
      outHeaders.vary = appendVary(outHeaders.vary, "Accept-Encoding");
    }
    outHeaders["content-length"] = String(outBuf.byteLength);

    res.writeHead(webRes.status, outHeaders);
    if (method === "HEAD") {
      res.end();
    } else {
      res.end(outBuf);
    }
  } catch (err) {
    console.error("[preview] Request error:", err);
    if (!res.headersSent) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    }
    res.end("Internal Server Error");
  }
});

httpServer.listen(port, () => {
  console.log(`Production preview listening on http://localhost:${port}`);
});
