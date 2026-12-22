const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Burn = require("./burn.js");

const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} is not within ${tol} of ${b}`);

test("a $20 plan lasts about 75 seconds at the median researcher's pace", () => {
  near(Burn.secondsToBurn(20, "median"), 75.13, 0.01);
});
test("a $20 plan lasts under 7 seconds at the 90th percentile", () => {
  near(Burn.secondsToBurn(20, "top"), 6.857, 0.001);
});
test("in January the same $20 lasted about 2 hours and 26 minutes", () => {
  assert.equal(Burn.formatDuration(Burn.secondsToBurn(20, "january")), "2 h 26 min");
});
test("every burner carries the source it was read from", () => {
  for (const b of Object.values(Burn.BURNERS)) assert.equal(b.source, "https://www.anthropic.com/research/ai-changing-ai-research");
});
test("halfway through the burn half of the money is left, and it never goes below zero", () => {
  near(Burn.stateAt(200, "median", 375.652).left, 100, 0.01);
  const end = Burn.stateAt(200, "median", 1e9);
  assert.equal(end.left, 0);
  assert.equal(end.done, true);
});
test("durations read naturally at every scale", () => {
  assert.equal(Burn.formatDuration(6.857), "6.9 seconds");
  assert.equal(Burn.formatDuration(75.13), "75 seconds");
  assert.equal(Burn.formatDuration(751), "12 min 31 s");
  assert.equal(Burn.formatDuration(3600), "60 min");
  assert.equal(Burn.formatDuration(7199.9), "2 h");
  assert.equal(Burn.formatDuration(259200), "3 days");
  assert.equal(Burn.formatDuration(63072000), "2 years");
});
test("a guess is scored by how many times off it is, in both directions", () => {
  assert.equal(Burn.scoreGuess(750, 75).off, 10);
  assert.equal(Burn.scoreGuess(7.5, 75).off, 10);
  assert.equal(Burn.scoreGuess(750, 75).side, "long");
  assert.equal(Burn.scoreGuess(7.5, 75).side, "short");
  assert.equal(Burn.scoreGuess(80, 75).grade, "bullseye");
  assert.equal(Burn.scoreGuess(150, 75).grade, "close");
  assert.equal(Burn.scoreGuess(86400, 75).grade, "way off");
});
test("short burns play in real time, long ones are sped up to 8 seconds", () => {
  assert.equal(Burn.speedFor(6.857), 1);
  assert.equal(Burn.speedFor(80), 10);
});
test("amounts typed by people are cleaned, junk is refused", () => {
  assert.equal(Burn.parseAmount("$1,250.50"), 1250.5);
  for (const bad of ["", "abc", "-5", "0", "1e99"]) assert.equal(Burn.parseAmount(bad), null);
});
test("the share line tells the guess, the result and the miss", () => {
  assert.equal(
    Burn.shareLine(20, "median", 7513),
    "i guessed $20 would last 2 h 5 min at the pace of a median anthropic researcher. it lasted 75 seconds. off by 100x");
});
test("the engine inside index.html is the same file that is tested here", () => {
  const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  assert.ok(html.includes(fs.readFileSync(path.join(__dirname, "burn.js"), "utf8").trim()));
});
