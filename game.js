const WORLD_W = 960;
const WORLD_H = 540;
const CX = 480;
const CY = 278;
const RX = 392;
const RY = 198;
const MATCH_SECONDS = 45;
const OUT_LIMIT = 0.62;
const SEASON_KEY = "fightclub-punchline-pit-v1";
const FALLBACK = ["Shizzo", "Axe Pulse", "Rebel", "Traube", "Axe"];

const PERSONAS = {
  Shizzo: {
    title: "Der saubere Schnitt",
    color: "#e10600",
    speed: 228,
    weight: 1,
    radius: 32,
    punchCd: 0.4,
    punchPower: 390,
    punchRadius: 30,
    specialCd: 4.2,
    special: "double",
    specialLabel: "Zweite Zeile hinterher",
    prop: "mic",
    ai: { reaction: 0.18, mistake: 0.04, aggression: 0.72 },
    intro: "Shizzo: Die Tabelle lügt nicht. Ich schon manchmal, heute eher nicht.",
    win: "Shizzo nimmt drei Punkte mit, ohne die Frisur zu gefährden.",
    out: "Shizzo fliegt nur, wenn er es vorher so schreibt. Heute nicht.",
  },
  "Axe Pulse": {
    title: "Der langsame Treffer",
    color: "#ffd166",
    speed: 168,
    weight: 1.42,
    radius: 38,
    punchCd: 0.58,
    punchPower: 460,
    punchRadius: 34,
    specialCd: 5.4,
    special: "cleave",
    specialLabel: "Axt ausholen",
    prop: "axe",
    ai: { reaction: 0.34, mistake: 0.08, aggression: 0.58 },
    intro: "Axe Pulse: Ich zähle nicht bis drei. Ich zähle den Puls.",
    win: "Axe Pulse lässt den Beat stehen und den Rest gehen.",
    out: "Die Axt war schwerer als das Gleichgewicht.",
  },
  Rebel: {
    title: "Der ohne Bremse",
    color: "#7dff6a",
    speed: 262,
    weight: 0.82,
    radius: 27,
    punchCd: 0.36,
    punchPower: 320,
    punchRadius: 26,
    specialCd: 4.6,
    special: "dash",
    specialLabel: "Durch die Menge brechen",
    prop: "spikes",
    ai: { reaction: 0.22, mistake: 0.1, aggression: 0.74 },
    intro: "Rebel: Wenn das hier erlaubt ist, war die Regel die Mühe nicht wert.",
    win: "Rebel stellt die Ordnung wieder her. Also keine.",
    out: "Rebel nennt das einen taktischen Bühnensturz.",
  },
  Traube: {
    title: "Die runde Gefahr",
    color: "#b388ff",
    speed: 188,
    weight: 1.16,
    radius: 34,
    punchCd: 0.46,
    punchPower: 300,
    punchRadius: 28,
    specialCd: 4.8,
    special: "peel",
    specialLabel: "Schalen fallen lassen",
    prop: "grapes",
    ai: { reaction: 0.3, mistake: 0.16, aggression: 0.48 },
    intro: "Traube: Klein, rund, unterschätzt. Der Klassiker funktioniert.",
    win: "Süßer Sieg. Die Kerne behält Traube.",
    out: "Traube rollt nur. Das ist Logistik, kein Abgang.",
  },
  Axe: {
    title: "Der ohne Nachnamen",
    color: "#ff8c42",
    speed: 206,
    weight: 1,
    radius: 30,
    punchCd: 0.48,
    punchPower: 350,
    punchRadius: 30,
    specialCd: 4.4,
    special: "boom",
    specialLabel: "Axt werfen und bereuen",
    prop: "twinaxe",
    ai: { reaction: 0.26, mistake: 0.14, aggression: 0.64 },
    intro: "Axe: Axe Pulse hat den Nachnamen. Ich habe das Problem.",
    win: "Zwei Buchstaben, drei Punkte. Axe lässt das so stehen.",
    out: "Die Axt kam wirklich zurück. Axe auch, nur nach unten.",
  },
};

const PAIR_LINES = [
  [["Axe", "Axe Pulse"], [
    "Axe Pulse: Hör auf, meinen Vornamen als Waffe zu tragen.",
    "Axe: Es ist kein Vorname. Es ist ein Aufprall.",
  ]],
  [["Shizzo", "Traube"], [
    "Shizzo: Du bist eine Beilage mit Ambitionen.",
    "Traube: Und du ein Favorit mit Angst vor Schalen.",
  ]],
  [["Rebel", "Shizzo"], [
    "Rebel: Neun Karrierepunkte und trotzdem so ernst.",
    "Shizzo: Ernst wird es, wenn du den Rand küsst.",
  ]],
  [["Rebel", "Traube"], [
    "Traube: Ich war zuerst im Obstkorb.",
    "Rebel: Ich war zuerst dagegen.",
  ]],
  [["Axe Pulse", "Rebel"], [
    "Axe Pulse: Halt still. Der Puls will mitzählen.",
    "Rebel: Ich halt still, wenn die Axt Urlaub macht.",
  ]],
  [["Axe", "Traube"], [
    "Axe: Traube plus Axt ergibt einen Smoothie.",
    "Traube: Nur wenn du zuerst hineinfliegst.",
  ]],
  [["Axe", "Shizzo"], [
    "Shizzo: Dich führt die Tabelle unter Vorbehalt.",
    "Axe: Vorbehalt ist mein zweiter Vorname. Moment, ich habe keinen.",
  ]],
];

const BARS = ["BAR!", "BOOM", "AUTSCH", "FLOW", "HUCH", "NICE", "OH"];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const screenEl = document.getElementById("screen");
const countEl = document.getElementById("count");
const hudEl = document.getElementById("hud");
const timerEl = document.getElementById("timer");
const hudStatus = document.getElementById("hudStatus");
const meterFill = document.getElementById("meterFill");
const announcer = document.getElementById("announcer");
const seasonBody = document.querySelector("#seasonTable tbody");
const logEl = document.getElementById("log");
const resetBtn = document.getElementById("resetBtn");
const soundBtn = document.getElementById("soundBtn");
const stick = document.getElementById("stick");
const knob = document.getElementById("knob");
const punchBtn = document.getElementById("punchBtn");
const specialBtn = document.getElementById("specialBtn");

const keys = new Set();
const edges = { punch: false, special: false };
const joy = { x: 0, y: 0, active: false };

