// From Web, run npm run build && npm run preview. In a second terminal:
// npm install --no-save --package-lock=false playwright && npx playwright install chromium
// npx playwright test tests/swap-category.spec.mjs
import { expect, test } from "playwright/test";

test("swapping Temperature leaves Radix defaults intact", async ({ page }) => {
  const fromToAll = {
    Temperature: {
      fromTo: ["Celsius", "Fahrenheit"],
      defaultFrom: "Celsius", defaultFromValue: "100",
      defaultTo: "Fahrenheit", defaultToValue: "212",
    },
    Radix: {
      fromTo: ["2", "10"],
      defaultFrom: "2", defaultFromValue: "10010",
      defaultTo: "10", defaultToValue: "18",
    },
  };
  await page.route("**/api/Common/FromToAll", route =>
    route.fulfill({ json: { type: 1, fromToAll } })
  );
  await page.route("**/api/Rank/Converters", route =>
    route.fulfill({ json: { type: 2, converters: Object.keys(fromToAll) } })
  );

  await page.goto("http://localhost:4173/?category=Temperature");
  const input = page.getByLabel("Input", { exact: true });
  const output = page.getByLabel("Output", { exact: true });
  await expect(input).toHaveValue("100");
  await expect(output).toHaveValue("212");
  await page.locator("main button:has(.tabler-icon-switch-horizontal)").click();
  await expect(input).toHaveValue("212");
  await expect(output).toHaveValue("100");

  await page.getByRole("banner").getByRole("button", { name: "Radix" }).click();
  await expect(page.getByPlaceholder("Select from")).toHaveValue("2");
  await expect(page.getByPlaceholder("Select to")).toHaveValue("10");
  await expect(input).toHaveValue("10010");
  await expect(output).toHaveValue("18");
});
