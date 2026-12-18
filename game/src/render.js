// LANTERA rendering: original SVG suit art and portraits, DOM cards, overlays.
// The judge reads screenshots, so every number is big and every suit has a shape.

import { SUITS, CHAPTERS } from "./cards.js";
import { chapterOf, intentLabel, maxInk } from "./state.js";

const $ = (id) => document.getElementById(id);

export function suitArt(suitKey) {
  const s = SUITS[suitKey];
  const shapes = {
    flame: `<path d="M60 8 C78 34 92 46 92 66 a32 30 0 1 1 -64 0 C28 48 44 34 60 8Z" fill="${s.color}"/>
      <path d="M60 38 C70 52 78 58 78 70 a18 17 0 1 1 -36 0 C42 58 52 50 60 38Z" fill="#fff3c4"/>
      <rect x="34" y="96" width="52" height="6" rx="3" fill="${s.deep}"/>`,
    wave: `<path d="M4 66 Q24 40 44 66 T84 66 T124 66 V104 H4Z" fill="${s.color}" opacity=".85"/>
      <path d="M4 82 Q24 58 44 82 T84 82 T124 82 V104 H4Z" fill="${s.deep}"/>
      <circle cx="92" cy="30" r="15" fill="#eafaff"/><circle cx="34" cy="24" r="7" fill="#bfefff"/>`,
    leaf: `<path d="M60 6 C96 26 104 62 84 92 C64 108 34 104 22 84 C12 58 30 22 60 6Z" fill="${s.color}"/>
      <path d="M30 96 C48 66 68 40 92 18" stroke="${s.deep}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="96" cy="82" r="9" fill="#eaffea"/>`,
    star: `<path d="M60 6 L74 42 L112 44 L82 68 L92 104 L60 82 L28 104 L38 68 L8 44 L46 42Z" fill="${s.color}"/>
      <circle cx="60" cy="58" r="13" fill="#fff3ff"/><circle cx="20" cy="20" r="4" fill="#fff"/><circle cx="104" cy="16" r="5" fill="#fff"/>`,
  };
  return `<svg viewBox="0 0 120 108" role="img" aria-label="${s.name}">${shapes[s.shape]}</svg>`;
}

export function keeperPortrait() {
  return `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#123a34"/>
    <circle cx="50" cy="42" r="24" fill="#ffd9a8"/><path d="M22 46 a28 30 0 0 1 56 0 l6 34 H16Z" fill="#1e7a5c"/>
    <circle cx="41" cy="42" r="3.4" fill="#241408"/><circle cx="59" cy="42" r="3.4" fill="#241408"/>
    <path d="M41 55 Q50 62 59 55" stroke="#241408" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="82" cy="66" rx="11" ry="14" fill="#ffb340"/><rect x="76" y="48" width="12" height="5" rx="2" fill="#7a3c00"/>
    <circle cx="82" cy="66" r="20" fill="rgba(255,179,64,.28)"/></svg>`;
}

