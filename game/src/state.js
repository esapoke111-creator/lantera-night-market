// LANTERA battle state: turns, ink, combos, chapter auto-advance, win/loss.
// Pure logic, no DOM: render.js draws whatever this module decides.

import { CARD_POOL, CHAPTERS, STARTER_DECK, cardById } from "./cards.js";

let uid = 1;

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffle(list, rng) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function instance(id) {
  return { uid: uid++, ...cardById(id) };
}

export function newRun(seed) {
  const rng = makeRng(seed);
  const run = {
    rng,
    screen: "title", // title | battle | draft | win | loss
    chapter: 1,
    score: 0,
    player: { hp: 60, maxHp: 60, block: 0 },
    deck: STARTER_DECK.map(instance),
    log: [],
    floaters: [],
    comboSuit: null,
    comboCount: 0,
    bestCombo: 0,
    cardsPlayed: 0,
    damageDealt: 0,
  };
  startChapter(run, 1);
  return run;
}

export function chapterOf(run) {
  return CHAPTERS[run.chapter - 1];
}

export function startChapter(run, n) {
  run.chapter = n;
  const ch = chapterOf(run);
  run.foe = { hp: ch.hp, maxHp: ch.hp, block: 0, burn: 0, intentIdx: 0, charged: false };
  run.drawPile = shuffle(run.deck, run.rng);
  run.hand = [];
  run.discardPile = [];
  run.played = [];
  run.ink = maxInk(run);
  run.turn = 1;
  run.comboSuit = null;
  run.comboCount = 0;
  run.player.block = 0;
  drawCards(run, 5);
  say(run, `Chapter ${n}: ${ch.place} — ${ch.foe} blocks the way.`);
}

export function maxInk(run) {
  return run.chapter >= 9 ? 4 : 3;
}

export function intentOf(run) {
  const ch = chapterOf(run);
  const [kind, value] = ch.intents[run.foe.intentIdx % ch.intents.length];
  return { kind, value };
}

export function intentLabel(run) {
  const it = intentOf(run);
  if (it.kind === "strike") return `⚔ Strike ${it.value + (run.foe.charged ? 6 : 0)}`;
  if (it.kind === "block") return `🛡 Block ${it.value}`;
  if (it.kind === "charge") return "✦ Charging… next strike +6";
  if (it.kind === "heal") return `✚ Heal ${it.value}`;
  return `☾ Hex: lose ${it.value} HP, ignore Block`;
}

export function drawCards(run, count) {
  for (let i = 0; i < count; i++) {
    if (run.hand.length >= 8) return;
    if (!run.drawPile.length) {
      run.drawPile = shuffle(run.discardPile, run.rng);
      run.discardPile = [];
    }
    if (!run.drawPile.length) return;
    run.hand.push(run.drawPile.pop());
  }
}

function say(run, text) {
  run.log.unshift(text);
  run.log = run.log.slice(0, 5);
}

function float(run, text, cls) {
  run.floaters.push({ id: uid++, text, cls });
}

function hurtFoe(run, amount, label) {
  const blocked = Math.min(run.foe.block, amount);
  run.foe.block -= blocked;
  const dealt = amount - blocked;
  run.foe.hp = Math.max(0, run.foe.hp - dealt);
  run.damageDealt += dealt;
  run.score += dealt * 2;
  float(run, blocked ? `-${dealt} (${blocked} blocked)` : `-${dealt}`, "dmg");
  say(run, `${label} hits for ${dealt}${blocked ? ` (${blocked} blocked)` : ""}.`);
  return dealt;
}

function healPlayer(run, amount, label) {
  const before = run.player.hp;
  run.player.hp = Math.min(run.player.maxHp, run.player.hp + amount);
  float(run, `+${run.player.hp - before} HP`, "heal");
  say(run, `${label} heals ${run.player.hp - before}.`);
}

