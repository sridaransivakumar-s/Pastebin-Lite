import { redis } from "../utils/redis.js";

export async function healthCheck(req, res) {
  try {
    await redis.ping();
    res.json({ ok: true });
  } catch {
    res.json({ ok: false });
  }
}