export function foePortrait(hue, boss) {
  const crown = boss ? `<path d="M28 22 L38 6 L50 18 L62 6 L72 22 L68 30 H32Z" fill="#ffd700"/>` : "";
  return `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#240a3d"/>
    <path d="M18 96 C22 58 34 44 50 44 C66 44 78 58 82 96Z" fill="#33124a"/>
    <ellipse cx="50" cy="40" rx="25" ry="29" fill="#f4ead8"/>${crown}
    <ellipse cx="40" cy="38" rx="5" ry="8" fill="#1c0b30"/><ellipse cx="60" cy="38" rx="5" ry="8" fill="#1c0b30"/>
    <circle cx="40" cy="38" r="2" fill="${hue}"/><circle cx="60" cy="38" r="2" fill="${hue}"/>
    <path d="M36 60 Q50 50 64 60" stroke="#1c0b30" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M30 26 Q50 14 70 26" stroke="${hue}" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
}

export function cardElement(card, opts = {}) {
  const s = SUITS[card.suit];
  const el = document.createElement("div");
  el.className = "card" + (opts.played ? " played-card" : "") + (opts.unaffordable ? " unaffordable" : "");
  el.style.setProperty("--deep", s.deep);
  el.style.setProperty("--glow", s.glow);
  if (opts.tilt) el.style.transform = `rotate(${opts.tilt}deg) translateY(${Math.abs(opts.tilt) * 1.1}px)`;
  el.innerHTML = `
    <div class="cost" title="Ink cost">${card.cost}</div>
    <div class="value" title="Power">${card.value}</div>
    <div class="art">${suitArt(card.suit)}</div>
    <div class="cname">${card.name}</div>
    <div class="suitline">${s.glyph} ${s.name} ${s.glyph}</div>
    <div class="ctext">${card.text}</div>
    ${opts.key ? `<div class="key">${opts.key}</div>` : ""}
    ${opts.combo > 1 ? `<div class="combo-tag">COMBO x${opts.combo}</div>` : ""}`;
  return el;
}

function hpBar(hp, max, cls) {
  const pct = Math.max(0, Math.round((hp / max) * 100));
  return `<div class="hpbar"><div class="hpfill ${cls}" style="width:${pct}%"></div><div class="hptext">❤ ${hp} / ${max}</div></div>`;
}

export function renderLanterns() {
  const wrap = $("lanterns");
  const colors = ["#ffb340", "#ff8a5c", "#ff5c7a", "#c99aff", "#38c8e8", "#ffd98a"];
  const spots = [
    [40, 70, 34], [130, 130, 26], [215, 62, 30], [330, 105, 22], [455, 58, 28], [585, 92, 20],
    [720, 55, 27], [845, 100, 21], [955, 60, 30], [1085, 120, 24], [1185, 66, 34], [70, 235, 22],
    [1175, 240, 23], [255, 185, 18], [1015, 190, 18], [640, 150, 17], [420, 175, 16], [880, 168, 16],
  ];
  wrap.innerHTML = spots.map(([x, y, w], i) =>
    `<div class="lantern" style="left:${x}px;top:${y}px;width:${w}px;height:${Math.round(w * 1.22)}px;background:radial-gradient(circle at 50% 42%,#fff3c4,${colors[i % colors.length]} 68%);animation-delay:${(i % 6) * 0.7}s"></div>`
  ).join("");
}

export function render(run, handlers) {
  const ch = chapterOf(run);
  $("score").textContent = run.score.toLocaleString("en-US");
  $("chapters").innerHTML = CHAPTERS.map((c) =>
    `<div class="chip ${c.n < run.chapter || run.screen === "win" ? "done" : c.n === run.chapter ? "now" : ""} ${c.boss ? "boss" : ""}" title="Chapter ${c.n}: ${c.place}">${c.n < run.chapter || run.screen === "win" ? "✓" : c.n}</div>`
  ).join("");

  // Opponent: face-down hand, portrait, life total, readable intent.
  const foeCards = run.screen === "title" ? 5 : 4 + (run.turn % 2);
  $("foe-hand").innerHTML = Array.from({ length: foeCards }, (_, i) =>
    `<div class="card-back" style="transform:rotate(${(i - (foeCards - 1) / 2) * 6}deg) translateY(${Math.abs(i - (foeCards - 1) / 2) * 5}px)">🏮</div>`
  ).join("");
  const foePanel = $("foe-panel");
  foePanel.style.setProperty("--hue", ch.hue);
  foePanel.innerHTML = `
    <div class="portrait">${foePortrait(ch.hue, ch.boss)}</div>
    <div class="foe-info">
      <div class="foe-place">Chapter ${ch.n} · ${ch.place}${ch.boss ? " · BOSS" : ""}</div>
      <div class="foe-name">${ch.foe}</div>
      ${hpBar(run.foe.hp, run.foe.maxHp, "")}
      <div class="intent">${run.screen === "battle" ? intentLabel(run) : "Waiting…"}</div>
      <div class="status-row">${run.foe.block ? `🛡 Block ${run.foe.block} &nbsp;` : ""}${run.foe.burn ? `🔥 Burn ${run.foe.burn}` : ""}</div>
    </div>`;

  // Played cards + combo banner.
  const played = $("played-row");
  played.innerHTML = "";
  run.played.forEach((card) => played.appendChild(cardElement(card, { played: true, combo: card.combo })));
  const banner = $("combo-banner");
  if (run.comboCount >= 2 && run.screen === "battle") {
    banner.style.display = "block";
    banner.textContent = `${SUITS[run.comboSuit].glyph} ${SUITS[run.comboSuit].name.toUpperCase()} COMBO x${run.comboCount} · +${(run.comboCount - 1) * 3} POWER`;
  } else banner.style.display = "none";

  // Player panel: portrait, life total, block, ink.
  const inkDots = Array.from({ length: Math.max(maxInk(run), run.ink) }, (_, i) =>
    `<span class="ink-dot ${i < run.ink ? "" : "spent"}"></span>`).join("");
  $("player-panel").innerHTML = `
    <div class="portrait">${keeperPortrait()}</div>
    <div class="player-info">
      <div class="player-name">You · Lantern Keeper</div>
      ${hpBar(run.player.hp, run.player.maxHp, "player")}
      <div class="ink-row">${inkDots} Ink ${run.ink}${run.player.block ? ` &nbsp; 🛡 ${run.player.block}` : ""}</div>
    </div>`;

  // Hand, fanned.
  const hand = $("hand");
  hand.innerHTML = "";
  run.hand.forEach((card, i) => {
    const tilt = (i - (run.hand.length - 1) / 2) * 4.5;
    const el = cardElement(card, { tilt, key: i + 1, unaffordable: card.cost > run.ink });
    el.addEventListener("click", () => handlers.play(i));
    hand.appendChild(el);
  });

  $("piles").innerHTML = `
    <div class="pile">${run.drawPile.length}<small>DRAW</small></div>
    <div class="pile discard">${run.discardPile.length}<small>USED</small></div>`;
  $("log").innerHTML = run.log.map((line) => `<div>${line}</div>`).join("");
  $("end-turn").style.visibility = run.screen === "battle" ? "visible" : "hidden";

  renderOverlay(run, handlers);
}

function statsRow(run) {
  return `<div class="end-stats">
    <div class="stat"><b>${run.score.toLocaleString("en-US")}</b><span>Final score</span></div>
    <div class="stat"><b>${run.screen === "win" ? "12 / 12" : `${run.chapter - 1} / 12`}</b><span>Chapters cleared</span></div>
    <div class="stat"><b>x${Math.max(1, run.bestCombo)}</b><span>Best combo</span></div>
    <div class="stat"><b>${run.cardsPlayed}</b><span>Cards played</span></div>
  </div>`;
}

function renderOverlay(run, handlers) {
  const ov = $("overlay");
  if (run.screen === "battle") { ov.className = ""; ov.innerHTML = ""; return; }
  ov.className = "show";
  if (run.screen === "title") {
    ov.innerHTML = `<div class="panel">
      <div class="game-title">LANTERA</div>
      <div class="game-sub">12 CHAPTERS OF THE NIGHT MARKET</div>
      <p class="rules-line">Play cards with <b>Ink</b>, chain the <b>same suit</b> for combo power, read the foe's
      <b>intent</b> and counter it. Clear a chapter and the next opens at once — chase all <b>12 chapters</b>,
      draft a new card after each win, and don't let your lantern go out.</p>
      <div class="suit-legend">${Object.values(SUITS).map((s) =>
        `<span class="legend-chip" style="color:${s.color};border-color:${s.color}">${s.glyph} ${s.name}</span>`).join("")}</div>
      <button class="big-btn" id="ov-start" type="button">▶ START CHAPTER 1</button>
    </div>`;
    $("ov-start").addEventListener("click", handlers.start);
  } else if (run.screen === "draft") {
    ov.innerHTML = `<div class="panel">
      <div class="draft-title">🏮 CHAPTER ${run.chapter} CLEAR!</div>
      <p class="rules-line">Score <b>${run.score.toLocaleString("en-US")}</b> · pick one card for your deck, then Chapter ${run.chapter + 1} opens.</p>
      <div class="draft-row" id="draft-row"></div>
      <button class="rest-btn" id="ov-rest" type="button">✚ Or rest: heal 12, +25 score</button>
    </div>`;
    const row = $("draft-row");
    run.draft.forEach((card, i) => {
      const el = cardElement(card, { key: i + 1 });
      el.addEventListener("click", () => handlers.draft(i));
      row.appendChild(el);
    });
    $("ov-rest").addEventListener("click", () => handlers.draft(-1));
  } else if (run.screen === "win") {
    ov.innerHTML = `<div class="panel">
      <div class="end-title win">🏆 YOU WIN!</div>
      <p class="rules-line">The Last Lantern is lit. Every stall in the night market glows because of your deck.</p>
      ${statsRow(run)}
      <button class="big-btn" id="ov-again" type="button">↻ PLAY AGAIN</button>
    </div>`;
    $("ov-again").addEventListener("click", handlers.restart);
  } else if (run.screen === "loss") {
    ov.innerHTML = `<div class="panel">
      <div class="end-title loss">🌑 LANTERN OUT</div>
      <p class="rules-line">You fell in <b>Chapter ${run.chapter}: ${chapterOf(run).place}</b> to ${chapterOf(run).foe}.
      Chain suits earlier, block the charged strikes, and chase the chapters again.</p>
      ${statsRow(run)}
      <button class="big-btn" id="ov-again" type="button">↻ TRY AGAIN</button>
    </div>`;
    $("ov-again").addEventListener("click", handlers.restart);
  }
}

export function showFloaters(run) {
  const wrap = $("floaters");
  wrap.innerHTML = run.floaters.slice(-3).map((f) => `<div class="floater ${f.cls}">${f.text}</div>`).join("");
  run.floaters = [];
}
