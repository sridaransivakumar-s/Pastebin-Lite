import { nanoid } from "nanoid";
import { redis } from "../utils/redis.js";
import { getNow } from "../utils/time.js";

/* ---------- CREATE PASTE ---------- */
export async function createPaste(req, res) {
  const { content, ttl_seconds, max_views } = req.body || {};

  if (typeof content !== "string" || content.trim() === "") {
    return res.status(400).json({ error: "Invalid content" });
  }

  if (
    (ttl_seconds !== undefined &&
      (!Number.isInteger(ttl_seconds) || ttl_seconds < 1)) ||
    (max_views !== undefined &&
      (!Number.isInteger(max_views) || max_views < 1))
  ) {
    return res.status(400).json({ error: "Invalid constraints" });
  }

  const id = nanoid(8);
  const now = Date.now();

  const paste = {
    content,
    created_at: now,
    expires_at: ttl_seconds ? now + ttl_seconds * 1000 : null,
    max_views: max_views ?? null,
    views: 0,
  };

  await redis.set(`paste:${id}`, paste);

  const baseUrl = `${req.protocol}://${req.get("host")}`;

  res.status(201).json({
    id,
    url: `${baseUrl}/p/${id}`,
  });
}

/* ---------- FETCH PASTE (API) ---------- */
export async function getPasteApi(req, res) {
  const key = `paste:${req.params.id}`;
  const paste = await redis.get(key);

  if (!paste) {
    return res.status(404).json({ error: "Not found" });
  }

  const now = getNow(req);

  if (paste.expires_at && now >= paste.expires_at) {
    return res.status(404).json({ error: "Not found" });
  }

  if (paste.max_views !== null && paste.views >= paste.max_views) {
    return res.status(404).json({ error: "Not found" });
  }

  paste.views += 1;
  await redis.set(key, paste);

  res.json({
    content: paste.content,
    remaining_views:
      paste.max_views === null
        ? null
        : Math.max(0, paste.max_views - paste.views),
    expires_at: paste.expires_at
      ? new Date(paste.expires_at).toISOString()
      : null,
  });
}

/* ---------- FETCH PASTE (HTML) ---------- */
export async function getPasteHtml(req, res) {
  const key = `paste:${req.params.id}`;
  const paste = await redis.get(key);

  if (!paste) {
    return res.status(404).send("Not Found");
  }

  const now = Date.now();

  if (
    (paste.expires_at && now >= paste.expires_at) ||
    (paste.max_views !== null && paste.views >= paste.max_views)
  ) {
    return res.status(404).send("Not Found");
  }

  paste.views += 1;
  await redis.set(key, paste);

  res.setHeader("Content-Type", "text/html");
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Paste</title>
      </head>
      <body>
        <pre>${escapeHtml(paste.content)}</pre>
      </body>
    </html>
  `);
}

/* ---------- HELPERS ---------- */
function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
