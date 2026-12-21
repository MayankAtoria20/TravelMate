import test, { before, after } from "node:test";
import assert from "node:assert/strict";

delete process.env.GEMINI_API_KEY; // force the template fallback
process.env.JWT_SECRET = "test-secret-at-least-16-chars";
const { default: app } = await import("../app.js");

let server, base;
before(() => new Promise((resolve) => {
  server = app.listen(0, () => { base = `http://127.0.0.1:${server.address().port}`; resolve(); });
}));
after(() => server.close());

const post = (path, body) =>
  fetch(base + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

test("GET /api/health", async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
});

test("GET /api/destinations filters by search text", async () => {
  const list = await (await fetch(`${base}/api/destinations?q=kyoto`)).json();
  assert.equal(list.length, 1);
  assert.equal(list[0].name, "Kyoto");
});

test("POST /api/itinerary rejects bad input", async () => {
  assert.equal((await post("/api/itinerary", { destination: "Rome", days: 99 })).status, 400);
  assert.equal((await post("/api/itinerary", { days: 3 })).status, 400);
});

test("POST /api/itinerary falls back to the template without a Gemini key", async () => {
  const res = await post("/api/itinerary", { destination: "Rome", days: 3, interests: ["Food"] });
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.source, "template");
  assert.equal(body.plan.length, 3);
});

test("GET /api/weather requires a destination", async () => {
  assert.equal((await fetch(`${base}/api/weather`)).status, 400);
});

test("trip routes require a login", async () => {
  assert.equal((await fetch(`${base}/api/trips`)).status, 401);
  assert.equal((await post("/api/trips", { destination: "Rome" })).status, 401);
  const bad = await fetch(`${base}/api/trips`, { headers: { Authorization: "Bearer not-a-real-token" } });
  assert.equal(bad.status, 401);
});

test("register validates input before touching the database", async () => {
  const res = await post("/api/auth/register", { name: "A", email: "nope", password: "short" });
  assert.equal(res.status, 400);
  assert.ok((await res.json()).error);
});

test("login rejects non-string credentials", async () => {
  assert.equal((await post("/api/auth/login", { email: { $gt: "" }, password: "x" })).status, 400);
});

test("unknown API routes return 404 JSON", async () => {
  const res = await fetch(`${base}/api/nope`);
  assert.equal(res.status, 404);
  assert.ok((await res.json()).error);
});
