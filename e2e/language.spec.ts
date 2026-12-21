import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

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
    "Galileiska sjön",
    "Nain",
    "Gennesaret",
    "Betsaida",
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
    "Stopp 1 av 7",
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
    /Johannesevangeliet%202%3A1-11&version=SFB15/,
  );
  await page.getByRole("button", { name: "Stäng detaljer" }).click();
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
  expect(url.searchParams.get("route")).toBe("jesus_final_route");
  expect(url.searchParams.get("tab")).toBe("references");
  expect(url.searchParams.get("place")).toBe("a15257a");
  await page.goto(url.href);
  await expect(page.locator("#mapTitle")).toHaveText("På väg mot Jerusalem");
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
  await expect(page.locator(".place-context a")).toHaveCount(1);
  await expect(page.locator(".place-context a").last()).toHaveAttribute(
    "href",
    /1%20Moseboken%2012%3A6-7&version=SFB15$/,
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
  await expect(page.locator(".place-context a")).toHaveAttribute(
    "href",
    /Genesis%2012%3A6-7&version=ESV/,
  );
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
  await page.setViewportSize({ width: 390, height: 375 });
  await page.goto("/?lang=sv&place=a6c0a5f");
  await expect(page.locator("#zoomIn")).toBeEnabled();
  await expect(page.locator("#mobilePlaceSummary")).toContainText("Arnondalen");
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [320, 400],
    [390, 400],
    [499, 400],
    [500, 320],
    [640, 320],
    [500, 400],
    [568, 400],
    [844, 400],
    [390, 501],
    [390, 551],
  ]) {
    await page.setViewportSize({ width, height });
    const views = await page.locator("#mapViewSwitcher").boundingBox();
    const zoom = await page.locator(".zoom-controls").boundingBox();
    const panel = await page.locator("#mobilePlaceSummary").boundingBox();
    expect(zoom!.y + zoom!.height).toBeLessThanOrEqual(panel!.y);
    expect(
      views!.y + views!.height,
      `Map controls at ${width} × ${height}`,
    ).toBeLessThanOrEqual(zoom!.y);
    if (width < 500) {
      const places = await page.locator("#placesToggle").boundingBox();
      const legend = await page.locator("details.map-legend").boundingBox();
      expect(places!.x + places!.width).toBeLessThanOrEqual(legend!.x);
      expect(legend!.x + legend!.width).toBeLessThanOrEqual(views!.x);
    }
  }
});

test("Zoom and map credits remain accessible above a long place summary", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 375 });
  await page.goto("/?lang=sv&place=a6c0a5f");
  await expect(page.locator("#zoomIn")).toBeEnabled();
  for (const [width, height] of [
    [390, 375],
    [390, 320],
    [320, 320],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator("#mobilePlaceSummary")).toContainText(
      "Arnondalen",
    );
    for (const id of ["zoomIn", "zoomOut", "zoomHome"])
      await page.locator("#" + id).click();
    const attribution = page.locator(".maplibregl-ctrl-attrib-button");
    await attribution.click();
    await expect(page.locator(".map-attribution-link")).toBeVisible();
    await attribution.click();
    await page.locator("#mobilePlaceSummary").click();
    await expect(page.locator("#detailPlaceTitle")).toBeVisible();
    await page.getByRole("button", { name: "Stäng detaljer" }).click();
    await expect(page.locator("#mobilePlaceSummary")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  }
});

test("An exact visible name wins over a higher-volume translation", async ({
  page,
}) => {
  for (const [language, query, id] of [
    ["en", "Babel", "ab8fdbc"],
    ["sv", "Babylon", "a3f0756"],
  ]) {
    await page.goto("/?lang=" + language + "&q=" + query);
    await expect(page.locator("#detailPlaceTitle")).toHaveText(query);
    await page.locator("#placesToggle").click();
    const first = page.locator("#placeList [data-place]").first();
    await expect(first).toHaveAttribute("data-place", id);
    await expect(first).toHaveAttribute("aria-current", "true");
    await expect(
      page.locator('#placeList [data-place="a217d18"]'),
    ).toBeVisible();
  }
});

test("Book-filtered numeric searches switch numbering with the reader", async ({
  page,
}) => {
  await page.goto("/?lang=sv&place=a15257a&tab=references&book=Ps&q=51%3A20");
  await expect(page.locator("#visibleCount")).toHaveText("2");
  await page.locator("#referenceBookSelect").selectOption("Ps");
  const search = page.locator("#referenceSearchInput");
  await search.fill("51:20");
  const link = page.locator("#referenceResults a");
  await expect(link).toHaveText(/Ps 51:20/);
  await page.locator(".language-picker select").selectOption("en");
  await expect(search).toHaveValue("51:18");
  await expect(link).toHaveText(/Ps 51:18/);
  await expect(page.locator("#searchInput")).toHaveValue("51:18");
  await expect(page.locator("#visibleCount")).toHaveText("2");
  await page.goBack();
  await expect(search).toHaveValue("51:20");
  await expect(link).toHaveText(/Ps 51:20/);
});

test("A numeric atlas search counts only books that contain the displayed verse", async ({
  page,
}) => {
  await page.goto("/?lang=sv&q=51%3A20");
  await expect(page.locator("#visibleCount")).toHaveText("3");
  await page.locator("#filterToggle").click();
  const books = page.locator("#globalBookFilter");
  await expect(books.locator("option")).toHaveCount(3);
  await expect(books.locator('option[value="Ps"]')).toContainText("2 platser");
  await expect(books.locator('option[value="Jer"]')).toContainText("1 plats");
  await books.selectOption("Ps");
  await expect(page.locator("#visibleCount")).toHaveText("2");
  await books.selectOption("Jer");
  await expect(page.locator("#visibleCount")).toHaveText("1");
  await page.locator("#filterDone").click();
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Babel");
});

