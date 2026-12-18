# Manual testing portfolio

Follow 55 browser-assisted checks from invalid login through checkout, with risk priorities and a release recommendation.

## What the single-tab checks missed

[One cart, two checkout totals](EXPLORATION.md) documents an agent-led two-tab exploration. The same basket showed $43.18 before refresh and $32.39 afterwards. Includes screenshots, timestamps and a runnable example.

## Recorded GitHub Actions run

[55 checks passed, none failed or skipped](https://github.com/mostafa-mammdouh/manual-testing-portfolio/actions/runs/50322298365) on 2026-12-18 UTC. Job duration including setup was 52s.

The Chromium replay completed 55 ordered checks with no mismatches. Expected values come from the case list. The exploratory charter is separate.

[CI report](report.html) · [Earlier local results](local-report.html) · [Screenshot](overview.png) · [Workflow runs](https://github.com/mostafa-mammdouh/manual-testing-portfolio/actions)

## Architecture

The test plan maps requirements to ordered cases. A Chromium script replays each step and records expected and observed results in run.json.

```mermaid
flowchart LR
Requirements --> Cases --> Replay --> Evidence --> Decision
```

## Run from repository root

Use Node 24. Read [the test plan and release assessment](QA.md) before starting. Execute the rows in report.html in order, or replay the flow with the command above. The two-tab investigation has its own replay instructions.

```sh
npm ci && npx playwright install --with-deps chromium && npm test
```

The workflow in .github/workflows runs on pushes and manual dispatch. Download its evidence artifact for that run. The checked-in report is a dated snapshot.
