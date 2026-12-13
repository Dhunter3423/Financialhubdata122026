// Therapy+ Financial Performance Tool: shared weekly KPI feed.
//   GET    /api/weeks            -> { "YYYY-MM-DD": { lines, states, kpi, _updatedAt }, ... } (or {} when empty)
//   PUT    /api/weeks            -> body { weeks: { "YYYY-MM-DD": {...} } } merged into the document; returns the document
//   DELETE /api/weeks?week=DATE  -> remove one week;  ?all=1 removes every week
// Same Blobs store as months.mjs ("therapy-fin"), key "weeks".
import { getStore } from "@netlify/blobs";

const STORE = "therapy-fin";
const KEY = "weeks";
const MAX_BYTES = 512 * 1024;
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

const num = (v) => (typeof v === "number" && isFinite(v) ? v : null);
function cleanEntity(e) {
  if (!e || typeof e !== "object") return null;
  return { rev: num(e.rev) ?? 0, gp: num(e.gp), vol: num(e.vol) };
}
function cleanWeek(w) {
  if (!w || typeof w !== "object") return null;
  const out = { lines: {}, states: {}, kpi: {} };
  for (const k of ["therapy", "sbs", "aba", "other"]) { const e = cleanEntity(w.lines && w.lines[k]); if (e) out.lines[k] = e; }
  for (const k of ["CO", "TX", "AZ", "NV_ID"]) { const e = cleanEntity(w.states && w.states[k]); if (e) out.states[k] = e; }
  if (w.kpi && typeof w.kpi === "object") for (const [k, v] of Object.entries(w.kpi)) if (/^[a-zA-Z_]{1,30}$/.test(k)) out.kpi[k] = num(v);
  return out;
}

export default async (req) => {
  const store = getStore(STORE);
  const url = new URL(req.url);
  const method = req.method.toUpperCase();
  const doc = (await store.get(KEY, { type: "json" })) || {};

  if (method === "GET") return json(doc);

  if (method === "DELETE") {
    if (url.searchParams.get("all") === "1") { await store.delete(KEY); return json({}); }
    const wk = url.searchParams.get("week");
    if (!wk || !doc[wk]) return json({ error: "No such week." }, 404);
    delete doc[wk]; await store.setJSON(KEY, doc); return json(doc);
  }

  if (method === "PUT") {
    const raw = await req.text();
    if (raw.length > MAX_BYTES) return json({ error: "Too large." }, 413);
    let body; try { body = JSON.parse(raw); } catch { return json({ error: "Invalid JSON." }, 400); }
    const weeks = body && body.weeks;
    if (!weeks || typeof weeks !== "object") return json({ error: "Expected { weeks: {...} }." }, 400);
    const stamp = new Date().toISOString(); let n = 0;
    for (const [iso, w] of Object.entries(weeks)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) continue;
      const c = cleanWeek(w); if (!c) continue;
      doc[iso] = { ...c, _updatedAt: stamp }; n++;
    }
    if (!n) return json({ error: "No valid weeks in the body." }, 400);
    if (Object.keys(doc).length > 600) return json({ error: "Too many weeks stored." }, 413);
    await store.setJSON(KEY, doc);
    return json(doc);
  }
  return json({ error: "Method not allowed." }, 405);
};

export const config = { path: "/api/weeks" };
