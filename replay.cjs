const { chromium } = require("playwright"),
  fs = require("fs");
(async () => {
  const start = Date.now(),
    rows = [],
    b = await chromium.launch({
      proxy: process.env.TEST_PROXY
        ? { server: process.env.TEST_PROXY }
        : undefined,
    }),
    p = await b.newPage({ ignoreHTTPSErrors: !!process.env.TEST_PROXY });
  p.setDefaultTimeout(8000);
  const el = (x) => p.locator('[data-test="' + x + '"]'),
    click = (x) => el(x).click(),
    read = (x) => el(x).innerText();
  let area = "Access";
  function check(action, expected, actual) {
    rows.push({
      id: rows.length + 1,
      area,
      action,
      expected,
      actual,
      result: expected === actual ? "pass" : "fail",
    });
  }
  await p.goto("https://www.saucedemo.com/");
  const pass = (await p.locator(".login_password").innerText()).split("\n")[1];
  for (const [u, w, msg] of [
    ["", "", "Username is required"],
    ["standard_user", "", "Password is required"],
    ["", pass, "Username is required"],
    ["standard_user", "x", "do not match"],
    ["locked_out_user", pass, "locked out"],
    ["x", pass, "do not match"],
  ]) {
    await el("username").fill(u);
    await el("password").fill(w);
    await click("login-button");
    let error = await read("error");
    check(
      "Submit " +
        (u || "blank user") +
        " with " +
        (w === pass ? "demo" : w ? "wrong" : "blank") +
        " password",
      msg,
      error.includes(msg) ? msg : error,
    );
  }
  await click("error-button");
  check("Dismiss alert", 0, await el("error").count());
  await el("username").fill("standard_user");
  await click("login-button");
  check(
    "Submit standard user with demo password",
    "Products",
    await read("title"),
  );
  area = "Inventory";
  const names = await el("inventory-item-name").allInnerTexts(),
    prices = await el("inventory-item-price").allInnerTexts();
  check("Count products", 6, names.length);
  for (let i = 0; i < 6; i++) {
    await el("inventory-item-name").nth(i).click();
    await el("back-to-products").waitFor();
    check(
      "Open " + names[i] + " and compare detail price",
      prices[i],
      await read("inventory-item-price"),
    );
    await el("add-to-cart").click();
    check(
      "Add " + names[i] + " from details and inspect badge",
      String(i + 1),
      await read("shopping-cart-badge"),
    );
    await click("back-to-products");
    await el("product-sort-container").waitFor();
  }
  for (let mode of ["za", "az", "lohi", "hilo"]) {
    await el("product-sort-container").selectOption(mode);
    let alpha = mode.length === 2,
      data = alpha
        ? [...names].sort()
        : [...prices].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
    if (["za", "hilo"].includes(mode)) data.reverse();
    check(
      "Select sort " + mode,
      data.join(", "),
      (
        await el("inventory-item-" + (alpha ? "name" : "price")).allInnerTexts()
      ).join(", "),
    );
  }
  area = "Cart";
  await p.reload();
  await click("shopping-cart-link");
  await el("checkout").waitFor();
  check("Reload and open full cart", 6, await el("inventory-item").count());
  for (let i = 5; i >= 0; i--) {
    let item = el("inventory-item").filter({ hasText: names[i] });
    check(
      "Compare cart price for " + names[i],
      prices[i],
      await item.locator(".inventory_item_price").innerText(),
    );
    await item.locator("button").click();
    await item.waitFor({state:"hidden"});
    check(
      "Remove " + names[i] + " and recount lines",
      i,
      await el("inventory-item").count(),
    );
  }
  check(
    "Inspect badge after last removal",
    0,
    await el("shopping-cart-badge").count(),
  );
  await click("continue-shopping");
  await el("product-sort-container").waitFor();
  check("Continue shopping", "Products", await read("title"));
  area = "Checkout";
  await click("add-to-cart-sauce-labs-backpack");
  await click("shopping-cart-link");
  await el("checkout").waitFor();
  await click("checkout");
  await el("firstName").waitFor();
  check(
    "Check out one backpack",
    "Checkout: Your Information",
    await read("title"),
  );
  for (let [a, c, z, msg] of [
    ["", "", "", "First Name"],
    ["A", "", "", "Last Name"],
    ["A", "B", "", "Postal Code"],
    ["", "B", "0", "First Name"],
    ["A", "", "0", "Last Name"],
  ]) {
    await el("firstName").fill(a);
    await el("lastName").fill(c);
    await el("postalCode").fill(z);
    await click("continue");
    check(
      "Continue with " + [a, c, z].map((v) => v || "blank").join(" / "),
      "Error: " + msg + " is required",
      await read("error"),
    );
  }
  await el("lastName").fill("B");
  await click("continue");
  await el("finish").waitFor();
  for (let [field, value] of Object.entries({
    title: "Checkout: Overview",
    "inventory-item-name": "Sauce Labs Backpack",
    "item-quantity": "1",
    "subtotal-label": "Item total: $29.99",
    "tax-label": "Tax: $2.40",
    "total-label": "Total: $32.39",
  }))
    check("Submit A / B / 0 and inspect " + field, value, await read(field));
  await p.screenshot({ path: "overview.png" });
  await click("finish");
  check(
    "Finish purchase",
    "Thank you for your order!",
    await read("complete-header"),
  );
  await click("back-to-products");
  await el("product-sort-container").waitFor();
  check(
    "Return to catalog after purchase",
    0,
    await el("shopping-cart-badge").count(),
  );
  await p.click("#react-burger-menu-btn");
  await click("logout-sidebar-link");
  await el("login-button").waitFor();
  check(
    "Log out and inspect login control",
    true,
    await el("login-button").isVisible(),
  );
  console.log(
    rows.length,
    rows.filter((x) => x.result === "fail"),
  );
  fs.writeFileSync(
    "run.json",
    JSON.stringify({ start, duration: Date.now() - start, rows }, null, 2),
  );
  await b.close();
  if(rows.length!==55||rows.some(x=>x.result==="fail")) process.exitCode=1;
})();