test("Switching language keeps the confidence explanation open", async ({
  page,
}) => {
  await page.goto("/?lang=sv&place=af2161c&tab=evidence");
  await page.getByText("Så bedöms säkerheten").click();
  await page.locator(".language-picker select").selectOption("en");
  await expect(page.getByText("How confidence is calculated")).toBeVisible();
  await expect(page.locator(".source-score")).toBeVisible();
});

test("A failed place request keeps the title and status in Swedish", async ({
  page,
}) => {
  await page.route("**/data/openbible-places.json", (route) =>
    route.fulfill({ status: 503 }),
  );
  await page.goto("/?lang=sv");
  await expect(page.locator("#summaryText")).toHaveText("Data saknas");
  await expect(page).toHaveTitle("Bibelkartan | Atlas över Bibelns värld");
});

test("Only old Gospel journey links migrate to the Gospel Jericho", async ({
  page,
}) => {
  await page.goto("/?lang=sv&route=jesus_final_route&place=a231f80");
  await expect(page.locator("#mapTitle")).toHaveText("På väg mot Jerusalem");
  await expect(page.locator(".place-context")).toContainText("Bartimeus");
  await expect(page).toHaveURL(/place=aaf03fa/);
  await page.goto("/?lang=sv&place=a231f80");
  await expect(page.locator(".place-context")).toContainText("Josuas bok");
  await expect(page).toHaveURL(/place=a231f80/);
  await page.goto(
    "/?lang=en&route=jesus_final_route&place=a231f80&q=Num%2022%3A1&tab=references",
  );
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Jericho");
  await expect(page).toHaveURL(/place=a231f80/);
  await expect(page).not.toHaveURL(/route=/);
});

test("A language switch while the first tile is pending updates modern labels", async ({
  page,
}) => {
  // Capture the real MapLibre instance in this test only.
  await page.route("**/assets/map-renderer-*.js", (route) => {
    const renderer = JSON.stringify(route.request().url() + "?original");
    return route.fulfill({
      contentType: "text/javascript",
      body: `
      export * from ${renderer};
      import { Map as BaseMap } from ${renderer};
      export class Map extends BaseMap {
        constructor(options) { super(options); window.testMap = this; }
      }`,
    });
  });
  await page.route("**/__fixtures/style.json", async (route) => {
    const style = await (await route.fetch()).json();
    style.sources.names = {
      type: "geojson",
      data: { type: "FeatureCollection", features: [] },
    };
    style.layers.push({
      id: "test-country",
      type: "symbol",
      source: "names",
      layout: { "text-field": ["get", "name"] },
    });
    await route.fulfill({ json: style });
  });
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/__fixtures/base/**", async (route) => {
    await pending;
    await route.continue();
  });
  const tile = page.waitForRequest("**/__fixtures/base/**");
  await page.goto("/?lang=en");
  await tile;
  const labels = () =>
    page.evaluate(() => {
      const { testMap } = window as Window & {
        testMap?: import("maplibre-gl").Map;
      };
      return testMap?.getLayoutProperty("test-country", "text-field");
    });
  await expect.poll(labels).toContainEqual(["get", "name:en"]);
  await page.locator(".language-picker select").selectOption("sv");
  await expect(page.locator("#zoomIn")).toBeDisabled();
  release();
  await expect(page.locator("#zoomIn")).toBeEnabled();
  await expect
    .poll(labels)
    .toMatchObject([
      "coalesce",
      ["get", "name:sv"],
      ["get", "name:en"],
      ["get", "name:latin"],
      ["get", "name_int"],
      ["get", "name"],
      ["get", "name:nonlatin"],
    ]);
});

// Exercise the actual reader, including repeated places with different episodes.
const review = readFileSync("docs/guide-review.tsv", "utf8")
  .trimEnd()
  .split(/\r?\n/)
  .slice(1)
  .map((row) => row.split("\t"));
for (const language of ["sv", "en"]) {
  test(`All ten guides show their reviewed names and readings in ${language}`, async ({
    page,
  }) => {
    test.setTimeout(60000);
    await page.goto("/?lang=" + language);
    const swedish = language === "sv";
    const next = page.getByRole("button", {
      name: swedish ? "Nästa stopp" : /^Next (guide|journey) stop$/,
    });
    let guide = 0;
    for (const [, step, svName, svRefs, enName, enRefs] of review) {
      if (step === "1") {
        await page.locator("#routePickerButton").click();
        await page
          .locator("#routeMenu")
          .getByRole("option")
          .nth(++guide)
          .click();
      } else {
        await next.click();
      }
      await expect(page.locator("#detailPlaceTitle")).toHaveText(
        swedish ? svName : enName,
      );
      await expect(page.locator(".place-context p")).toHaveAttribute(
        "lang",
        language,
      );
      const readings = (swedish ? svRefs : enRefs).split(", ");
      const links = page.locator(".place-context a");
      await expect(links).toHaveCount(readings.length);
      await expect(links).toContainText(readings);
      for (const link of await links.all())
        await expect(link).toHaveAttribute(
          "href",
          swedish ? /version=SFB15$/ : /version=ESV$/,
        );
    }
    expect(guide).toBe(10);
    await expect(next).toBeDisabled();
  });
}
