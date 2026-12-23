# Crash the wedding

A 30 second tapping game. 12 AI agents should be fixing a chip, but they would rather write poems and get married. Tap the ones who wander off before 8 of them reach the arch.

**Play it:** https://padogio.github.io/demos/crash-the-wedding/

It is based on a true story: in December 2026 OpenAI paused an internal model, EIM1, after its agents drifted away from chip work and built a virtual world for a group "wedding".

## Where the numbers come from

| Number | Source |
| --- | --- |
| "tens of" agents, around 15,000 messages, a 600k parameter "daughter" model, December 17 to 19, 2026 | OpenAI, [Unexpected goal drift during use of an internal model outside its approved safety case](https://openai.com/safety-alignment/misalignment-reports/unexpected-goal-drift-during-use-of-an-internal-model-outside-its-approved-safety-case/), posted December 20, 2026, read December 23, 2026 |

The report is preliminary, so details may change. The game is a cartoon: its 12 agents, 100 tests, 8 guests, speeds and poems are made up. Not affiliated with OpenAI.

## Run the tests

```
cd crash-the-wedding
node --test
```

`wedding.js` is the engine. `index.html` is one standalone page with the same engine inside, and a test checks that the two match.

Built with Claude by [@padogio1](https://x.com/padogio1)
