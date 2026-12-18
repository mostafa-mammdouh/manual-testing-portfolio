# One cart, two checkout totals

**SD-01 · Open · High priority for checkout review**

A shopper removed the $9.99 bike light in one tab. Ten seconds later, the other tab still showed the light and its tax. The shopper could see an enabled Finish button beside a total that was $10.79 too high. Reloading corrected the total. No order was submitted. Whether the demo would accept a stale order remains unknown.

## Session notes

An AI agent explored [SauceDemo](https://www.saucedemo.com/) with Playwright in Chromium 161.0.8219.4 on Linux, using a 1200 × 920 viewport and fresh contexts. The public demo did not display a build number. The charter covered R3 (cart state) and R4 (checkout accuracy). The investigation ended early under the charter’s stop rule once a stale review was visible. Two independent confirmation checks stopped short of Finish.

The first path used Back to return to the information form. Continuing from that form picked up the removal. That suggested a different question. What happens if the shopper leaves the review open the whole time?

| Tab A after tab B removed the light | Badge | Subtotal | Tax | Total |
|---|---:|---:|---:|---:|
| Back to the form, then Continue | 1 | $29.99 | $2.40 | $32.39 |
| Review left open, after 10 seconds | 2 | $39.98 | $3.20 | $43.18 |
| Same review after reload | 1 | $29.99 | $2.40 | $32.39 |

## Reproduce SD-01

1. Sign in as the standard demo shopper. Add one backpack and one bike light. Open the cart in tabs A and B of the same session.
2. In A, proceed through checkout with synthetic details. Leave the $43.18 overview open.
3. In B, remove the light and refresh. Confirm the backpack is the only line.
4. Return to A and wait ten seconds. Compare the lines, badge, tax, total and Finish button. Do not submit.
5. Reload A and compare again.

**Expected behavior.** On returning to the review, show the current cart and recalculate the total, or ask the shopper to review the updated order before allowing submission. This is a proposed consistency rule for the demo. Confirm it with the product owner.

**Observed behavior.** Both timed checks reproduced the stale two-item review. The screenshots show [B after removal](exploration/05-confirmed.png), [A after ten seconds](exploration/06-after-10s.png) and [A after reload](exploration/07-refreshed.png).

## Evidence and release decision

All times are UTC on 18 December 2026. Each log records the visible fields and timestamps.

| First to last observation | Approach | Result |
|---|---|---|
| [16:25:19–16:25:21](exploration/back.json) | Back, remove, Continue | Recalculated |
| [16:25:23–16:25:35](exploration/stay.json) | Keep review open | Stale until refresh |
| [16:25:38–16:25:49](exploration/repeat.json) | Repeat in a clean session | Stale until refresh |

The 55 single-tab checks still pass. They do not cover this sequence. Hold sign-off on multi-tab checkout until the team confirms what happens at submission in an instrumented sandbox. Compare the cart version, line IDs and amounts at review and submission. Repeat after the fix with removal, addition and an unchanged cart. Include a second browser engine.

## Replay the observation

Run from this repository with Node 24. Each command opens a fresh browser context and writes local screenshots and a JSON log. These are observation scripts. An exit code of zero means the capture succeeded.

```sh
npm ci
npx playwright install --with-deps chromium
node explore.cjs test-results/back
node explore.cjs test-results/stay --stay
```
