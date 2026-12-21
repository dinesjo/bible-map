import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("https://**", (route) => route.abort());
  page.on("pageerror", (error) => {
    throw error;
  });
});

for (const width of [1280, 390]) {
  test(`Ur keeps its landscape when opening and sharing proposals at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/?lang=sv&route=abraham_route&place=a6cf75c");
    const showReader = async () => {
      if (width === 390) await page.locator("#mobilePlaceSummary").click();
    };
    await expect(page.locator("#mapViewSwitcher")).toBeEnabled();
    await showReader();
    const image = page.locator(".place-illustration img");
    await expect(image).toBeInViewport();
    const src = await image.getAttribute("src");
    await page.getByRole("button", { name: "Visa förslag" }).click();
    await expect(page).toHaveURL(/tab=evidence/);
    await expect(image).toBeInViewport();
    await expect(image).toHaveAttribute("src", src!);
    await page
      .getByRole("button", { name: /Jämför på kartan/ })
      .first()
      .click();
    await expect(page).toHaveURL(/compare=/);
    await expect(page).toHaveURL(/route=abraham_route/);
    await page.reload();
    await showReader();
    await expect(page.locator(".comparison-key")).toBeVisible();
    await expect(image).toHaveAttribute("src", src!);
    await expect(image).toBeInViewport();
  });

  test(`Cana proposals survive sharing and clear on exit at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/?lang=sv&route=jesus_galilee_route&place=a031bda");
    await expect(page.locator("#mapViewSwitcher")).toBeEnabled();
    if (width === 390) await page.locator("#mobilePlaceSummary").click();
    await page.getByRole("button", { name: "Visa förslag" }).click();
    await page
      .getByRole("button", { name: /Jämför på kartan Kefr Kenna/ })
      .click();
    const markers = page.locator(".proposal-marker span");
    await expect(markers).toHaveText(["Horbat Qana", "Kefr Kenna"]);
    await expect(page).toHaveURL(/compare=ma43757/);
    await page.reload();
    await expect(markers).toHaveText(["Horbat Qana", "Kefr Kenna"]);
    for (const marker of await markers.all())
      await expect(marker).toBeInViewport();
    await expect(page.locator("#comparisonExit")).toBeVisible();
    if (width === 1280) {
      await page.locator(".language-picker select").selectOption("en");
      await expect(page.locator(".comparison-key")).toContainText("Kefr Kenna");
      await expect(markers).toHaveCount(2);
    }
    await page.locator("#comparisonExit").click();
    await expect(page).not.toHaveURL(/compare=/);
    await expect(markers).toHaveCount(0);
    await expect(page).toHaveURL(/route=jesus_galilee_route/);
  });
}

test("A proposal for another place cannot replace the map", async ({
  page,
}) => {
  await page.goto("/?lang=sv&place=a012705&tab=evidence&compare=ma43757");
  await expect(page.locator(".geography-note")).toContainText(
    "Rosettagrenens mynning",
  );
  await expect(page.locator(".proposal-marker")).toHaveCount(0);
  await expect(page).not.toHaveURL(/compare=/);
});

test("The Nile can recover a failed layer without losing its shared camera", async ({
  page,
}) => {
  await page.route(
    "**/data/shapes/gbd7010.json",
    (route) => route.fulfill({ status: 503 }),
    { times: 1 },
  );
  await page.goto("/?place=a012705&lang=sv&camera=30,31,8");
  const layer = page.locator(".geography-note");
  await expect(layer).toContainText("Markören finns kvar");
  await layer.getByRole("button", { name: "Försök igen" }).click();
  await expect(layer).toContainText("Khartoum");
  expect(new URL(page.url()).searchParams.get("camera")).toBe("30,31,8");
  await layer.getByRole("button", { name: "Visa sträckningen" }).click();
  await expect(page).not.toHaveURL(/camera=/);
  await layer.getByRole("button", { name: "Zooma in på markören" }).click();
  await expect(page.locator("#detailPlaceTitle")).toHaveText("Nilen");
});

test("Both labels clear the header and tools in compact landscape", async ({
  page,
}) => {
  await page.setViewportSize({ width: 500, height: 320 });
  await page.goto("/?lang=sv&place=ae87a54&tab=evidence&compare=mac7629");
  const names = page.locator(".proposal-marker span");
  await expect(names).toHaveCount(2);
  const header = await page.locator(".atlas-bar").boundingBox();
  const tools = await page.locator(".map-primary-controls").boundingBox();
  for (const name of await names.all()) {
    await expect(name).toBeInViewport({ ratio: 1 });
    const box = await name.boundingBox();
    expect(box!.y).toBeGreaterThan(header!.y + header!.height);
    expect(box!.x + box!.width).toBeLessThan(tools!.x);
  }
});
