import { test, expect } from "@playwright/test";
declare const axe: typeof import("axe-core");

test.beforeEach(async ({ page }) => {
  await page.route("https://**", (route) => route.abort());
  page.on("pageerror", (error) => {
    throw error;
  });
});

test("The reader keeps selection, keyboard navigation and deep links in sync", async ({
  page,
}) => {
  await page.goto("/");
  const title = page.locator("#detailPlaceTitle");
  await expect(title).toHaveText("Jerusalem");
  await expect(page.locator(".maplibregl-canvas")).toBeVisible();
  await expect(page.locator("#mapViewSwitcher")).toBeEnabled();
  await page.getByRole("tab", { name: "Overview" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "References" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await page.locator("#referenceSearchInput").fill("Matt 20:18");
  await expect(page.locator("#referenceResults a")).toHaveCount(1);
  await page.locator("#referenceSearchInput").clear();
  await page.locator("#referenceShowMoreButton").click();
  await expect(page.locator("#referenceResults a")).toHaveCount(320);
  await expect(page.locator("#referenceResults a:focus")).toHaveCount(1);
  await page.getByRole("tab", { name: "Location" }).click();
  await page.getByText("How this location was chosen").click();
  await expect(page.getByText("Coordinate precision")).toBeVisible();
  await page.getByRole("button", { name: "Next visible place" }).click();
  await expect(title).toHaveText("Egypt");
  await expect(title).toBeFocused();
  await expect(page).toHaveURL(/tab=evidence/);
  await page.reload();
  await expect(title).toHaveText("Egypt");
  await expect(page.getByRole("tab", { name: "Location" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
});

test("Search, filter, clear and follow a journey", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#detailPlaceTitle")).toBeVisible();
  await page.keyboard.press("/");
  await expect(page.locator("#searchInput")).toBeFocused();
  await page.keyboard.type("Nazareth");
  await page.keyboard.press("Enter");
  await page.locator("#placeList [data-place]").first().click();
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Nazareth");
  await page.locator("#searchClear").click();
  await page.locator("#filterToggle").click();
  await page
    .locator(".filter-stack")
    .getByText("New Testament", { exact: true })
    .click();
  await page.locator("#filterDone").click();
  await expect(page).toHaveURL(/testament=NT/);
  await page.getByText("Reset", { exact: true }).click();
  await page.locator("#routePickerButton").click();
  await page.getByRole("option", { name: /Abraham/ }).click();
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Ur");
  await page.getByRole("button", { name: "Next journey stop" }).click();
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Haran");
  await page.locator("#journeyGuideToggle").click();
  await expect(page.locator(".journey-stop")).toHaveCount(7);
  await page.locator("#leaveJourney").click();
  await expect(page.locator("#visibleCount")).toHaveText("1,309");
});

test("The phone sheet and list remain usable without a map", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/__fixtures/style.json", (r) => r.abort());
  await page.goto("/");
  await page.locator(".index-entry").first().click();
  await expect(page.getByRole("dialog", { name: "Jerusalem" })).toBeVisible();
  await page.getByRole("tab", { name: "References" }).click();
  await page.locator("#referenceBookSelect").selectOption("Acts");
  await expect(page.locator(".reference-book")).toHaveCount(1);
  await page.locator("#mobilePlaceSummary").click();
  await expect(page.locator("#detailCard")).toBeHidden();
  await page.locator("#fallbackPlacesButton").click();
  await page.locator("#placesSearchInput").fill("Nazareth");
  await page.locator("#placeList [data-place]").first().click();
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Nazareth");
  await page.keyboard.press("Escape");
  await expect(page.locator("#detailCard")).toBeHidden();
});

test("Mobile map controls, sorting and back navigation work together", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.locator("#mapViewSwitcher")).toBeEnabled();
  await page
    .locator("#mapViewSwitcher")
    .getByText("Relief", { exact: true })
    .click();
  await expect(page.locator("input[value=relief]")).toBeChecked();
  await page
    .locator("#mapViewSwitcher")
    .getByText("Atlas", { exact: true })
    .click();
  await expect(page.locator("input[value=atlas]")).toBeChecked();
  await page.locator("#placesToggle").click();
  await page.locator("#placeOrderSelect").selectOption("name");
  const first = page.locator("#placeList [data-place]").first();
  const name = await first.locator(".place-row-copy strong").innerText();
  expect(name).toMatch(/^A/);
  await first.click();
  await page.locator("#mobilePlaceSummary").click();
  await expect(page.locator("#detailPlaceTitle")).toHaveText(name);
  await page.goBack();
  await expect(page.locator("#detailCard")).toBeHidden();
  await expect(page.locator("#mobilePlaceSummary")).toBeVisible();
});

test("A failed style can be retried without losing the selected place", async ({
  page,
}) => {
  await page.route("**/__fixtures/style.json", (r) => r.abort(), { times: 1 });
  await page.goto("/");
  await page
    .locator(".index-entry")
    .filter({ hasText: "Egypt" })
    .first()
    .click();
  await expect(page.locator("#detailFocusButton")).toHaveText("Browse places");
  await page.locator("#retryMapButton").click();
  await expect(page.locator("#mapViewSwitcher")).toBeEnabled({
    timeout: 15000,
  });
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Egypt");
  await expect(page.locator("#detailFocusButton")).toHaveText("Show on map");
});

test("Phone reader and source details pass automated accessibility checks", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/__fixtures/style.json", (r) => r.abort());
  await page.goto("/");
  await page.locator(".index-entry").first().click();
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  async function scan() {
    const failures = await page.evaluate(async () => {
      const result = await axe.run(document, {
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
        },
      });
      return result.violations.map(({ id, nodes }) => ({
        id,
        targets: nodes.map((n) => n.target),
      }));
    });
    expect(failures).toEqual([]);
  }
  const topBook = page.locator(".book-bar").first();
  await topBook.scrollIntoViewIfNeeded();
  await scan();
  await topBook.click();
  await expect(page.locator("#referenceBookSelect")).toBeFocused();
  await expect(page.getByRole("tab", { name: "References" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.locator(".reference-book")).toHaveCount(1);
  await page.locator("#mobilePlaceSummary").click();
  await page.locator("#aboutToggle").click();
  await page.getByText("Snapshot details").click();
  await expect(page.getByText("7eb18a5ee62f")).toBeVisible();
  await scan();
});

test("Loading and failed data keep controls disabled until a successful retry", async ({
  page,
}) => {
  let failRequest!: () => void;
  const waiting = new Promise<void>((resolve) => {
    failRequest = resolve;
  });
  await page.route(
    "**/data/openbible-places.json",
    async (route) => {
      await waiting;
      await route.abort();
    },
    { times: 1 },
  );
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByText("Preparing the atlas…")).toBeVisible();
  await expect(page.locator("#searchInput")).toBeDisabled();
  await expect(page.locator("#routePickerButton")).toBeDisabled();
  failRequest();
  await expect(page.getByText("Place data unavailable")).toBeVisible();
  await expect(page.locator("#filterToggle")).toBeDisabled();
  await page.locator("#retryMapButton").click();
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Jerusalem");
  await expect(page.locator("#searchInput")).toBeEnabled();
  await expect(page.locator("#routePickerButton")).toBeEnabled();
});
