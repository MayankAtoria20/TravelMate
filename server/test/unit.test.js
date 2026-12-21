import test from "node:test";
import assert from "node:assert/strict";
import { parsePlan } from "../services/gemini.js";
import { shapeForecast, describeCode } from "../services/weather.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { validateRegistration } from "../services/validate.js";

test("parsePlan strips code fences, renumbers days and trims extras", () => {
  const raw = "```json\n" + JSON.stringify({ plan: [
    { day: 7, title: "Old city", items: ["Morning: x"] },
    { day: 2, title: "Food", items: ["Evening: y"] },
    { day: 3, title: "Extra", items: [] },
  ] }) + "\n```";
  const plan = parsePlan(raw, 2);
  assert.equal(plan.length, 2);
  assert.deepEqual(plan.map((d) => d.day), [1, 2]);
});

test("parsePlan rejects an empty plan", () => {
  assert.throws(() => parsePlan('{"plan":[]}', 3));
});

test("shapeForecast rounds temperatures and maps weather codes", () => {
  const out = shapeForecast(
    { name: "Kyoto", country: "Japan", latitude: 35, longitude: 135 },
    { time: ["2026-12-20"], weather_code: [63], temperature_2m_max: [9.6], temperature_2m_min: [4.4], precipitation_probability_max: [80] }
  );
  assert.equal(out.daily[0].max, 10);
  assert.equal(out.daily[0].min, 4);
  assert.equal(out.daily[0].summary, "Rain");
  assert.equal(describeCode(12345), "Mixed conditions");
});

test("rateLimit allows up to max requests then returns 429", () => {
  const limit = rateLimit({ windowMs: 60000, max: 2 });
  const res = { headers: {}, set(k, v) { this.headers[k] = v; }, status(c) { this.code = c; return this; }, json() { return this; } };
  let passed = 0;
  const next = () => passed++;
  for (let i = 0; i < 3; i++) limit({ ip: "1.2.3.4" }, res, next);
  assert.equal(passed, 2);
  assert.equal(res.code, 429);
  assert.ok(res.headers["Retry-After"]);
  limit({ ip: "5.6.7.8" }, res, next); // a different visitor is unaffected
  assert.equal(passed, 3);
});

test("validateRegistration accepts good input and flags bad input", () => {
  assert.deepEqual(validateRegistration({ name: "Asha", email: "asha@example.com", password: "longenough1" }), []);
  assert.equal(validateRegistration({ name: "A", email: "bad", password: "x" }).length, 3);
  assert.equal(validateRegistration({ name: "Asha", email: "a@b.co", password: "x".repeat(73) }).length, 1);
  assert.equal(validateRegistration({ name: "Asha", email: { $gt: "" }, password: "longenough1" }).length, 1);
  assert.equal(validateRegistration().length, 3);
});
