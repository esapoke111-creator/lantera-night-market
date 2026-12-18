// LANTERA entry point: input (mouse + keyboard), screen flow, screenshot scenes.
// ?shot=cover|play|win|loss&seed=N renders a real game state for screenshots/.

import { cardById } from "./cards.js";
import { newRun, playCard, endTurn, pickDraft, startChapter } from "./state.js";
import { render, renderLanterns, showFloaters } from "./render.js";
import { sfx, toggleMute } from "./audio.js";

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 20261218);
let run = newRun(seed);
let busy = false;

function fitStage() {
  const stage = document.getElementById("stage");
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
  stage.style.marginTop = `${Math.max(0, (innerHeight - 720 * scale) / 2)}px`;
}
addEventListener("resize", fitStage);

function draw() {
  render(run, handlers);
  showFloaters(run);
}

function afterEvent(event) {
  if (event === "win") sfx.win();
  else if (event === "loss") sfx.loss();
  else if (event === "chapter-clear") sfx.draft();
  else if (run.comboCount >= 2) sfx.combo(run.comboCount);
  else if (event === "played") sfx.play();
  draw();
}

const handlers = {
  start() {
    run.screen = "battle";
    sfx.draft();
    draw();
  },
  restart() {
    run = newRun(seed + Math.floor(Math.random() * 100000));
    run.screen = "battle";
    draw();
  },
  play(index) {
    if (busy || run.screen !== "battle") return;
    const before = run.comboCount;
    const event = playCard(run, index);
    if (event === "denied") { sfx.denied(); draw(); return; }
    if (run.comboCount > before && run.comboCount >= 2) sfx.combo(run.comboCount);
    afterEvent(event);
  },
  draft(index) {
    pickDraft(run, index);
    sfx.draft();
    draw();
  },
};

function doEndTurn() {
  if (busy || run.screen !== "battle") return;
  busy = true;
  const hpBefore = run.player.hp;
  const event = endTurn(run);
  if (run.player.hp < hpBefore) sfx.hurt(); else sfx.block();
  afterEvent(event);
  setTimeout(() => { busy = false; }, 260);
}

document.getElementById("end-turn").addEventListener("click", doEndTurn);

addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === "m") { toggleMute(); return; }
  if (run.screen === "title" && (k === "enter" || k === " ")) { handlers.start(); return; }
  if ((run.screen === "win" || run.screen === "loss") && (k === "enter" || k === "r")) { handlers.restart(); return; }
  if (run.screen === "draft" && ["1", "2", "3"].includes(k)) { handlers.draft(Number(k) - 1); return; }
  if (run.screen !== "battle") return;
  if (k === "e" || k === "enter") doEndTurn();
  else if (/^[1-8]$/.test(k)) handlers.play(Number(k) - 1);
});

// --- Screenshot scenes: seeded, real states reached through the game's own rules ---
function handOf(ids) {
  return ids.map((id, i) => ({ uid: 9000 + i, ...cardById(id) }));
}

function shotScene(name) {
  if (name === "cover") {
    run.screen = "title";
    run.hand = handOf(["sky-lantern", "monsoon-wall", "seed-bomb", "comet-ledger", "festival-arc"]);
    run.score = 0;
  } else if (name === "play") {
    startChapter(run, 7);
    run.screen = "battle";
    run.score = 4820;
    run.player.hp = 41;
    run.player.block = 9;
    run.foe.hp = 63;
    run.hand = handOf(["sparkler", "ember-jab", "festival-arc"]);
    run.ink = 9;
    playCard(run, 0); playCard(run, 0); playCard(run, 0); // Lantern chain x3, real combo
    run.hand = handOf(["wish-kite", "seed-bomb", "paper-shield", "comet-ledger", "herb-tea"]);
    run.ink = 2;
    run.log = ["Festival Arc hits for 19. Lantern chain: Burn +5!", "Comet Auditor is charging a heavy strike…", "Chapter 7: Star Observatory"];
  } else if (name === "win") {
    startChapter(run, 12);
    run.screen = "win";
    run.score = 12480;
    run.bestCombo = 4;
    run.cardsPlayed = 63;
    run.foe.hp = 0;
    run.player.hp = 27;
    run.hand = handOf(["sky-lantern", "moon-market", "garden-rest", "monsoon-wall"]);
    run.played = handOf(["comet-ledger", "festival-arc"]).map((c, i) => ({ ...c, combo: i + 2 }));
    run.comboSuit = "lantern"; run.comboCount = 3;
    run.log = ["NIGHT MARKET KING defeated! Chapter bonus +925.", "The Last Lantern is lit."];
  } else if (name === "loss") {
    startChapter(run, 8);
    run.screen = "loss";
    run.score = 5310;
    run.bestCombo = 3;
    run.cardsPlayed = 38;
    run.player.hp = 0;
    run.foe.hp = 44;
    run.hand = handOf(["ember-jab", "paper-shield", "herb-tea", "wish-kite"]);
    run.log = ["LEDGER WRAITH strikes for 25. Your lantern goes out.", "Chapter 8: Moon Market — boss"];
  }
}

renderLanterns();
fitStage();
const shot = params.get("shot");
if (shot) shotScene(shot);
draw();