let audioCtx = null;
let soundOn = true;
let roster = [];
let career = new Map();
let season = { rows: {}, log: [] };
let phase = "boot";
let playerName = "";
let fighters = [];
let peels = [];
let axes = [];
let particles = [];
let popups = [];
let shake = 0;
let cheer = 0;
let timeLeft = MATCH_SECONDS;
let countdown = 0;
let finished = false;
let banterCd = 2;
let lastTime = performance.now();
let resetTimer = 0;

function personaOf(name) {
  if (PERSONAS[name]) return PERSONAS[name];
  let hash = 0;
  for (const ch of name) hash = (hash * 33 + ch.charCodeAt(0)) >>> 0;
  return {
    title: "Gast aus der CSV",
    color: `hsl(${hash % 360} 72% 56%)`,
    speed: 200,
    weight: 1,
    radius: 32,
    punchCd: 0.46,
    punchPower: 340,
    punchRadius: 28,
    specialCd: 5,
    special: "double",
    specialLabel: "Die letzte Zeile wiederholen",
    prop: "mic",
    ai: { reaction: 0.26, mistake: 0.16, aggression: 0.62 },
    intro: `${name} betritt den Pit, weil die CSV den Namen hergibt.`,
    win: `${name} nimmt die drei Punkte mit, bevor jemand nachbuchstabiert.`,
    out: `${name} verlässt die Bühne seitwärts.`,
  };
}

function parseCsv(text) {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length < 2) return [];
  const rows = [];
  for (const line of lines.slice(1)) {
    const cols = line.split(",");
    if (cols.length < 6) continue;
    rows.push({
      name1: cols[1]?.trim() ?? "",
      name2: cols[2]?.trim() ?? "",
      runden1: Number(cols[3] ?? 0),
      runden2: Number(cols[4] ?? 0),
    });
  }
  return rows;
}

function emptyRow(name) {
  return { name, spiele: 0, siege: 0, unentschieden: 0, niederlagen: 0, punkte: 0 };
}

function calculateRanking(matches) {
  const table = new Map();
  const get = (name) => {
    if (!name) return null;
    if (!table.has(name)) table.set(name, emptyRow(name));
    return table.get(name);
  };
  for (const match of matches) {
    const p1 = get(match.name1);
    const p2 = get(match.name2);
    if (!p1 || !p2 || match.name1 === match.name2) continue;
    p1.spiele += 1;
    p2.spiele += 1;
    if (match.runden1 > match.runden2) {
      p1.siege += 1;
      p2.niederlagen += 1;
      p1.punkte += 3;
    } else if (match.runden2 > match.runden1) {
      p2.siege += 1;
      p1.niederlagen += 1;
      p2.punkte += 3;
    } else {
      p1.unentschieden += 1;
      p2.unentschieden += 1;
      p1.punkte += 1;
      p2.punkte += 1;
    }
  }
  return [...table.values()].sort(
    (a, b) => b.punkte - a.punkte || a.name.localeCompare(b.name, "de")
  );
}

function loadSeason(names) {
  let data = { rows: {}, log: [] };
  try {
    const raw = localStorage.getItem(SEASON_KEY);
    if (raw) data = { rows: {}, log: [], ...JSON.parse(raw) };
  } catch {
    data = { rows: {}, log: [] };
  }
  const rows = {};
  for (const name of names) rows[name] = { ...emptyRow(name), ...(data.rows?.[name] || {}) , name };
  for (const [name, row] of Object.entries(data.rows || {})) {
    if (!rows[name]) rows[name] = { ...emptyRow(name), ...row, name };
  }
  return { rows, log: Array.isArray(data.log) ? data.log.slice(0, 8) : [] };
}

function saveSeason() {
  try {
    localStorage.setItem(SEASON_KEY, JSON.stringify(season));
  } catch {
    /* private mode */
  }
}

function rankedSeason() {
  return Object.values(season.rows).sort((a, b) =>
    b.punkte - a.punkte
    || (career.get(b.name)?.punkte ?? 0) - (career.get(a.name)?.punkte ?? 0)
    || a.name.localeCompare(b.name, "de")
  );
}

function nameList(names) {
  if (names.length <= 1) return names[0] || "";
  return `${names.slice(0, -1).join(", ")} und ${names[names.length - 1]}`;
}

function say(text) {
  announcer.textContent = text;
}

function popup(x, y, text, color = "#ffd166") {
  popups.push({ x, y, text, color, life: 0.85 });
  if (popups.length > 24) popups.shift();
}

function burst(x, y, color, count = 8) {
  if (reduceMotion) return;
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 50 + Math.random() * 170;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.35 + Math.random() * 0.25,
      color,
    });
  }
  if (particles.length > 180) particles.splice(0, particles.length - 180);
}

function bump(amount) {
  if (!reduceMotion) shake = Math.max(shake, amount);
}

function ensureAudio() {
  if (!soundOn) return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type, gain, slide = 0) {
  const ctxAudio = ensureAudio();
  if (!ctxAudio) return;
  const osc = ctxAudio.createOscillator();
  const amp = ctxAudio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  if (slide) osc.frequency.linearRampToValueAtTime(Math.max(40, freq + slide), ctxAudio.currentTime + dur);
  amp.gain.value = gain;
  amp.gain.exponentialRampToValueAtTime(0.001, ctxAudio.currentTime + dur);
  osc.connect(amp);
  amp.connect(ctxAudio.destination);
  osc.start();
  osc.stop(ctxAudio.currentTime + dur);
}

function sfx(kind) {
  if (kind === "punch") tone(210, 0.08, "square", 0.04, -80);
  if (kind === "special") tone(420, 0.14, "sawtooth", 0.035, 180);
  if (kind === "slip") tone(160, 0.16, "triangle", 0.04, -90);
  if (kind === "out") tone(180, 0.28, "sine", 0.05, -120);
  if (kind === "win") {
    tone(523, 0.12, "triangle", 0.04);
    setTimeout(() => tone(659, 0.14, "triangle", 0.04), 90);
    setTimeout(() => tone(784, 0.2, "triangle", 0.045), 180);
  }
}

function ellipseNorm(x, y) {
  const dx = (x - CX) / RX;
  const dy = (y - CY) / RY;
  return dx * dx + dy * dy;
}

