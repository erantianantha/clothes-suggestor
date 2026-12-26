import { test, expect } from "@playwright/test";
const daily = {
  time: ["2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31"],
  apparent_temperature_max: [30, 20, -2, 8, 32],
  apparent_temperature_min: [23, 16, -9, 1, 22],
  precipitation_probability_max: [0, 88, 80, 0, 0],
  weather_code: [0, 61, 71, 3, 2],
  wind_speed_10m_max: [5, 33, 12, 4, 8],
};
for (const width of [375, 1280])
  test("plan a trip at " + width, async ({ page, context }) => {
    await page.setViewportSize({ width, height: 810 });
    await context.grantPermissions(["geolocation"]);
    await context.setGeolocation({ latitude: 12.97165, longitude: 77.5911 });
    await page.route("https://api.open-meteo.com/**", (r) =>
      r.fulfill({ json: { daily } }),
    );
    await page.route("https://geocoding-api.open-meteo.com/**", (r) =>
      r.fulfill({
        json: {
          results: [
            {
              name: "London",
              country: "United Kingdom",
              latitude: 51,
              longitude: 0,
            },
            { name: "London", country: "Canada", latitude: 43, longitude: -81 },
          ],
        },
      }),
    );
    await page.goto("/");
    const click = (id) => page.locator("#" + id).click();
    await expect(page.locator("#items")).toContainText("Cotton tee");
    await page.locator("#city").fill("London");
    await page.locator("#city").press("Enter");
    await page.getByText("London, Canada").click();
    await expect(page.locator("#place")).toHaveText("London, Canada");
    await page.getByText("Work", { exact: true }).click();
    await expect(page.locator("#items")).toContainText("Linen shirt");
    await click("unit");
    await expect(page.locator("#weather")).toContainText("86°F");
    await page.locator("#days button").nth(1).click();
    await expect(page.locator("#items")).toContainText("Rain jacket");
    await page.locator("#days button").nth(2).click();
    await expect(page.locator("#items")).toContainText("Insulated boots");
    expect(
      await page.evaluate(() => document.body.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await click("pack");
    await page.getByLabel("Insulated boots").check();
    await click("close");
    await page.reload();
    await expect(page.locator("#place")).toHaveText("London, Canada");
    await click("pack");
    await expect(page.getByLabel("Insulated boots")).toBeChecked();
    await page.keyboard.press("Escape");
    const sent = page.waitForRequest("https://api.open-meteo.com/**");
    await click("locate");
    expect(new URL((await sent).url()).searchParams.get("latitude")).toBe(
      "12.97",
    );
    await expect(page.locator("#place")).toHaveText("Current location");
  });
test("recover after outage and location denial", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "geolocation", {
      value: { getCurrentPosition: (_, reject) => reject() },
    }),
  );
  await page.route("https://api.open-meteo.com/**", (r) =>
    r.fulfill({ json: { daily } }),
  );
  await page.route("https://api.open-meteo.com/**", (r) => r.abort(), {
    times: 1,
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.locator("#planner")).toBeVisible();
  await page.locator("#locate").click();
  await expect(page.locator("#status")).toContainText("Location unavailable");
  await expect(page.locator("#planner")).toBeVisible();
});
