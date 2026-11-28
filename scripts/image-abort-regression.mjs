#!/usr/bin/env node
/**
 * Regression test for the self-hosted `next start` image-optimizer hang
 * (vercel/next.js#96538, fixed by #98168 in Next.js 16.4.0).
 *
 * The bug: when the client disconnects right after requesting a cold
 * /_next/image transform, Next's internal fetch of the source file never
 * settles, and every later request for that exact URL (url + w + q) hangs
 * until the server restarts. Cached URLs are unaffected.
 *
 * The test sends each cold image request over a raw socket and disconnects
 * immediately (half-close, and a TCP reset right after the request is
 * flushed). This reproduced the hang on every attempt with Next.js 14.2.35.
 * It then retries the same URL with a normal client and expects an image.
 *
 * Usage (after `npm run build`):
 *   npm run test:image-abort                                 # starts its own `next start`
 *   E2E_BASE_URL=http://localhost:3000 npm run test:image-abort  # test a running server (BASE_URL also works)
 *
 * When it starts its own server it clears .next/cache/images first so every
 * transform is cold. No dependencies beyond Node 20+.
 */
import { spawn } from "node:child_process";
import { rm } from "node:fs/promises";
import http from "node:http";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ACCEPT = "image/avif,image/webp,image/apng,image/*,*/*;q=0.8";
const RETRY_TIMEOUT_MS = 10_000;

// Source files that exist in public/, each paired with widths from the default
// deviceSizes/imageSizes (valid on Next 14 and 16), so every case is a
// distinct cold cache key.
const SOURCES = [
  "/images/gift-shop/box-mint.webp",
  "/images/gift-shop/roses-red-box.webp",
  "/images/gift-shop/choc-tray.webp",
  "/images/gift-shop/tote-initials.webp",
  "/images/shops/gifts.webp",
  "/images/gift-shop/hero.webp",
];
const DISCONNECTS = {
  "half-close": { width: 96 },
  "reset-after-send": { width: 128 },
};

async function startServer() {
  await rm(path.join(root, ".next", "cache", "images"), { recursive: true, force: true });
  const port = await new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
  const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
  const child = spawn(process.execPath, [nextBin, "start", "-p", String(port)], {
    cwd: root,
    stdio: ["ignore", "pipe", "pipe"],
  });
  let log = "";
  child.stdout.on("data", (d) => (log += d));
  child.stderr.on("data", (d) => (log += d));
  const base = `http://localhost:${port}`;
  for (let i = 0; i < 60; i++) {
    if (child.exitCode !== null) throw new Error(`next start exited early:\n${log}`);
    try {
      if ((await fetch(base + "/robots.txt")).ok) return { base, stop: () => child.kill() };
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  child.kill();
  throw new Error(`next start did not become ready:\n${log}`);
}

const imagePath = (src, w) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;

/** Send the request on a raw socket and disconnect straight away. */
function requestAndDisconnect(base, pathname, mode) {
  const { hostname, port } = new URL(base);
  const raw =
    `GET ${pathname} HTTP/1.1\r\nHost: ${hostname}:${port}\r\nAccept: ${ACCEPT}\r\n\r\n`;
  return new Promise((resolve) => {
    const socket = net.connect(Number(port), hostname, () => {
      if (mode === "half-close") {
        socket.end(raw);
        setTimeout(() => {
          socket.destroy();
          resolve();
        }, 50);
      } else {
        socket.write(raw, () => {
          socket.resetAndDestroy();
          resolve();
        });
      }
    });
    socket.on("error", () => resolve());
  });
}

function retry(base, pathname) {
  const started = Date.now();
  return new Promise((resolve) => {
    const req = http.get(base + pathname, { headers: { Accept: ACCEPT }, timeout: RETRY_TIMEOUT_MS }, (res) => {
      let bytes = 0;
      res.on("data", (c) => (bytes += c.length));
      res.on("end", () =>
        resolve({
          ok: res.statusCode === 200 && /^image\//.test(res.headers["content-type"] ?? "") && bytes > 0,
          detail: `${res.statusCode} ${res.headers["content-type"]} ${bytes}B in ${Date.now() - started}ms`,
        }),
      );
    });
    req.on("timeout", () => {
      req.destroy();
      resolve({ ok: false, detail: `no response within ${RETRY_TIMEOUT_MS}ms` });
    });
    req.on("error", (err) => resolve({ ok: false, detail: err.message }));
  });
}

async function main() {
  const external = (process.env.BASE_URL ?? process.env.E2E_BASE_URL)?.replace(/\/$/, "");
  const server = external ? { base: external, stop: () => {} } : await startServer();
  let failures = 0;
  let total = 0;
  try {
    for (const [mode, { width }] of Object.entries(DISCONNECTS)) {
      for (const src of SOURCES) {
        const pathname = imagePath(src, width);
        await requestAndDisconnect(server.base, pathname, mode);
        await new Promise((r) => setTimeout(r, 250));
        const result = await retry(server.base, pathname);
        total++;
        if (!result.ok) failures++;
        console.log(`${result.ok ? "PASS" : "FAIL"}  [${mode}] ${src} w=${width} → retry ${result.detail}`);
      }
    }
  } finally {
    server.stop();
  }
  console.log(
    failures
      ? `\n${failures}/${total} image URLs hung after the first client disconnected`
      : `\nAll ${total} image URLs responded after the first client disconnected`,
  );
  process.exit(failures ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(2);
});
