import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("https://**", (route) => route.abort());
  page.on("pageerror", (error) => {
    throw error;
  });
});

test("Switch languages during a journey and restore the reader with Back", async ({
  page,
}) => {
  await page.goto("/");
  const language = page.locator(".language-picker select");
  await expect(language).toBeEnabled();
  await language.selectOption("sv");
  await expect(page.locator("html")).toHaveAttribute("lang", "sv");
  await page.goBack();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.goForward();
  await expect(page.locator("html")).toHaveAttribute("lang", "sv");
  await page.locator("#routePickerButton").click();
  await page.getByRole("option", { name: /Jesus i Galileen/ }).click();
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Nasaret");
  await page.locator("#journeyGuideToggle").click();
  await expect(page.locator(".journey-stop-name")).toHaveText([
    "Nasaret",
    "Kana",
    "Kapernaum",
    "Galileen",
    "Betania",
    "Jerusalem",
  ]);
  await page.locator(".journey-stop").nth(2).click();
  await page.locator("#journeyGuideToggle").click();
  await expect(page.locator(".place-context a").first()).toHaveAttribute(
    "href",
    /Matteusevangeliet%204%3A13&version=SFB15/,
  );
  await page.getByRole("button", { name: "Alla 18 bibelställen" }).click();
  await page.locator("#referenceSearchInput").fill("Luk 4:31");
  await expect(page.locator("#referenceResults a")).toHaveCount(1);
  await language.selectOption("en");
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Capernaum");
  await expect(page.locator("#referenceResults a")).toHaveAttribute(
    "href",
    /Luke%204%3A31&version=ESV/,
  );
  await page.goBack();
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Kapernaum");
  await expect(page.locator("#referenceSearchInput")).toHaveValue("Luk 4:31");
  await expect(page.locator("#referenceResults a")).toHaveAttribute(
    "href",
    /Lukasevangeliet%204%3A31&version=SFB15/,
  );
  await page.reload();
  await expect(page.locator("#mapTitle")).toHaveText("Jesus i Galileen");
  await expect(page.locator("#referenceSearchInput")).toHaveValue("Luk 4:31");
});

test("Explicit language takes precedence over preference and preserves the atlas state", async ({
  page,
}) => {
  await page.goto(
    "/?place=af2161c&route=jesus_galilee_route&q=Kafarnaum&testament=NT&tab=evidence&camera=32,35,7",
  );
  await expect(page.locator("#mapViewSwitcher")).toBeEnabled();
  await page.getByRole("combobox", { name: "Language" }).selectOption("sv");
  await expect(page.getByText("Kartkällor")).toBeVisible();
  const params = new URL(page.url()).searchParams;
  for (const [key, value] of Object.entries({
    lang: "sv",
    place: "af2161c",
    route: "jesus_galilee_route",
    q: "Kafarnaum",
    testament: "NT",
    tab: "evidence",
    camera: "32,35,7",
  }))
    expect(params.get(key)).toBe(value);
  await page.goto("/?lang=en&place=af2161c");
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Capernaum");
  await page.goto("/?place=af2161c");
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Kapernaum");
  await page.locator("#searchInput").fill("Capernaum");
  await page.locator("#searchInput").press("Enter");
  await expect(page.locator("#placeList [data-place]").first()).toContainText(
    "Kapernaum",
  );
});

test("Swedish journey on a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/?lang=sv&route=jesus_galilee_route");
  await expect(page.locator("#mobilePlaceSummary")).toContainText(
    "Stopp 1 av 6",
  );
  const brand = await page.locator(".brand-block").boundingBox();
  const tools = await page.locator(".atlas-actions").boundingBox();
  expect(brand!.x + brand!.width).toBeLessThanOrEqual(tools!.x);
  await page.locator("#mobilePlaceSummary").click();
  await page.getByRole("button", { name: "Nästa stopp" }).click();
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Kana");
  await expect(page.locator(".place-context")).toContainText("bröllop");
  await expect(page.locator(".place-context a").first()).toHaveAttribute(
    "href",
    /Johannesevangeliet%202%3A1&version=SFB15/,
  );
  await page.locator("#mobilePlaceSummary").click();
  await page.getByRole("combobox", { name: "Språk" }).selectOption("en");
  await expect(page.locator("#mobilePlaceSummary")).toContainText("Cana");
});

