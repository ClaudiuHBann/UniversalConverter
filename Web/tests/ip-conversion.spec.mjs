// Run with the other Playwright specs against npm run preview.
import { expect, test } from "playwright/test";

test("IP preserves batch separators and decimal strings when reversing", async ({ page }) => {
  const fromToAll = {
    IP: {
      fromTo: ["IPv4", "Integer"],
      defaultFrom: "IPv4", defaultFromValue: "192.0.2.1",
      defaultTo: "Integer", defaultToValue: "3221225985",
    },
  };
  await page.route("**/api/Common/FromToAll", route =>
    route.fulfill({ json: { type: 1, fromToAll } })
  );
  await page.route("**/api/Rank/Converters", route =>
    route.fulfill({ json: { type: 2, converters: ["IP"] } })
  );

  const requests = [];
  const addresses = ["1.2.3.4", "255.255.255.255", "0.0.0.0"];
  const integers = ["16909060", "4294967295", "0"];
  const edited = ["16909060", "4294967295", "1"];
  await page.route("**/api/IP/Convert", route => {
    const request = route.request().postDataJSON();
    requests.push(request);
    const values = request.from === "IPv4" ? integers : ["1.2.3.4", "255.255.255.255", "0.0.0.1"];
    return route.fulfill({ json: { type: 9, values } });
  });

  await page.goto("http://localhost:4173/?category=IP");
  const input = page.getByLabel("Input", { exact: true });
  const output = page.getByLabel("Output", { exact: true });
  const convert = page.locator("main button:has(.tabler-icon-circle-arrow-down)");
  await expect(input).toHaveValue("192.0.2.1");
  await expect(output).toHaveValue("3221225985");

  await input.fill("1.2.3.4, 255.255.255.255\n\n0.0.0.0");
  await convert.click();
  await expect(output).toHaveValue("16909060, 4294967295\n\n0");
  await page.locator("main button:has(.tabler-icon-switch-horizontal)").click();
  await expect(input).toHaveValue("16909060, 4294967295\n\n0");
  // Change the last integer so the swapped text alone cannot satisfy the assertion.
  await input.fill("16909060, 4294967295\n\n1");
  await convert.click();
  await expect(output).toHaveValue("1.2.3.4, 255.255.255.255\n\n0.0.0.1");
  expect(requests).toEqual([
    { from: "IPv4", to: "Integer", values: addresses },
    { from: "Integer", to: "IPv4", values: edited },
  ]);
});
