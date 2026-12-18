# SauceDemo release assessment

## Test plan and strategy

Evaluate whether a standard shopper can sign in, select the right product and complete a demo order. Use a clean Chromium session on https://www.saucedemo.com/ and the demo password displayed there. Do not use personal data. No actual payment, shipment, load testing or production systems are in scope.

Start with the login screen available and six seeded products. Execute the numbered scenarios in order within one session. Each case inherits the preceding state. To reproduce a single case, replay the prefix from a fresh session. Enter the three checkout values as first name, last name and postal code. Price sorting compares numeric values. The expected totals assume 8% tax rounded to cents.

## Risk matrix and requirements traceability

|Requirement and scenario|Probability|Impact|Priority|Cases|
|---|---|---|---|---|
|R1 Reject missing or invalid credentials and admit a standard user|Medium|High|P0|1–8|
|R2 Maintain product identity, pricing and sort order|Medium|Medium|P1|9–25|
|R3 Persist selections across refresh and remove individual items|High|High|P0|26–40|
|R4 Require buyer data and calculate correct totals|High|High|P0|41–52|
|R5 Complete order, clear cart and exit|Medium|High|P0|53–55|

## Smoke checklist

- [ ] Reject a locked account then authenticate as standard_user.
- [ ] Select the backpack and check one line in the cart.
- [ ] Submit A, B and 0. Verify $32.39 before Finish.
- [ ] Verify confirmation, empty cart and logout.

## Regression checklist

- [ ] Check every missing-field partition and error dismissal.
- [ ] Compare all detail prices and verify each badge increment.
- [ ] Sort both ways on both keys and reload.
- [ ] Remove all six items individually, including the final item.
- [ ] Check the one-character input boundary and all review amounts.
- [ ] Follow the purchase through logout.

## Exploratory charter

Spend up to 30 minutes on session consistency. Open a second tab, remove an item, navigate back during checkout and refresh both tabs. Compare cart lines, badge and final total before submitting. Capture timestamps, tabs, build information and minimal reproduction steps. Stop if stale state permits an incorrect total. An agent-led session reached the stop condition. See [SD-01 and its evidence](EXPLORATION.md).

## Bug reports and triage

No confirmed product defects in this replay. Harness incident QA-01 occurred when case 47 read the prior screen title immediately after Continue. The next checks saw correct overview values. Waiting for the Finish button resolved the mismatch on rerun. For a product discrepancy record browser, case ID, setup, steps, expected and actual behavior, severity, screenshot and reproducibility before escalation.

## Execution, summary and readiness

The linked HTML report and run.json record a browser-assisted sequential replay of 55 checkpoints. The overview screenshot captures the order before submission. All 55 passed in the recorded replay. The separate two-tab exploration exposed SD-01. Hold multi-tab checkout sign-off until the team verifies submission behavior and checks another browser engine. Re-run affected cases and smoke after changes.
