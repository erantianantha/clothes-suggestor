import test from "node:test";
import assert from "node:assert/strict";
import { forecast, styleFor } from "./outfit.js";
const day = { high: 30, low: 21, rain: 0, wind: 9, code: 0 };
test("occasion changes a warm outfit", () => {
  assert.equal(styleFor(day, "Casual").shorts, true);
  assert.equal(styleFor(day, "Work").shorts, false);
  assert.equal(styleFor(day, "Active").shoes, "Running shoes");
});
test("rain and wind override warm-weather defaults", () => {
  const look = styleFor({ ...day, rain: 70, wind: 40 }, "Work");
  assert.equal(look.layer, "Rain jacket");
  assert.equal(look.extra, null);
  assert.equal(look.shoes, "Waterproof shoes");
});
test("snow gets boots, freezing mornings get gloves", () => {
  const look = styleFor({ ...day, high: 2, low: -6, code: 85 }, "Active");
  assert.equal(look.shoes, "Insulated boots");
  assert.match(look.extra, /Gloves/);
});
test("missing forecast fields never become zero temperatures", () => {
  assert.throws(() =>
    forecast({ daily: { time: Array(5).fill("2026-12-01") } }),
  );
});