// Returns an event string the renderer animates: played | chapter-clear | win | loss | denied
export function playCard(run, handIndex) {
  if (run.screen !== "battle") return "denied";
  const card = run.hand[handIndex];
  if (!card || card.cost > run.ink) {
    say(run, card ? `Not enough Ink for ${card.name} (needs ${card.cost}).` : "No card there.");
    return "denied";
  }
  run.hand.splice(handIndex, 1);
  run.ink -= card.cost;
  run.cardsPlayed++;

  // Combo: same suit back-to-back stacks; switching suit restarts the chain.
  if (run.comboSuit === card.suit) run.comboCount++;
  else { run.comboSuit = card.suit; run.comboCount = 1; }
  run.bestCombo = Math.max(run.bestCombo, run.comboCount);
  const comboBonus = run.comboCount >= 2 ? (run.comboCount - 1) * 3 : 0;
  if (comboBonus) {
    run.score += comboBonus * 5;
    float(run, `COMBO x${run.comboCount} +${comboBonus}`, "combo");
  }

  run.played.push({ ...card, combo: run.comboCount });
  if (run.played.length > 4) run.discardPile.push(run.played.shift());

  if (card.kind === "attack" || card.kind === "mix") {
    hurtFoe(run, card.value + comboBonus, card.name);
  }
  if (card.id === "ember-jab") run.foe.burn += 2;
  if (card.id === "festival-arc") run.foe.burn += 3;
  if (card.id === "sky-lantern") { run.foe.burn += 4; run.score += 40; }
  if (card.id === "comet-ledger") run.score += 30;
  if (card.id === "wish-kite") run.score += 15;
  if (card.kind === "block" || card.id === "tide-step" || card.id === "garden-rest") {
    const gain = card.id === "tide-step" ? 6 : card.id === "garden-rest" ? 5 : card.value;
    run.player.block += gain;
    float(run, `+${gain} Block`, "block");
    say(run, `${card.name}: +${gain} Block.`);
  }
  if (card.kind === "heal") healPlayer(run, card.value, card.name);
  if (card.id === "bamboo-strike") healPlayer(run, 2, card.name);
  if (card.id === "thorn-fan") healPlayer(run, 4, card.name);
  if (card.id === "seed-bomb") healPlayer(run, 5, card.name);
  if (card.kind === "draw") drawCards(run, card.value);
  if (card.id === "monsoon-wall" || card.id === "river-cut" || card.id === "ink-drop" || card.id === "moon-market") drawCards(run, 1);
  if (card.kind === "ink" || card.id === "moon-market") {
    run.ink += 1;
    float(run, "+1 Ink", "ink");
  }
  // Suit flavour: a 3-chain pays its suit's gift.
  if (run.comboCount === 3) {
    if (card.suit === "lantern") { run.foe.burn += 5; say(run, "Lantern chain: Burn +5!"); }
    if (card.suit === "wave") { run.player.block += 8; say(run, "Wave chain: +8 Block!"); }
    if (card.suit === "leaf") healPlayer(run, 6, "Leaf chain");
    if (card.suit === "star") { run.ink += 1; run.score += 50; say(run, "Star chain: +1 Ink, +50 score!"); }
  }

  if (run.foe.hp <= 0) return clearChapter(run);
  return "played";
}

function clearChapter(run) {
  const ch = chapterOf(run);
  const bonus = 100 + run.chapter * 25 + run.player.hp;
  run.score += bonus;
  say(run, `${ch.foe} defeated! Chapter bonus +${bonus}.`);
  if (run.chapter >= 12) {
    run.screen = "win";
    return "win";
  }
  run.draft = shuffle(CARD_POOL, run.rng).slice(0, 3).map((c) => instance(c.id));
  run.screen = "draft";
  return "chapter-clear";
}

export function pickDraft(run, index) {
  if (run.screen !== "draft") return;
  if (index >= 0 && run.draft[index]) {
    run.deck.push(run.draft[index]);
    say(run, `Added ${run.draft[index].name} to your deck.`);
  } else {
    healPlayer(run, 12, "Rest at the stall");
    run.score += 25;
  }
  run.player.hp = Math.min(run.player.maxHp, run.player.hp + 2);
  run.screen = "battle";
  startChapter(run, run.chapter + 1); // auto-advance: chase the next chapter
}

// Enemy acts on its readable intent, then a fresh player turn begins.
export function endTurn(run) {
  if (run.screen !== "battle") return "denied";
  run.discardPile.push(...run.hand, ...run.played);
  run.hand = [];
  run.played = [];
  run.comboSuit = null;
  run.comboCount = 0;

  if (run.foe.burn > 0) {
    hurtFoe(run, run.foe.burn, "Burn");
    run.foe.burn = Math.max(0, run.foe.burn - 1);
    if (run.foe.hp <= 0) return clearChapter(run);
  }

  const it = intentOf(run);
  run.foe.intentIdx++;
  if (it.kind === "strike") {
    const raw = it.value + (run.foe.charged ? 6 : 0);
    run.foe.charged = false;
    const blocked = Math.min(run.player.block, raw);
    run.player.block -= blocked;
    const dealt = raw - blocked;
    run.player.hp = Math.max(0, run.player.hp - dealt);
    float(run, `-${dealt} HP`, "hurt");
    say(run, `${chapterOf(run).foe} strikes for ${dealt}${blocked ? ` (${blocked} blocked)` : ""}.`);
  } else if (it.kind === "block") {
    run.foe.block += it.value;
    say(run, `${chapterOf(run).foe} gains ${it.value} Block.`);
  } else if (it.kind === "charge") {
    run.foe.charged = true;
    say(run, `${chapterOf(run).foe} is charging a heavy strike…`);
  } else if (it.kind === "heal") {
    run.foe.hp = Math.min(run.foe.maxHp, run.foe.hp + it.value);
    say(run, `${chapterOf(run).foe} heals ${it.value}.`);
  } else if (it.kind === "hex") {
    run.player.hp = Math.max(0, run.player.hp - it.value);
    float(run, `-${it.value} HP hex`, "hurt");
    say(run, `Hex! You lose ${it.value} HP through Block.`);
  }

  if (run.player.hp <= 0) {
    run.screen = "loss";
    return "loss";
  }
  run.turn++;
  run.ink = maxInk(run);
  run.player.block = Math.floor(run.player.block / 2);
  drawCards(run, 5);
  return "enemy-acted";
}
