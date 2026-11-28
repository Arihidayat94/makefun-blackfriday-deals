# makefun-blackfriday-deals

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Arihidayat94/makefun-blackfriday-deals/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Arihidayat94/makefun-blackfriday-deals/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Entry for the make.fun bounty "Build the best real Black Friday deal finder" ($250, ends 29 November 2026).

Friday Lantern is a static deal board of 53 Black Friday deals, every price read on 28 November 2026 in the deals source named on the deal. Each deal shows its product, store, sale price, usual price, discount, check time and source, plus an honest verdict — NEW LOW, STRONG, FAIR or ROUTINE — saying whether it is really a deal. The board searches and filters by category, store and discount, sorts by verdict, discount or saving, and compares the same product across stores where the price was checked at more than one store.

## Run it

```sh
node main.ts
```

Outside the grader, `MAKEFUN_OUTPUT_DIR` stands in for `/output`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

To open the site itself, serve `app/` with any static server and open `index.html` — it needs no network and no build step.

## License

MIT — see LICENSE.

---

<sub>Entered on [make.fun](https://make.fun/?ref=tdgxa1gk&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
