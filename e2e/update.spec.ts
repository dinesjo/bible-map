import { expect, test, type Page } from "@playwright/test";

const release = "a".repeat(64);

async function foreground(page: Page) {
  await page.evaluate(() =>
    document.dispatchEvent(new Event("visibilitychange")),
  );
}

test.beforeEach(async ({ page }) => {
  await page.route("https://**", (route) => route.abort());
});

test("The five-minute check matches the build and Later dismisses only that release", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/");
  const running = await page
    .locator('meta[name="bible-map-version"]')
    .getAttribute("content");
  expect(running).toMatch(/^[a-f0-9]{64}$/);
  expect(await (await page.request.get("/version.json")).json()).toEqual({
    version: running,
  });
  const notice = page.locator(".update-notice");
  let version = release;
  let checks = 0;
  await page.route("**/version.json", (route) => {
    checks++;
    return route.fulfill({ json: { version } });
  });
  await page.clock.fastForward("04:50");
  expect(checks).toBe(0);
  await page.clock.fastForward("00:10");
  await expect(notice).toContainText("New version available");
  expect(checks).toBe(1);
  await page.locator(".language-picker select").selectOption("sv");
  await notice.getByRole("button", { name: "Senare" }).click();
  await foreground(page);
  await expect.poll(() => checks).toBe(2);
  await expect(notice).toBeHidden();
  version = "b".repeat(64);
  await page.clock.fastForward("05:00");
  await expect(notice).toContainText("En ny version finns");
});

test("Update rechecks connectivity and reloads the same journey, camera and reader", async ({
  page,
}) => {
  await page.goto(
    "/?lang=en&place=af2161c&route=jesus_galilee_route&tab=references&camera=32,35,7",
  );
  await expect(page.locator("#mapViewSwitcher")).toBeEnabled();
  await page.locator("#referenceSearchInput").fill("Luke 4:31");
  let reachable = true;
  await page.route("**/version.json", (route) =>
    reachable ? route.fulfill({ json: { version: release } }) : route.abort(),
  );
  await foreground(page);
  const update = page.getByRole("button", { name: "Update", exact: true });
  await expect(update).toBeVisible();
  reachable = false;
  await update.click();
  await expect(page.locator(".update-notice")).toContainText(
    "Check your connection",
  );
  reachable = true;
  const url = page.url();
  await Promise.all([page.waitForEvent("load"), update.click()]);
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Capernaum");
  await expect(page.locator("#referenceSearchInput")).toHaveValue("Luke 4:31");
  await expect(page).toHaveURL(url);
  await expect(page.locator(".update-notice")).toBeHidden();
});

test("A narrow phone skips hidden checks and shows the prompt above the place sheet", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/?lang=sv&route=jesus_galilee_route");
  await expect(page.locator("#mapViewSwitcher")).toBeEnabled();
  let checks = 0;
  await page.route("**/version.json", (route) => {
    checks++;
    return route.fulfill({ json: { version: release } });
  });
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "hidden",
    });
    document.dispatchEvent(new Event("visibilitychange"));
    Reflect.deleteProperty(document, "visibilityState");
  });
  await foreground(page);
  const notice = page.locator(".update-notice");
  await expect(notice).toBeInViewport({ ratio: 1 });
  expect(checks).toBe(1);
  await expect(page.locator("#zoomHome")).toBeVisible();
  await page.locator("#zoomHome").click({ trial: true });
  await page.locator("#mobilePlaceSummary").click();
  await expect(notice).toBeHidden();
  await page.getByRole("button", { name: "Stäng detaljer" }).click();
  await notice.getByRole("button", { name: "Senare" }).click();
  await expect(notice).toBeHidden();
});