function makeFighter(name, x, y, player) {
  const persona = personaOf(name);
  return {
    name,
    persona,
    player,
    radius: persona.radius,
    x, y,
    vx: 0,
    vy: 0,
    ax: 0,
    ay: 0,
    facing: Math.atan2(CY - y, CX - x),
    alive: true,
    outTime: 0,
    hitstun: 0,
    punchCd: 0.3 + Math.random() * 0.2,
    specialCd: player ? 0 : 0.4,
    slideT: 0,
    peelLock: 0,
    windup: 0,
    dashT: 0,
    dashX: 1,
    dashY: 0,
    dashHit: new Set(),
    echo: 0,
    swing: null,
    hype: 0,
    lastHitBy: null,
    think: Math.random() * 0.3,
    bob: Math.random() * Math.PI * 2,
  };
}

function living() {
  return fighters.filter((fighter) => fighter.alive);
}

function startPunch(fighter, opts = {}) {
  if (!fighter.alive || fighter.windup > 0 || fighter.dashT > 0) return false;
  if (!opts.force && (fighter.punchCd > 0 || fighter.hitstun > 0)) return false;
  fighter.punchCd = fighter.persona.punchCd;
  fighter.swing = {
    t: opts.time ?? 0.12,
    power: fighter.persona.punchPower * (opts.powerMul ?? 1),
    radius: fighter.persona.punchRadius * (opts.radiusMul ?? 1),
    hit: new Set(),
  };
  sfx("punch");
  return true;
}

function startSpecial(fighter) {
  if (!fighter.alive || fighter.specialCd > 0 || fighter.windup > 0 || fighter.hitstun > 0 || fighter.dashT > 0) {
    return false;
  }
  fighter.specialCd = fighter.persona.specialCd;
  sfx("special");
  if (fighter.persona.special === "double") {
    if (startPunch(fighter)) fighter.echo = 0.16;
    else fighter.echo = 0.2;
    popup(fighter.x, fighter.y - 28, "NOCHMAL");
    return true;
  }
  if (fighter.persona.special === "cleave") {
    fighter.windup = 0.32;
    popup(fighter.x, fighter.y - 28, "AUSHOLEN");
    return true;
  }
  if (fighter.persona.special === "dash") {
    fighter.dashT = 0.18;
    fighter.dashX = Math.cos(fighter.facing);
    fighter.dashY = Math.sin(fighter.facing);
    fighter.dashHit = new Set();
    popup(fighter.x, fighter.y - 28, "PLATZ");
    return true;
  }
  if (fighter.persona.special === "peel") {
    spawnPeel(fighter, 0);
    spawnPeel(fighter, 0.9);
    popup(fighter.x, fighter.y - 28, "SCHALE");
    say("Jemand hat wieder etwas fallen lassen.");
    return true;
  }
  if (fighter.persona.special === "boom") {
    const angle = fighter.facing + (fighter.player ? 0 : (Math.random() - 0.5) * 0.5);
    axes.push({
      owner: fighter,
      x: fighter.x + Math.cos(angle) * 28,
      y: fighter.y + Math.sin(angle) * 28,
      vx: Math.cos(angle) * 430,
      vy: Math.sin(angle) * 430,
      life: 1.55,
      spin: 0,
      hit: new Set(),
    });
    popup(fighter.x, fighter.y - 28, "WIRF");
    return true;
  }
  return startPunch(fighter);
}

function spawnPeel(fighter, offset) {
  const angle = fighter.facing + offset;
  peels.push({
    owner: fighter.name,
    x: fighter.x + Math.cos(angle) * 36,
    y: fighter.y + Math.sin(angle) * 36,
    life: 6.2,
    spin: Math.random() * Math.PI,
  });
}

function hit(attacker, target, power) {
  if (!target.alive || target === attacker || target.hitstun > 0 || target.dashT > 0) return false;
  const dx = target.x - attacker.x;
  const dy = target.y - attacker.y;
  const len = Math.hypot(dx, dy) || 1;
  const force = power / target.persona.weight;
  target.vx += (dx / len) * force;
  target.vy += (dy / len) * force;
  target.hitstun = 0.24;
  target.lastHitBy = attacker.name;
  attacker.hype += 8;
  popup(target.x, target.y - 26, BARS[(attacker.hype + target.hype) % BARS.length]);
  burst(target.x, target.y, target.persona.color, 7);
  bump(5);
  cheer = Math.min(1, cheer + 0.45);
  sfx("punch");
  return true;
}

function eliminate(fighter) {
  if (!fighter.alive) return;
  fighter.alive = false;
  fighter.vx = 0;
  fighter.vy = 0;
  fighter.swing = null;
  sfx("out");
  bump(8);
  burst(fighter.x, fighter.y, fighter.persona.color, 16);
  const credit = fighters.find((entry) => entry.name === fighter.lastHitBy && entry !== fighter);
  if (credit) {
    credit.hype += 22;
    credit.elims = (credit.elims || 0) + 1;
    say(`${credit.name} schickt ${fighter.name} ins Publikum.`);
    popup(fighter.x, fighter.y - 20, "RAUS", "#ffffff");
  } else {
    say(`${fighter.name} findet den Ausgang ohne fremde Hilfe.`);
    popup(fighter.x, fighter.y - 20, "EIGENTOR", "#ffb4a8");
  }
}

function award(winners, draw) {
  const winnerSet = new Set(winners);
  for (const fighter of fighters) {
    if (!season.rows[fighter.name]) season.rows[fighter.name] = emptyRow(fighter.name);
    const row = season.rows[fighter.name];
    row.spiele += 1;
    if (winnerSet.has(fighter.name)) {
      if (draw) {
        row.unentschieden += 1;
        row.punkte += 1;
      } else {
        row.siege += 1;
        row.punkte += 3;
      }
    } else {
      row.niederlagen += 1;
    }
  }
}