test("Swedish sharing and corrected Psalm numbers work without preference storage", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("storage disabled");
      },
    });
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (url: string) => {
          document.body.dataset.copiedUrl = url;
        },
      },
    });
  });
  await page.goto("/?route=jesus_galilee_route&place=a15257a");
  await page.getByRole("combobox", { name: "Language" }).selectOption("sv");
  await page.getByRole("button", { name: "Alla 955 bibelställen" }).click();
  await page.locator("#referenceSearchInput").fill("Ps 51:18");
  const verse = page.locator("#referenceResults a");
  await expect(verse).toHaveCount(0);
  await page.locator("#referenceSearchInput").fill("Ps 51:20");
  await expect(verse).toContainText("Ps 51:20");
  await expect(verse).toHaveAttribute(
    "href",
    /Psaltaren%2051%3A20&version=SFB15$/,
  );
  await page.locator("#shareButton").click();
  await expect(page.locator("#shareStatus")).toHaveText(
    "Länken har kopierats.",
  );
  const url = new URL(
    (await page.locator("body").getAttribute("data-copied-url"))!,
  );
  expect(url.searchParams.get("lang")).toBe("sv");
  expect(url.searchParams.get("route")).toBe("jesus_galilee_route");
  expect(url.searchParams.get("tab")).toBe("references");
  expect(url.searchParams.get("place")).toBe("a15257a");
  await page.goto(url.href);
  await expect(page.locator("#mapTitle")).toHaveText("Jesus i Galileen");
});

test("Swapping Psalm numbering keeps the selected place, search and reader in sync", async ({
  page,
}) => {
  await page.goto("/?lang=sv&place=a15257a&q=Ps%2051%3A20&tab=references");
  const language = page.locator(".language-picker select");
  const search = page.locator("#referenceSearchInput");
  const link = page.locator("#referenceResults a");
  await search.fill("Ps 51:20");
  await expect(link).toHaveAttribute(
    "href",
    /Psaltaren%2051%3A20&version=SFB15$/,
  );
  await language.selectOption("en");
  await expect(search).toHaveValue("Ps 51:18");
  await expect(link).toHaveAttribute("href", /Psalms%2051%3A18&version=ESV$/);
  expect(new URL(page.url()).searchParams.get("q")).toBe("Ps 51:18");
  expect(new URL(page.url()).searchParams.get("place")).toBe("a15257a");
  await page.goBack();
  await expect(search).toHaveValue("Ps 51:20");
  await expect(link).toHaveAttribute(
    "href",
    /Psaltaren%2051%3A20&version=SFB15$/,
  );
});

test("Swedish journey previews and map credits survive a language change", async ({
  page,
}) => {
  await page.goto("/?lang=sv&route=abraham_route&place=adf74d4");
  await expect(page.locator("#mapViewSwitcher")).toBeEnabled();
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Shekem");
  await expect(page.locator(".place-context a")).toHaveCount(3);
  await expect(page.locator(".place-context a").last()).toHaveAttribute(
    "href",
    /Josua%2024%3A25&version=SFB15$/,
  );
  const control = page.locator(".maplibregl-ctrl-attrib-button");
  const note = page.locator(".map-attribution-link .sr-only");
  await expect(control).toHaveAttribute(
    "aria-label",
    "Visa eller dölj kartkällor",
  );
  await expect(note).toHaveText("öppnas i en ny flik");
  await page.locator(".language-picker select").selectOption("en");
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Shechem");
  await expect(page.locator(".place-context a")).toHaveCount(2);
  await expect(control).toHaveAttribute("aria-label", "Toggle attribution");
  await expect(note).toHaveText("opens in a new tab");
  await page.goto("/?lang=sv&route=jesus_final_route&place=aaf03fa");
  await expect(page.locator(".place-context")).toContainText("Bartimeus");
});

test("Swedish notes distinguish the map's original name from the reading and the other Galilee", async ({
  page,
}) => {
  await page.goto("/?lang=sv&place=a4e39f6&q=Galileen");
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Galilee");
  await expect(page.locator(".place-context")).toContainText("Gilgal");
  await expect(page.locator(".place-context a")).toHaveAttribute(
    "href",
    /Josua%2012%3A23&version=SFB15$/,
  );
  await page.locator(".language-picker select").selectOption("en");
  await expect(page.locator(".place-context")).not.toContainText("Gilgal");
  await expect(page.locator(".place-context a")).toHaveAttribute(
    "href",
    /Joshua%2012%3A23&version=ESV$/,
  );
});

test("Map choices clear the zoom buttons in short Swedish layouts", async ({
  page,
}) => {
  await page.route("**/data/openbible-places.json", () => {});
  await page.goto("/?lang=sv", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 499, 500, 568, 844]) {
    await page.setViewportSize({ width, height: 400 });
    const views = await page.locator("#mapViewSwitcher").boundingBox();
    const zoom = await page.locator(".zoom-controls").boundingBox();
    expect(
      views!.y + views!.height,
      "Map controls at " + width,
    ).toBeLessThanOrEqual(zoom!.y);
  }
});
