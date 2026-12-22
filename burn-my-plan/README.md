# Burn my plan

How long would your AI plan last at an Anthropic researcher's pace? Pick your plan, guess, light the banknote and find out how far off you were.

**Play it:** https://padogio.github.io/demos/burn-my-plan/

A $20 plan lasts 75 seconds at the median researcher's pace, 6.9 seconds at the 90th percentile, and 2 h 26 min at January's median.

## Where the numbers come from

| Number | Source |
| --- | --- |
| $23,000 a day (median), $252,000 a day (90th percentile), $197 a day (median in January) | Anthropic, [How AI is changing AI research](https://www.anthropic.com/research/ai-changing-ai-research), December 21, 2026, Figure 1 |
| $20 Pro (billed monthly), $100 Max, $200 Ultra | [Claude pricing](https://claude.com/pricing), read December 22, 2026 |

The daily figures are AI agent usage priced at API list prices, not what Anthropic pays. They are 28-day averages for the Research, Safety and Inference teams, and Anthropic calls its estimates approximate. The seconds are my own math: the daily figure divided by 86,400. A plan is not billed like the API, so this compares prices, not how much Claude you get.

## Run the tests

```
cd burn-my-plan
node --test
```

`burn.js` is the engine. `index.html` is one standalone page with the same engine inside, and a test checks that the two match.

Built with Claude by [@padogio1](https://x.com/padogio1)
