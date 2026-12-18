import { test, expect } from "@playwright/test";

// These tests share the production fixture server. The first three exercise
// the offline reader, so CI can run them without WebGL or public map tiles.
test.use({
  launchOptions: {
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--disable-webgl"],
  },
});
test.describe("Reader regressions", { tag: "@smoke" }, () => {
  test.beforeEach(async ({ page }) => {
    await page.route("https://**", (route) => route.abort());
    page.on("pageerror", (error) => {
      throw error;
    });
  });
  test("Back and Forward restore each place's passage filters", async ({
    page,
  }) => {
    await page.goto("/");
    const title = page.locator("#detailPlaceTitle");
    const book = page.locator("#referenceBookSelect");
    const search = page.locator("#referenceSearchInput");
    await page.getByRole("button", { name: "All 955 references" }).click();
    await book.selectOption("Acts");
    await search.fill("Acts 1");
    await page.getByRole("button", { name: "Next visible place" }).click();
    await expect(title).toHaveText("Egypt");
    await expect(book).toHaveValue("all");
    await expect(search).toHaveValue("");
    await page.goBack();
    await expect(title).toHaveText("Jerusalem");
    await expect(book).toHaveValue("Acts");
    await expect(search).toHaveValue("Acts 1");
    await page.goForward();
    await expect(title).toHaveText("Egypt");
    await expect(book).toHaveValue("all");
    await expect(search).toHaveValue("");
  });

  test("Switching views preserves open and closed groups only for the current place", async ({
    page,
  }) => {
    await page.goto("/");
    const open = (name: string) => page.getByRole("button", { name }).click();
    await open("All 955 references");
    await expect(
      page.getByRole("button", { name: "Back to overview" }),
    ).toBeFocused();
    const books = page.locator(".reference-book");
    await books.first().locator("summary").click();
    await books.nth(2).locator("summary").click();
    await open("Back to overview");
    await open("About this location");
    await page.getByText("How confidence is calculated").click();
    await open("Back to overview");
    await open("About this location");
    await expect(
      page.getByText("Mapped-location score in OpenBible"),
    ).toBeVisible();
    await open("Back to overview");
    await open("All 955 references");
    await expect(books.first()).toHaveJSProperty("open", false);
    await expect(books.nth(2)).toHaveJSProperty("open", true);
    await open("Back to overview");
    await open("About this location");
    await page.getByRole("button", { name: "Next visible place" }).click();
    await expect(page.locator("#detailPlaceTitle")).toHaveText("Egypt");
    await expect(
      page.getByText("Mapped-location score in OpenBible"),
    ).toBeHidden();
  });

  test("Phone focus follows the place reader and returns from the list", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const row = page.locator(".index-entry").first();
    await row.press("Enter");
    const summary = page.locator("#mobilePlaceSummary");
    await expect(summary).toBeFocused();
    await page.getByRole("button", { name: "Browse places" }).press("Enter");
    await expect(page.locator("#placesPanel")).toHaveAttribute(
      "aria-hidden",
      "false",
    );
    await page.locator("#placesClose").press("Enter");
    await expect(summary).toBeFocused();
    await expect(summary).toHaveAttribute("aria-expanded", "false");
    await summary.press("Enter");
    await page.goBack();
    await expect(summary).toHaveAttribute("aria-expanded", "false");
    await expect(summary).toBeFocused();
  });

  test("Landscape controls fit without covering each other", async ({
    page,
  }) => {
    // Hold place data so the map controls are laid out before WebGL starts.
    await page.route("**/data/openbible-places.json", () => {});
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);
    for (const width of [500, 521, 540, 560, 600, 844]) {
      await page.setViewportSize({ width, height: 365 });
      const places = page.locator("#placesToggle");
      const views = page.locator("#mapViewSwitcher");
      await expect(places).toBeVisible();
      await expect(views).toBeVisible();
      const bounds = await places.boundingBox();
      const switcher = await views.boundingBox();
      expect(
        bounds!.x + bounds!.width,
        "Controls overlap at " + width + "px",
      ).toBeLessThanOrEqual(switcher!.x);
    }
  });
});