function finish(survivors) {
  if (finished) return;
  finished = true;
  phase = "result";
  let winners = survivors.map((fighter) => fighter.name);
  let draw = false;
  let headline = "";

  if (survivors.length === 1) {
    const winner = survivors[0];
    headline = winner.persona.win;
    say(headline);
    sfx("win");
  } else if (survivors.length === 0) {
    winners = fighters.map((fighter) => fighter.name);
    draw = true;
    headline = "Alle draußen. Die Jury gibt jedem einen Trostpunkt.";
    say(headline);
  } else {
    survivors.forEach((fighter) => { fighter.hype += 40; });
    const best = Math.max(...survivors.map((fighter) => fighter.hype));
    const top = survivors.filter((fighter) => best - fighter.hype <= 12);
    winners = top.map((fighter) => fighter.name);
    draw = top.length !== 1;
    if (!draw) {
      const winner = top[0];
      headline = `Die Zeit ist um. ${winner.persona.win}`;
      sfx("win");
    } else {
      headline = `Unentschieden zwischen ${nameList(winners)}. Je ein Punkt.`;
    }
    say(headline);
  }

  award(winners, draw);
  const line = draw
    ? `Remis: ${winners.join(", ")}`
    : `Sieg: ${winners[0]}`;
  season.log.unshift(line);
  season.log = season.log.slice(0, 8);
  saveSeason();
  renderSeason();
  renderLog();
  showResult(headline);
}

function readMove() {
  let x = 0;
  let y = 0;
  if (keys.has("a") || keys.has("arrowleft")) x -= 1;
  if (keys.has("d") || keys.has("arrowright")) x += 1;
  if (keys.has("w") || keys.has("arrowup")) y -= 1;
  if (keys.has("s") || keys.has("arrowdown")) y += 1;
  x += joy.x;
  y += joy.y;
  const len = Math.hypot(x, y);
  if (len > 1) {
    x /= len;
    y /= len;
  }
  return { x, y };
}

function updateAI(fighter, dt) {
  const playerOut = fighters.some((entry) => entry.player && !entry.alive);
  fighter.think -= dt * (playerOut ? 1.7 : 1);
  if (fighter.think > 0) return;
  const brain = fighter.persona.ai;
  fighter.think = brain.reaction * (0.65 + Math.random() * 0.7);
  const targets = living().filter((entry) => entry !== fighter);
  if (!targets.length) {
    fighter.ax = 0;
    fighter.ay = 0;
    return;
  }
  targets.sort((a, b) => {
    const bias = (entry) => (entry.player ? 46 : 0);
    const da = Math.hypot(a.x - fighter.x, a.y - fighter.y) - bias(a);
    const db = Math.hypot(b.x - fighter.x, b.y - fighter.y) - bias(b);
    return da - db;
  });
  const target = targets[0];
  const dx = target.x - fighter.x;
  const dy = target.y - fighter.y;
  const dist = Math.hypot(dx, dy) || 1;
  let wx = dx / dist;
  let wy = dy / dist;
  wx += (-dy / dist) * 0.16;
  wy += (dx / dist) * 0.16;

  if (Math.random() < brain.mistake) {
    const angle = Math.random() * Math.PI * 2;
    wx = Math.cos(angle);
    wy = Math.sin(angle);
  }

  const norm = ellipseNorm(fighter.x, fighter.y);
  const ix = CX - fighter.x;
  const iy = CY - fighter.y;
  const il = Math.hypot(ix, iy) || 1;
  wx = wx * 0.84 + (ix / il) * 0.16;
  wy = wy * 0.84 + (iy / il) * 0.16;
  if (norm > 0.7) {
    const ix = CX - fighter.x;
    const iy = CY - fighter.y;
    const il = Math.hypot(ix, iy) || 1;
    const caution = Math.min(1, (norm - 0.7) / 0.25);
    wx = wx * (1 - caution) + (ix / il) * caution * 1.5;
    wy = wy * (1 - caution) + (iy / il) * caution * 1.5;
  }

  const mag = Math.hypot(wx, wy) || 1;
  fighter.ax = wx / mag;
  fighter.ay = wy / mag;
  fighter.facing = Math.atan2(dy, dx);

  const inRange = dist < fighter.radius + target.radius + 22;
  if (inRange && fighter.punchCd <= 0 && Math.random() > brain.mistake) {
    fighter.facing = Math.atan2(dy, dx);
    startPunch(fighter);
  } else if (fighter.specialCd <= 0 && dist < 190 && Math.random() < brain.aggression * 0.55) {
    startSpecial(fighter);
  }
}

function applySlip(fighter, peel) {
  if (fighter.peelLock > 0 || !fighter.alive) return;
  const tx = -Math.sin(fighter.facing);
  const ty = Math.cos(fighter.facing);
  const sign = peel.spin > Math.PI ? 1 : -1;
  fighter.vx += tx * 240 * sign;
  fighter.vy += ty * 240 * sign;
  fighter.slideT = fighter.persona.special === "peel" ? 0.34 : 0.52;
  fighter.hitstun = Math.max(fighter.hitstun, 0.12);
  fighter.peelLock = 0.85;
  if (peel.owner && peel.owner !== fighter.name) fighter.lastHitBy = peel.owner;
  popup(fighter.x, fighter.y - 24, "RUTSCH", "#d7c4ff");
  burst(fighter.x, fighter.y, "#b388ff", 6);
  sfx("slip");
  if (fighter.name === "Traube") say("Traube rutscht. Auch auf der eigenen Schale.");
}

