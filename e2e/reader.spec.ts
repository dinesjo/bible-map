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
    await expect(
      page.getByRole("button", { name: "Close details" }),
    ).toBeFocused();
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

test("Abraham’s stops load one landscape at a time with localized sources", async ({
  page,
}) => {
  await page.route("https://**", (route) => route.abort());
  const images: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith(".webp")) images.push(request.url());
  });
  await page.goto("/?route=abraham_route&place=a6cf75c&lang=sv");
  const scene = page.locator(".place-illustration");
  const img = scene.locator("img");
  const stops = [
    "ur",
    "haran",
    "shechem",
    "bethel",
    "egypt",
    "hebron",
    "gerar",
    "beersheba",
  ];
  for (const [index, stop] of stops.entries()) {
    if (index) await page.getByRole("button", { name: "Nästa stopp" }).click();
    await expect(scene).toHaveJSProperty("open", false);
    await expect(img).toBeInViewport();
    await expect(img).toHaveAttribute("src", new RegExp("/" + stop + "-"));
    await expect(img).toHaveAttribute("alt", /\S/);
    await expect(img).toHaveJSProperty("naturalWidth", 1080);
    expect(images).toHaveLength(index + 1);
    await scene.locator("summary").press("Enter");
    await expect(scene).toContainText("AI-illustration");
    await expect(scene.locator("a")).toHaveAttribute("href", /^https:\/\//);
  }
  await expect(scene).toContainText("Abrahams brunn");
  await page.locator(".language-picker select").selectOption("en");
  await expect(scene).toContainText("Abraham’s well");
  await expect(img).toHaveAttribute("alt", /tamarisk and a stone-lined well/);
  await page.getByRole("button", { name: "About this location" }).click();
  await expect(img).toBeInViewport();
  await expect(scene.locator("p")).toBeVisible();
  await page.getByRole("button", { name: "Back to overview" }).click();
  await expect(scene.locator("p")).toBeVisible();
});

test("Exodus follows the nine landscapes on a phone, including both Sinai stops", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("https://**", (route) => route.abort());
  await page.goto("/?lang=sv&route=exodus_route&place=a079b21");
  await page.locator("#mobilePlaceSummary").click();
  const scene = page.locator(".place-illustration");
  const img = scene.locator("img");
  const stops = [
    "rameses",
    "succoth",
    "rephidim",
    "wilderness",
    "sinai",
    "kadesh",
    "pisgah",
    "gilgal",
    "jericho",
  ];
  for (const [index, stop] of stops.entries()) {
    if (index) await page.getByRole("button", { name: "Nästa stopp" }).click();
    await expect(img).toBeInViewport();
    await expect(img).toHaveAttribute("src", new RegExp("/" + stop + "-"));
    await expect(img).toHaveJSProperty("naturalWidth", 1080);
    await expect(img).toHaveAttribute("alt", /\S/);
    await expect(scene).toHaveJSProperty("open", false);
    await scene.locator("summary").click();
    await expect(scene.locator("a")).toHaveAttribute("href", /^https:\/\//);
    if (stop === "kadesh") {
      await expect(page.locator(".place-context a").first()).toHaveAttribute(
        "href",
        /4%20Moseboken%2013%3A27-34&version=SFB15$/,
      );
    }
  }
  await expect(
    page.getByRole("button", { name: "Nästa stopp" }),
  ).toBeDisabled();
});

test("The reader keeps illustrations in their historical context", async ({
  page,
}) => {
  await page.route("https://**", (route) => route.abort());
  const scene = page.locator(".place-illustration");
  await page.goto("/?place=a15257a");
  await expect(scene.locator("summary")).toContainText("Modern skyline");
  await page.goto("/?place=adf74d4");
  await expect(scene).toContainText("Between Gerizim and Ebal");
  await page.goto("/?route=kingdom_route&place=adf74d4");
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Shechem");
  await expect(scene).toHaveCount(0);
  await page.goto("/?place=a231f80");
  await expect(scene).toContainText("The spring at Jericho");
  await page.goto("/?route=jesus_final_route&place=aaf03fa");
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Jericho");
  await expect(scene).toHaveCount(0);
});

test("An unavailable landscape leaves the episode and next stop usable on a phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("https://**", (route) => route.abort());
  await page.route("**/ur-*.webp", (route) => route.abort());
  await page.goto("/?route=abraham_route&place=a6cf75c");
  await page.locator("#mobilePlaceSummary").click();
  await expect(page.locator(".place-context p")).toBeInViewport();
  await expect(page.locator(".place-illustration")).toHaveCount(0);
  await page.getByRole("button", { name: "Next journey stop" }).click();
  await expect(page.locator(".place-illustration img")).toBeInViewport();
  await expect(page.locator(".place-context a").first()).toBeInViewport();
});
