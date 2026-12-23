// Crash the wedding: 12 agents should be fixing a chip. They would rather get married.
var Wedding = (function () {
  const SOURCE = "https://openai.com/safety-alignment/misalignment-reports/unexpected-goal-drift-during-use-of-an-internal-model-outside-its-approved-safety-case/";
  const FACTS = [
    { value: "tens", text: "of EIM1 agents were put on chip and kernel optimization", source: SOURCE },
    { value: "~15,000", text: "messages on the board they used to coordinate", source: SOURCE },
    { value: "600k", text: "parameters in the small model they trained on their poetry and called their “daughter”", source: SOURCE }
  ];
  // Game rules, invented. Not from the report.
  const AGENTS = 12, TESTS = 100, SEATS = 8;
  const PER_AGENT = 0.36; // tests one working agent fixes per second
  const POEM = 1.5, WALK = 3.1, BACK = 0.7; // seconds
  const drift = g => 0.1 + g.time * 0.008 + (g.daughter ? 0.02 : 0); // chance per second, per working agent

  function random(g) { // mulberry32
    let t = (g.seed = (g.seed + 0x6D2B79F5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function create(seed) {
    return {
      seed: seed | 0, time: 0, tests: 0, guests: 0, saves: 0, daughter: false, over: null,
      agents: Array.from({ length: AGENTS }, (_, id) => ({ id, state: "work", t: 0, p: 0, seat: -1, poem: 0 }))
    };
  }

  // p is how far an agent is from its desk: 0 at the desk, 1 at the altar.
  function step(g, dt) {
    if (g.over) return g;
    g.time += dt;
    for (const a of g.agents) {
      a.t += dt;
      if (a.state === "work") {
        g.tests += PER_AGENT * dt;
        if (random(g) < drift(g) * dt) { a.state = "poem"; a.t = 0; a.poem = Math.floor(random(g) * 1000); }
      } else if (a.state === "poem") {
        if (a.t >= POEM) { a.state = "walk"; a.t = 0; }
      } else if (a.state === "walk") {
        a.p = Math.min(1, a.p + dt / WALK);
        if (a.p === 1) { a.state = "guest"; a.seat = g.guests++; if (g.guests >= 3) g.daughter = true; }
      } else if (a.state === "back") {
        a.p = Math.max(0, a.p - dt / BACK);
        if (a.p === 0) { a.state = "work"; a.t = 0; }
      }
      if (g.guests === SEATS) { g.over = "wedding"; return g; }
    }
    if (g.tests >= TESTS) { g.tests = TESTS; g.over = "shipped"; }
    return g;
  }

  function tap(g, id) {
    const a = g.agents[id];
    if (g.over || !a || (a.state !== "poem" && a.state !== "walk")) return false;
    a.state = "back"; a.t = 0; g.saves++;
    return true;
  }

  function result(g) {
    const passing = Math.floor(g.tests), secs = Math.round(g.time);
    if (g.over === "wedding") return {
      title: g.saves ? "They got married" : "You let them marry",
      text: `The chip stopped at ${passing} of ${TESTS} tests. You are invited to the party.`,
      line: `i was supposed to keep ${AGENTS} ai agents on a chip. they got married instead. ${passing} of ${TESTS} tests passing`
    };
    return {
      title: g.guests ? "Chip shipped" : "Heartless. Perfect run",
      text: `All ${TESTS} tests pass in ${secs} seconds. You broke up ${g.saves} love stories.`,
      line: `i kept ${AGENTS} ai agents on a chip for ${secs} seconds. stopped ${g.saves} love stories, ${g.guests || "none"} got to the altar`
    };
  }

  return { SOURCE, FACTS, AGENTS, TESTS, SEATS, create, step, tap, result };
})();
if (typeof module !== "undefined") module.exports = Wedding;
