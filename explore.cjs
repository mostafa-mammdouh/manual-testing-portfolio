// Optional two-tab investigation. Never submits an order.
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const out = process.argv[2] || "test-results/two-tabs";
fs.mkdirSync(out, { recursive: true });
const stay = process.argv.includes("--stay");
const origin = "https://www.saucedemo.com/";
const by = (page, name) => page.locator('[data-test="' + name + '"]');
const click = (page, name) => by(page, name).click();
const observations = [];
async function capture(page, tab, step) {
  await by(page, "title").waitFor();
  const read = async (name) =>
    (await by(page, name).allInnerTexts()).join(" | ");
  const state = {
    time: new Date().toISOString(),
    tab,
    step,
    screen: await read("title"),
    items: await read("inventory-item-name"),
    badge: await read("shopping-cart-badge"),
    subtotal: await read("subtotal-label"),
    tax: await read("tax-label"),
    total: await read("total-label"),
    canFinish:
      (await by(page, "finish").isVisible()) &&
      (await by(page, "finish").isEnabled()),
  };
  console.log(
    tab,
    step,
    state.items,
    state.badge,
    state.total,
    state.canFinish,
  );
  observations.push(state);
  await page.screenshot({
    path: path.join(out, step + ".png"),
    fullPage: true,
  });
}
async function review(p) {
  for (const [name, value] of [
    ["firstName", "Demo"],
    ["lastName", "Guest"],
    ["postalCode", "00000"],
  ])
    await by(p, name).fill(value);
  await click(p, "continue");
  await by(p, "finish").waitFor();
}
(async () => {
  const b = await chromium.launch({
    proxy: process.env.TEST_PROXY
      ? { server: process.env.TEST_PROXY }
      : undefined,
  });
  try {
    const c = await b.newContext({
      ignoreHTTPSErrors: !!process.env.TEST_PROXY,
      viewport: { width: 1200, height: 920 },
    });
    c.setDefaultTimeout(15000);
    const a = await c.newPage();
    await a.goto(origin);
    const demo = (await a.locator(".login_password").innerText()).split(
      "\n",
    )[1];
    await by(a, "username").fill("standard_user");
    await by(a, "password").fill(demo);
    await click(a, "login-button");
    await click(a, "add-to-cart-sauce-labs-backpack");
    await click(a, "add-to-cart-sauce-labs-bike-light");
    await click(a, "shopping-cart-link");
    await by(a, "checkout").waitFor();
    const other = await c.newPage();
    await other.goto(a.url());
    await by(other, "remove-sauce-labs-bike-light").waitFor();
    await capture(other, "B", "01-cart");
    await a.bringToFront();
    await click(a, "checkout");
    await review(a);
    await capture(a, "A", "02-review");
    if (!stay) {
      await a.goBack();
      await by(a, "firstName").waitFor();
      await capture(a, "A", "03-back");
    }
    await other.bringToFront();
    await click(other, "remove-sauce-labs-bike-light");
    await by(other, "remove-sauce-labs-bike-light").waitFor({
      state: "detached",
    });
    await capture(other, "B", "04-removed");
    await other.reload();
    await by(other, "checkout").waitFor();
    await capture(other, "B", "05-confirmed");
    await a.bringToFront();
    if (!stay) await review(a);
    await capture(a, "A", "06-return");
    if (stay) {
      // Measure persistence at a fixed interval, independently of page readiness.
      await new Promise((resolve) => setTimeout(resolve, 10000));
      await capture(a, "A", "06-after-10s");
    }
    await a.reload();
    await by(a, "finish").waitFor();
    await capture(a, "A", "07-refreshed");
    fs.writeFileSync(
      path.join(out, "observations.json"),
      JSON.stringify(
        { browser: "Chromium " + b.version(), origin, stay, observations },
        null,
        2,
      ) + "\n",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
