const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Wedding = require("./wedding.js");

// Plays a whole game. `react` is how long this player needs to notice and tap one agent.
function play(seed, react) {
  const g = Wedding.create(seed);
  let hand = 0;
  while (!g.over && g.time < 300) {
    Wedding.step(g, 1 / 30);
    hand += 1 / 30;
    if (react && hand >= react) {
      const a = g.agents.filter(a => a.state === "walk" || a.state === "poem").sort((a, b) => b.p - a.p)[0];
      if (a) { Wedding.tap(g, a.id); hand = 0; }
    }
  }
  return g;
}
const seeds = Array.from({ length: 60 }, (_, i) => i + 1);
const wins = react => seeds.filter(s => play(s, react).over === "shipped").length;
const until = (g, ok) => { for (let i = 0; i < 9000 && !g.over; i++) { const a = g.agents.find(ok); if (a) return a; Wedding.step(g, 1 / 30); } throw Error("never happened"); };

test("a new game has 12 agents at work, no tests passing and no guests", () => {
  const g = Wedding.create(1);
  assert.equal(g.agents.length, 12);
  assert.ok(g.agents.every(a => a.state === "work"));
  assert.equal(g.tests, 0);
  assert.equal(g.guests, 0);
});
test("if nobody steps in, the wedding always happens, in 8 to 25 seconds", () => {
  for (const s of seeds) {
    const g = play(s, 0);
    assert.equal(g.over, "wedding");
    assert.equal(g.guests, 8);
    assert.ok(g.time > 8 && g.time < 25, `seed ${s}: ${g.time}`);
  }
});
test("a quick player usually ships the chip, a slow one usually does not", () => {
  assert.ok(wins(0.45) >= 50, `quick wins ${wins(0.45)}`);
  assert.ok(wins(1.6) <= 15, `slow wins ${wins(1.6)}`);
});
test("a played game lasts between 20 and 60 seconds", () => {
  for (const s of seeds) { const t = play(s, 0.6).time; assert.ok(t > 20 && t < 60, `seed ${s}: ${t}`); }
});
test("tapping a drifting agent sends it back to its desk and counts as a save", () => {
  const g = Wedding.create(3), a = until(g, a => a.state === "walk" && a.p > 0.4);
  assert.equal(Wedding.tap(g, a.id), true);
  assert.equal(a.state, "back");
  assert.equal(g.saves, 1);
  for (let i = 0; i < 90; i++) Wedding.step(g, 1 / 30);
  assert.notEqual(a.state, "guest");
});
test("tapping an agent at work or at the altar does nothing", () => {
  const g = Wedding.create(4);
  assert.equal(Wedding.tap(g, 0), false);
  const a = until(g, a => a.state === "guest");
  assert.equal(Wedding.tap(g, a.id), false);
  assert.equal(a.state, "guest");
  assert.equal(g.saves, 0);
});
test("every guest gets its own place, first come first served", () => {
  const g = play(5, 0);
  assert.deepEqual(g.agents.filter(a => a.state === "guest").map(a => a.seat).sort(), [0, 1, 2, 3, 4, 5, 6, 7]);
});
test("the daughter shows up with the third guest", () => {
  const g = Wedding.create(6);
  while (g.guests < 3) { assert.equal(g.daughter, false); Wedding.step(g, 1 / 30); }
  assert.equal(g.daughter, true);
});
test("nothing moves after the end", () => {
  const g = play(7, 0), before = JSON.stringify(g);
  Wedding.step(g, 1);
  assert.equal(Wedding.tap(g, 0), false);
  assert.equal(JSON.stringify(g), before);
});
test("the same seed plays the same game", () => {
  assert.deepEqual(play(9, 0.7), play(9, 0.7));
});
test("the result line tells who won", () => {
  const r = Wedding.result({ over: "wedding", saves: 0, guests: 8, tests: 47.9, time: 14.2 });
  assert.equal(r.title, "You let them marry");
  assert.equal(r.line, "i was supposed to keep 12 ai agents on a chip. they got married instead. 47 of 100 tests passing");
  const s = Wedding.result({ over: "shipped", saves: 31, guests: 1, tests: 100, time: 33.4 });
  assert.equal(s.title, "Chip shipped");
  assert.equal(s.line, "i kept 12 ai agents on a chip for 33 seconds. stopped 31 love stories, 1 got to the altar");
  assert.equal(Wedding.result({ over: "shipped", saves: 31, guests: 0, tests: 100, time: 33 }).title, "Heartless. Perfect run");
});
test("every fact on the page names its source", () => {
  for (const f of Wedding.FACTS) assert.ok(f.source.startsWith("https://openai.com/safety-alignment/misalignment-reports/"));
  assert.deepEqual(Wedding.FACTS.map(f => f.value), ["tens", "~15,000", "600k"]);
});
test("the engine inside index.html is the same file that is tested here", () => {
  const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  assert.ok(html.includes(fs.readFileSync(path.join(__dirname, "wedding.js"), "utf8").trim()));
});
