// Burn my plan: how long does your money last at an Anthropic researcher's pace?
var Burn = (function () {
  const SOURCE = "https://www.anthropic.com/research/ai-changing-ai-research";
  const DAY = 86400;
  // API-equivalent spend per researcher per day, at list prices, 28-day average (Figure 1).
  const BURNERS = {
    median: { perDay: 23000, label: "Median now", who: "a median anthropic researcher", source: SOURCE },
    top: { perDay: 252000, label: "Top 10% line", who: "a 90th percentile anthropic researcher", source: SOURCE },
    january: { perDay: 197, label: "Median in January", who: "a median anthropic researcher in january", source: SOURCE }
  };
  const perSecond = id => BURNERS[id].perDay / DAY;
  const secondsToBurn = (amount, id) => amount / perSecond(id);

  function stateAt(amount, id, elapsed) {
    const total = secondsToBurn(amount, id);
    const t = Math.min(Math.max(elapsed, 0), total);
    return { elapsed: t, left: amount * (1 - t / total), done: elapsed >= total };
  }

  function pair(value, big, small, size) {
    let a = Math.floor(value / size), b = Math.round((value % size) / (size === 60 ? 1 : 60));
    if (b === 60) { a += 1; b = 0; }
    return b ? `${a} ${big} ${b} ${small}` : `${a} ${big}`;
  }
  const units = (n, word) => {
    const v = n < 10 ? Math.round(n * 10) / 10 : Math.round(n);
    return `${v.toLocaleString("en-US")} ${word}${v === 1 ? "" : "s"}`;
  };
  function formatDuration(s) {
    if (s < 120) return units(s, "second");
    if (s < 7170) return pair(s, "min", "s", 60);
    if (s < 2 * DAY) return pair(s, "h", "min", 3600);
    if (s < 730 * DAY) return units(s / DAY, "day");
    return units(s / (365 * DAY), "year");
  }

  const formatOff = off => (off < 10 ? Math.round(off * 10) / 10 : Math.round(off)).toLocaleString("en-US") + "x";

  function scoreGuess(guess, actual) {
    const off = Math.max(guess / actual, actual / guess);
    return {
      off,
      side: guess >= actual ? "long" : "short",
      grade: off <= 1.25 ? "bullseye" : off <= 3 ? "close" : off <= 20 ? "off" : "way off"
    };
  }

  const SHOW = 8; // a burn never takes more than 8 seconds on screen
  const speedFor = seconds => Math.max(1, seconds / SHOW);

  function parseAmount(text) {
    const clean = String(text).replace(/[$,\s]/g, "");
    if (!/^\d+(\.\d+)?$/.test(clean)) return null;
    const n = Number(clean);
    return n > 0 && n <= 1e9 ? n : null;
  }

  const money = n => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

  function shareLine(amount, id, guess) {
    const actual = secondsToBurn(amount, id);
    return `i guessed ${money(amount)} would last ${formatDuration(guess)} at the pace of ${BURNERS[id].who}. ` +
      `it lasted ${formatDuration(actual)}. off by ${formatOff(scoreGuess(guess, actual).off)}`;
  }

  return { BURNERS, perSecond, secondsToBurn, stateAt, formatDuration, formatOff, scoreGuess, speedFor, parseAmount, money, shareLine };
})();
if (typeof module !== "undefined") module.exports = Burn;
