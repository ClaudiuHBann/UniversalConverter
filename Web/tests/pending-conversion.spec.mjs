// Run alongside tests/swap-category.spec.mjs against npm run preview.
import { expect, test } from "playwright/test";

test("a pending conversion uses the latest input separators", async ({ page }) => {
  const fromToAll = {
    Temperature: {
      fromTo: ["Celsius", "Fahrenheit"],
      defaultFrom: "Celsius", defaultFromValue: "100",
      defaultTo: "Fahrenheit", defaultToValue: "212",
    },
  };
  await page.route("**/api/Common/FromToAll", route =>
    route.fulfill({ json: { type: 1, fromToAll } })
  );
  await page.route("**/api/Rank/Converters", route =>
    route.fulfill({ json: { type: 2, converters: ["Temperature"] } })
  );

  await page.goto("http://localhost:4173/?category=Temperature");
  const input = page.getByLabel("Input", { exact: true });
  const output = page.getByLabel("Output", { exact: true });
  await expect(input).toHaveValue("100");
  await input.fill("0,10\n20");

  await page.route("**/api/Temperature/Convert", async route => {
    // Edit after the request has left the page but before its response arrives.
    await input.fill("0\n\n10, 20");
    await route.fulfill({ json: { type: 8, temperatures: [32, 50, 68] } });
  });
  await page.locator("main button:has(.tabler-icon-circle-arrow-down)").click();
  await expect(output).toHaveValue("32\n\n50, 68");
});