function updateFighters(dt) {
  const move = readMove();
  const punchEdge = edges.punch;
  const specialEdge = edges.special;
  edges.punch = false;
  edges.special = false;

  for (const fighter of fighters) {
    if (!fighter.alive) continue;
    fighter.punchCd = Math.max(0, fighter.punchCd - dt);
    fighter.specialCd = Math.max(0, fighter.specialCd - dt);
    fighter.hitstun = Math.max(0, fighter.hitstun - dt);
    fighter.slideT = Math.max(0, fighter.slideT - dt);
    fighter.peelLock = Math.max(0, fighter.peelLock - dt);
    fighter.bob += dt * 6;

    if (fighter.player && phase === "fight") {
      fighter.ax = move.x;
      fighter.ay = move.y;
      if (move.x || move.y) fighter.facing = Math.atan2(move.y, move.x);
      if (punchEdge) startPunch(fighter);
      if (specialEdge) startSpecial(fighter);
    } else if (!fighter.player && phase === "fight") {
      updateAI(fighter, dt);
    } else {
      fighter.ax = 0;
      fighter.ay = 0;
    }

    if (fighter.echo > 0) {
      fighter.echo -= dt;
      if (fighter.echo <= 0) startPunch(fighter, { force: true, powerMul: 0.82 });
    }

    if (fighter.windup > 0) {
      fighter.windup -= dt;
      if (fighter.windup <= 0) {
        startPunch(fighter, { force: true, powerMul: 1.7, radiusMul: 1.85, time: 0.16 });
        popup(fighter.x, fighter.y - 30, "HIEB");
        bump(7);
      }
    }

    if (fighter.dashT > 0) {
      fighter.dashT -= dt;
      fighter.vx = fighter.dashX * 620;
      fighter.vy = fighter.dashY * 620;
      for (const other of fighters) {
        if (other === fighter || !other.alive || fighter.dashHit.has(other)) continue;
        const dist = Math.hypot(other.x - fighter.x, other.y - fighter.y);
        if (dist < fighter.radius + other.radius + 6) {
          fighter.dashHit.add(other);
          hit(fighter, other, fighter.persona.punchPower * 1.15);
        }
      }
    } else if (fighter.hitstun > 0) {
      fighter.vx *= Math.exp(-1.4 * dt);
      fighter.vy *= Math.exp(-1.4 * dt);
    } else {
      let speed = fighter.persona.speed;
      if (fighter.slideT > 0) speed *= 0.3;
      if (fighter.windup > 0) speed *= 0.35;
      const blend = 1 - Math.exp(-8 * dt);
      fighter.vx += (fighter.ax * speed - fighter.vx) * blend;
      fighter.vy += (fighter.ay * speed - fighter.vy) * blend;
    }

    const velocity = Math.hypot(fighter.vx, fighter.vy);
    if (velocity > 740) {
      fighter.vx = (fighter.vx / velocity) * 740;
      fighter.vy = (fighter.vy / velocity) * 740;
    }
    fighter.x += fighter.vx * dt;
    fighter.y += fighter.vy * dt;

    if (fighter.swing) {
      fighter.swing.t -= dt;
      const reach = fighter.radius + 16;
      const hx = fighter.x + Math.cos(fighter.facing) * reach;
      const hy = fighter.y + Math.sin(fighter.facing) * reach;
      for (const other of fighters) {
        if (other === fighter || !other.alive || fighter.swing.hit.has(other)) continue;
        const dist = Math.hypot(other.x - hx, other.y - hy);
        if (dist < fighter.swing.radius + other.radius * 0.45) {
          fighter.swing.hit.add(other);
          hit(fighter, other, fighter.swing.power);
        }
      }
      if (fighter.swing.t <= 0) fighter.swing = null;
    }

    if (ellipseNorm(fighter.x, fighter.y) > 1) fighter.outTime += dt;
    else fighter.outTime = 0;
    if (fighter.outTime >= OUT_LIMIT) eliminate(fighter);
  }

  for (let i = 0; i < fighters.length; i += 1) {
    for (let j = i + 1; j < fighters.length; j += 1) {
      const a = fighters[i];
      const b = fighters[j];
      if (!a.alive || !b.alive) continue;
      let dx = b.x - a.x;
      let dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 0.001;
      const min = a.radius + b.radius;
      if (dist < min) {
        const push = (min - dist) / 2;
        dx /= dist;
        dy /= dist;
        a.x -= dx * push;
        a.y -= dy * push;
        b.x += dx * push;
        b.y += dy * push;
      }
    }
  }
}

function updatePeels(dt) {
  for (const peel of peels) {
    peel.life -= dt;
    peel.spin += dt * 4;
  }
  peels = peels.filter((peel) => peel.life > 0);
  if (phase !== "fight") return;
  for (const peel of peels) {
    for (const fighter of fighters) {
      if (!fighter.alive) continue;
      const dist = Math.hypot(fighter.x - peel.x, fighter.y - peel.y);
      if (dist < 16 + fighter.radius * 0.55) applySlip(fighter, peel);
    }
  }
}

function updateAxes(dt) {
  for (const axe of axes) {
    axe.life -= dt;
    axe.spin += dt * 14;
    axe.x += axe.vx * dt;
    axe.y += axe.vy * dt;
    const homeX = axe.owner.x - axe.x;
    const homeY = axe.owner.y - axe.y;
    const home = Math.hypot(homeX, homeY) || 1;
    if (axe.life < 0.85) {
      axe.vx += (homeX / home) * 900 * dt;
      axe.vy += (homeY / home) * 900 * dt;
    }
    if (ellipseNorm(axe.x, axe.y) > 1.15) {
      axe.vx *= -0.8;
      axe.vy *= -0.8;
    }
    for (const fighter of fighters) {
      if (!fighter.alive || axe.hit.has(fighter)) continue;
      const dist = Math.hypot(fighter.x - axe.x, fighter.y - axe.y);
      if (dist < fighter.radius + 12) {
        axe.hit.add(fighter);
        if (fighter === axe.owner) {
          fighter.vx += axe.vx * 0.45;
          fighter.vy += axe.vy * 0.45;
          fighter.hitstun = 0.2;
          fighter.lastHitBy = fighter.name;
          popup(fighter.x, fighter.y - 26, "EIGENTOR", "#ff8c42");
          say(`${fighter.name} trifft sich selbst. Die Axt verhandelt nicht.`);
          sfx("slip");
        } else {
          hit(axe.owner, fighter, 420);
        }
      }
    }
  }
  axes = axes.filter((axe) => axe.life > 0);
}

function updateBanter(dt) {
  banterCd -= dt;
  if (banterCd > 0) return;
  const alive = living();
  for (let i = 0; i < alive.length; i += 1) {
    for (let j = i + 1; j < alive.length; j += 1) {
      const dist = Math.hypot(alive[i].x - alive[j].x, alive[i].y - alive[j].y);
      if (dist > 78) continue;
      const names = [alive[i].name, alive[j].name].sort((a, b) => a.localeCompare(b, "de"));
      const pair = PAIR_LINES.find(([ids]) => ids[0] === names[0] && ids[1] === names[1]);
      if (!pair) continue;
      const pool = pair[1];
      say(pool[Math.floor(Math.random() * pool.length)]);
      banterCd = 4.5;
      return;
    }
  }
}

function updateHud() {
  const secs = Math.max(0, Math.ceil(timeLeft));
  timerEl.textContent = `0:${String(secs).padStart(2, "0")}`;
  const you = fighters.find((fighter) => fighter.player);
  if (!you) return;
  const ready = you.persona.specialCd <= 0 ? 1 : 1 - you.specialCd / you.persona.specialCd;
  meterFill.style.width = `${Math.round(Math.max(0, Math.min(1, ready)) * 100)}%`;
  const inside = living().map((fighter) => fighter.name);
  const gone = fighters.filter((fighter) => !fighter.alive).map((fighter) => fighter.name);
  hudStatus.textContent = you.alive
    ? `Im Pit: ${inside.join(", ") || "—"}`
    : `Du bist Publikum. Noch drin: ${inside.join(", ") || "niemand"}`;
  if (gone.length) hudStatus.textContent += ` · raus: ${gone.join(", ")}`;
}

function update(dt) {
  shake = Math.max(0, shake - dt * 28);
  cheer = Math.max(0, cheer - dt * 0.6);
  for (const particle of particles) {
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
  }
  particles = particles.filter((particle) => particle.life > 0);
  for (const item of popups) {
    item.life -= dt;
    item.y -= 18 * dt;
  }
  popups = popups.filter((item) => item.life > 0);

  if (phase === "countdown") {
    countdown -= dt;
    const label = countdown > 0.35 ? String(Math.ceil(countdown)) : "LOS";
    countEl.hidden = false;
    countEl.textContent = label;
    updateHud();
    if (countdown <= 0) {
      phase = "fight";
      countEl.hidden = true;
      const you = fighters.find((fighter) => fighter.player);
      say(you ? you.persona.intro : "Los.");
    }
    return;
  }

  if (phase !== "fight") return;
  timeLeft -= dt;
  updateFighters(dt);
  updatePeels(dt);
  updateAxes(dt);
  updateBanter(dt);
  updateHud();
  if (finished) return;
  if (living().length <= 1) finish(living());
  else if (timeLeft <= 0) finish(living());
}

function drawPit() {
  ctx.fillStyle = "#070707";
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  for (let i = 0; i < 42; i += 1) {
    const angle = (i / 42) * Math.PI * 2;
    const x = CX + Math.cos(angle) * (RX + 48);
    const y = CY + Math.sin(angle) * (RY + 36);
    ctx.fillStyle = `rgba(255,255,255,${0.04 + (i % 5) * 0.015})`;
    ctx.beginPath();
    ctx.arc(x, y, 7 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(CX, CY);
  const floor = ctx.createRadialGradient(0, -20, 30, 0, 0, RX);
  floor.addColorStop(0, "#3a241c");
  floor.addColorStop(0.7, "#24140f");
  floor.addColorStop(1, "#140c09");
  ctx.fillStyle = floor;
  ctx.beginPath();
  ctx.ellipse(0, 0, RX, RY, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 209, 102, 0.18)";
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.strokeStyle = "#e10600";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "rgba(255,255,255,0.28)";
  ctx.font = "700 13px Segoe UI, Arial";
  ctx.textAlign = "center";
  ctx.fillText("TRAUBE 4EVER", 112, 78);
  ctx.fillText("AXE ≠ AXE PULSE", 820, 96);
  ctx.fillText("NO BARS NO GLORY", 150, 470);

  const spot = ctx.createRadialGradient(CX, CY - 30, 20, CX, CY, 460);
  spot.addColorStop(0, `rgba(255,255,255,${0.05 + cheer * 0.08})`);
  spot.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);
}

function drawProp(fighter) {
  const r = fighter.radius;
  ctx.save();
  ctx.fillStyle = "#f6f1e7";
  ctx.strokeStyle = "#1a1a1a";
  ctx.lineWidth = 2;
  if (fighter.persona.prop === "mic") {
    ctx.fillRect(r * 0.2, -3, r * 0.95, 6);
    ctx.beginPath();
    ctx.arc(r * 1.15, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (fighter.persona.prop === "axe" || fighter.persona.prop === "twinaxe") {
    const count = fighter.persona.prop === "twinaxe" ? 2 : 1;
    for (let i = 0; i < count; i += 1) {
      ctx.save();
      ctx.rotate(count === 2 ? -0.6 + i * 1.2 : -0.4);
      ctx.fillStyle = "#d9d9d9";
      ctx.fillRect(r * 0.15, -2, r * 0.9, 4);
      ctx.fillStyle = "#f4f4f4";
      ctx.beginPath();
      ctx.moveTo(r * 0.85, -12);
      ctx.lineTo(r * 1.25, 0);
      ctx.lineTo(r * 0.85, 12);
      ctx.fill();
      ctx.restore();
    }
  } else if (fighter.persona.prop === "spikes") {
    ctx.fillStyle = fighter.persona.color;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(r * 0.1, i * 8);
      ctx.lineTo(r * 0.55, i * 8 - 7);
      ctx.lineTo(r * 0.55, i * 8 + 7);
      ctx.fill();
    }
  } else if (fighter.persona.prop === "grapes") {
    ctx.fillStyle = "#7a4dff";
    for (const [gx, gy] of [[r * 0.55, -6], [r * 0.8, 0], [r * 0.55, 6], [r * 0.95, -8]]) {
      ctx.beginPath();
      ctx.arc(gx, gy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawFighter(fighter, preview) {
  ctx.save();
  ctx.translate(fighter.x, fighter.y);
  if (!fighter.alive) ctx.globalAlpha = 0.35;
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(0, 10, fighter.radius * 0.85, fighter.radius * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();

  if (fighter.player) {
    ctx.strokeStyle = "rgba(255, 209, 102, 0.9)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, fighter.radius + 8, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (fighter.alive && fighter.outTime > 0) {
    ctx.strokeStyle = fighter.outTime > OUT_LIMIT * 0.6 ? "#ff5a4f" : "#ffd166";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, fighter.radius + 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - fighter.outTime / OUT_LIMIT));
    ctx.stroke();
  }

  ctx.rotate(fighter.facing);
  const squash = fighter.windup > 0 ? 0.86 : 1;
  ctx.scale(1 / squash, squash);
  ctx.fillStyle = fighter.persona.color;
  ctx.strokeStyle = "#161616";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(-4, 0, fighter.radius * 0.72, fighter.radius * 0.9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#f2d3bf";
  ctx.beginPath();
  ctx.arc(fighter.radius * 0.28, 0, fighter.radius * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawProp(fighter);
  ctx.fillStyle = "#1a1a1a";
  ctx.beginPath();
  ctx.arc(fighter.radius * 0.42, -5, 2.1, 0, Math.PI * 2);
  ctx.arc(fighter.radius * 0.42, 5, 2.1, 0, Math.PI * 2);
  ctx.fill();

  if (fighter.swing) {
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(fighter.radius * 0.2, 0, fighter.swing.radius, -0.9, 0.9);
    ctx.stroke();
  }
  if (fighter.hitstun > 0) {
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.arc(0, 0, fighter.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (preview) return;
  ctx.fillStyle = "rgba(0,0,0,0.7)";
  ctx.font = "700 16px Segoe UI, Arial";
  const width = ctx.measureText(fighter.name).width + 12;
  ctx.fillRect(fighter.x - width / 2, fighter.y + fighter.radius + 6, width, 22);
  ctx.fillStyle = fighter.player ? "#ffd166" : "#f4f4f4";
  ctx.textAlign = "center";
  ctx.fillText(fighter.name, fighter.x, fighter.y + fighter.radius + 22);
}

function drawPeels() {
  for (const peel of peels) {
    ctx.save();
    ctx.translate(peel.x, peel.y);
    ctx.rotate(peel.spin);
    ctx.fillStyle = "#c9a6ff";
    ctx.strokeStyle = "#4b2d86";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 7, 0, 0.4, Math.PI * 2 - 0.2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawAxes() {
  for (const axe of axes) {
    ctx.save();
    ctx.translate(axe.x, axe.y);
    ctx.rotate(axe.spin);
    ctx.fillStyle = "#ececec";
    ctx.strokeStyle = "#222";
    ctx.lineWidth = 2;
    ctx.fillRect(-12, -2, 20, 4);
    ctx.beginPath();
    ctx.moveTo(6, -10);
    ctx.lineTo(16, 0);
    ctx.lineTo(6, 10);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawPopups() {
  ctx.textAlign = "center";
  ctx.font = "800 14px Segoe UI, Arial";
  for (const item of popups) {
    ctx.globalAlpha = Math.max(0, item.life);
    ctx.fillStyle = item.color;
    ctx.fillText(item.text, item.x, item.y);
    ctx.globalAlpha = 1;
  }
}

function render() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const viewW = canvas.clientWidth || 960;
  const viewH = canvas.clientHeight || 540;
  const bitmapW = Math.round(viewW * dpr);
  const bitmapH = Math.round(viewH * dpr);
  if (canvas.width !== bitmapW || canvas.height !== bitmapH) {
    canvas.width = bitmapW;
    canvas.height = bitmapH;
  }
  ctx.setTransform((viewW * dpr) / WORLD_W, 0, 0, (viewH * dpr) / WORLD_H, 0, 0);
  ctx.clearRect(0, 0, WORLD_W, WORLD_H);
  ctx.save();
  if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  drawPit();
  drawPeels();

  if (phase === "select" || phase === "boot") {
    const names = roster.length ? roster : FALLBACK;
    names.forEach((name, index) => {
      const angle = performance.now() / 900 + (index / names.length) * Math.PI * 2;
      const persona = personaOf(name);
      drawFighter({
        name,
        persona,
        player: name === playerName,
        x: CX + Math.cos(angle) * 230,
        y: CY + Math.sin(angle) * 112,
        radius: persona.radius,
        facing: angle + Math.PI / 2,
        alive: true,
        outTime: 0,
        windup: 0,
        swing: null,
        hitstun: 0,
      }, true);
    });
  } else {
    for (const fighter of fighters) drawFighter(fighter, false);
    drawAxes();
  }
  drawPopups();
  ctx.restore();
}

function loop(now) {
  const dt = Math.min(0.033, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  render();
  requestAnimationFrame(loop);
}

function renderSeason() {
  const rows = rankedSeason();
  seasonBody.replaceChildren();
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = "Noch niemand im Pit.";
    tr.appendChild(td);
    seasonBody.appendChild(tr);
    return;
  }
  rows.forEach((row, index) => {
    const tr = document.createElement("tr");
    if (row.name === playerName) tr.className = "is-you";
    const careerRow = career.get(row.name);
    const cells = [
      String(index + 1),
      row.name,
      `${row.siege}/${row.unentschieden}/${row.niederlagen}`,
      String(row.punkte),
      String(careerRow ? careerRow.punkte : 0),
    ];
    cells.forEach((value, cellIndex) => {
      const td = document.createElement("td");
      td.textContent = value;
      if (cellIndex === 3) td.className = "pts";
      tr.appendChild(td);
    });
    seasonBody.appendChild(tr);
  });
}

function renderLog() {
  logEl.replaceChildren();
  if (!season.log.length) {
    const li = document.createElement("li");
    li.textContent = "Noch keine Flüge. Der Pit ist unschuldig.";
    logEl.appendChild(li);
    return;
  }
  for (const entry of season.log) {
    const li = document.createElement("li");
    li.textContent = entry;
    logEl.appendChild(li);
  }
}

function showSelect() {
  phase = "select";
  hudEl.hidden = true;
  countEl.hidden = true;
  screenEl.hidden = false;
  const you = playerName ? personaOf(playerName) : null;
  screenEl.replaceChildren();
  const copy = document.createElement("div");
  const title = document.createElement("h2");
  title.textContent = "Wen schickst du in den Pit?";
  const text = document.createElement("p");
    text.textContent = you
    ? `${you.title}. Nochmal als ${playerName}, oder jemand anders blamiert sich.`
    : "Alle aus der CSV sind gleichzeitig drin. Punchlines schubsen. Wer zu lange draußen ist, fliegt und kassiert null. Der Letzte im Kreis holt drei Punkte. Läuft die Zeit ab, zählt, wer im Kreis die meisten Treffer gesetzt hat.";
  copy.append(title, text);
  const rosterEl = document.createElement("div");
  rosterEl.className = "roster";
  for (const name of roster) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `mc${name === playerName ? " is-selected" : ""}`;
    const persona = personaOf(name);
    const careerPoints = career.get(name)?.punkte ?? 0;
    const nameEl = document.createElement("strong");
    nameEl.textContent = name;
    nameEl.style.color = persona.color;
    const titleEl = document.createElement("small");
    titleEl.textContent = `${persona.title} · Karriere ${careerPoints}`;
    const specialEl = document.createElement("small");
    specialEl.textContent = persona.specialLabel;
    button.append(nameEl, titleEl, specialEl);
    button.addEventListener("click", () => {
      ensureAudio();
      playerName = name;
      showSelect();
    });
    rosterEl.appendChild(button);
  }
  const actions = document.createElement("div");
  actions.className = "screen__actions";
  const start = document.createElement("button");
  start.type = "button";
  start.textContent = playerName ? `${playerName} in den Pit` : "Erst eine Figur wählen";
  start.disabled = !playerName;
  start.addEventListener("click", () => {
    ensureAudio();
    beginMatch();
  });
  actions.appendChild(start);
  screenEl.append(copy, rosterEl, actions);
  say(playerName ? personaOf(playerName).intro : "Mic check. Such dir ein Ego aus.");
}

function showResult(headline) {
  hudEl.hidden = false;
  screenEl.hidden = false;
  screenEl.replaceChildren();
  const copy = document.createElement("div");
  const title = document.createElement("h2");
  title.textContent = draw ? "Punkteteilung" : "Bühne gehalten";
  const text = document.createElement("p");
  text.textContent = headline;
  copy.append(title, text);
  const actions = document.createElement("div");
  actions.className = "screen__actions";
  const again = document.createElement("button");
  again.type = "button";
  again.textContent = `Nochmal als ${playerName}`;
  again.addEventListener("click", () => beginMatch());
  const swap = document.createElement("button");
  swap.type = "button";
  swap.textContent = "Andere Figur";
  swap.style.background = "#1c1c1c";
  swap.style.borderColor = "#444";
  swap.addEventListener("click", () => showSelect());
  actions.append(again, swap);
  screenEl.append(copy, actions);
}

function beginMatch() {
  if (!playerName) return;
  if (roster.filter((name) => name !== playerName).length === 0) {
    say("Allein im Pit gibt es keinen Sieg. Die CSV braucht mindestens zwei Namen.");
    return;
  }
  const rivals = roster
    .filter((name) => name !== playerName)
    .sort((a, b) => (career.get(b)?.punkte ?? 0) - (career.get(a)?.punkte ?? 0) || a.localeCompare(b, "de"))
    .slice(0, 4);
  const names = [playerName, ...rivals];
  fighters = names.map((name, index) => {
    const angle = Math.PI / 2 + (index / names.length) * Math.PI * 2;
    return makeFighter(
      name,
      CX + Math.cos(angle) * RX * 0.52,
      CY + Math.sin(angle) * RY * 0.52,
      name === playerName
    );
  });
  peels = [];
  axes = [];
  particles = [];
  popups = [];
  finished = false;
  timeLeft = MATCH_SECONDS;
  countdown = 3;
  banterCd = 2.2;
  phase = "countdown";
  screenEl.replaceChildren();
  screenEl.hidden = true;
  hudEl.hidden = false;
  countEl.hidden = false;
  countEl.textContent = "3";
  updateHud();
  say("Wer den Rand zu lange hält, gehört dem Publikum.");
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}

function renderBootError(message) {
  roster = [...FALLBACK];
  for (const name of roster) career.set(name, emptyRow(name));
  season = loadSeason(roster);
  renderSeason();
  renderLog();
  showSelect();
  say(message);
}

async function boot() {
  try {
    const response = await fetch(new URL("./fightclub_matches.csv", import.meta.url), { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const ranking = calculateRanking(parseCsv(await response.text()));
    if (!ranking.length) throw new Error("leer");
    roster = ranking.map((row) => row.name);
    career = new Map(ranking.map((row) => [row.name, row]));
    season = loadSeason(roster);
    renderSeason();
    renderLog();
    showSelect();
    const leader = ranking[0];
    say(`Karriere führt ${leader.name} mit ${leader.punkte} Punkten an. Die Pit-Saison ist ein anderes Pflaster.`);
  } catch {
    renderBootError("CSV nicht erreichbar. Es spielen die Stammgäste, die Karriere steht auf null.");
  }
}

window.addEventListener("keydown", (event) => {
  const key = event.code === "Space" ? "space" : event.key.toLowerCase();
  if (["space", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) event.preventDefault();
  if (event.repeat) return;
  keys.add(key);
  if (phase === "fight" && (key === "space" || key === "shift" || key === "f")) {
    ensureAudio();
    if (key === "space") edges.punch = true;
    else edges.special = true;
  }
  if (phase === "select" && key === "enter" && playerName) beginMatch();
});

window.addEventListener("keyup", (event) => {
  const key = event.code === "Space" ? "space" : event.key.toLowerCase();
  keys.delete(key);
});

window.addEventListener("blur", () => keys.clear());

function pressAttack(kind, event) {
  event.preventDefault();
  ensureAudio();
  if (phase === "fight") edges[kind] = true;
}

punchBtn.addEventListener("pointerdown", (event) => pressAttack("punch", event));
specialBtn.addEventListener("pointerdown", (event) => pressAttack("special", event));

function setJoy(event) {
  const rect = stick.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let x = event.clientX - cx;
  let y = event.clientY - cy;
  const max = rect.width * 0.34;
  const mag = Math.hypot(x, y) || 1;
  const clamped = Math.min(mag, max);
  joy.x = (x / mag) * (clamped / max);
  joy.y = (y / mag) * (clamped / max);
  knob.style.transform = `translate(${(x / mag) * clamped}px, ${(y / mag) * clamped}px)`;
}

stick.addEventListener("pointerdown", (event) => {
  stick.setPointerCapture(event.pointerId);
  joy.active = true;
  setJoy(event);
});
stick.addEventListener("pointermove", (event) => {
  if (joy.active) setJoy(event);
});
function releaseJoy() {
  joy.active = false;
  joy.x = 0;
  joy.y = 0;
  knob.style.transform = "translate(0px, 0px)";
}
stick.addEventListener("pointerup", releaseJoy);
stick.addEventListener("pointercancel", releaseJoy);

soundBtn.addEventListener("click", () => {
  soundOn = !soundOn;
  soundBtn.textContent = soundOn ? "Ton: an" : "Ton: aus";
  if (soundOn) ensureAudio();
  else if (audioCtx) audioCtx.suspend();
});

resetBtn.addEventListener("click", () => {
  if (resetBtn.dataset.armed !== "1") {
    resetBtn.dataset.armed = "1";
    resetBtn.textContent = "Wirklich löschen?";
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      resetBtn.dataset.armed = "0";
      resetBtn.textContent = "Saison zurücksetzen";
    }, 4000);
    return;
  }
  window.clearTimeout(resetTimer);
  resetBtn.dataset.armed = "0";
  resetBtn.textContent = "Saison zurücksetzen";
  localStorage.removeItem(SEASON_KEY);
  season = loadSeason(roster.length ? roster : FALLBACK);
  renderSeason();
  renderLog();
  say("Saison gelöscht. Die Karriere aus der CSV bleibt, wo sie ist.");
});

boot();
requestAnimationFrame(loop);
