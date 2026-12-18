// LANTERA card data: four original suits, the card pool, and the 12 chapters.
// Every suit is told apart by colour AND shape, never by text alone.

export const SUITS = {
  lantern: { name: "Lantern", glyph: "◆", shape: "flame", color: "#ffb340", deep: "#b85c00", glow: "rgba(255,179,64,.55)" },
  wave:    { name: "Wave",    glyph: "≈", shape: "wave",  color: "#38c8e8", deep: "#0b6e8c", glow: "rgba(56,200,232,.55)" },
  leaf:    { name: "Leaf",    glyph: "❧", shape: "leaf",  color: "#6fe08a", deep: "#1e7a3c", glow: "rgba(111,224,138,.55)" },
  star:    { name: "Star",    glyph: "★", shape: "star",  color: "#c99aff", deep: "#6a2fb8", glow: "rgba(201,154,255,.55)" },
};

// kind: attack | block | heal | draw | ink | mix. value is the big readable number.
export const CARD_POOL = [
  { id: "ember-jab",    name: "Ember Jab",     suit: "lantern", cost: 1, kind: "attack", value: 7,  text: "Deal 7. Burn +2 next turn." },
  { id: "festival-arc", name: "Festival Arc",  suit: "lantern", cost: 2, kind: "attack", value: 13, text: "Deal 13. Burn +3 next turn." },
  { id: "sky-lantern",  name: "Sky Lantern",   suit: "lantern", cost: 3, kind: "attack", value: 21, text: "Deal 21. Burn +4. Score +40." },
  { id: "paper-shield", name: "Paper Shield",  suit: "wave",    cost: 1, kind: "block",  value: 9,  text: "Gain 9 Block." },
  { id: "tide-step",    name: "Tide Step",     suit: "wave",    cost: 1, kind: "mix",    value: 5,  text: "Deal 5. Gain 6 Block." },
  { id: "monsoon-wall", name: "Monsoon Wall",  suit: "wave",    cost: 2, kind: "block",  value: 17, text: "Gain 17 Block. Draw 1." },
  { id: "river-cut",    name: "River Cut",     suit: "wave",    cost: 2, kind: "attack", value: 11, text: "Deal 11. Draw 1." },
  { id: "herb-tea",     name: "Herb Tea",      suit: "leaf",    cost: 1, kind: "heal",   value: 8,  text: "Heal 8." },
  { id: "bamboo-strike",name: "Bamboo Strike", suit: "leaf",    cost: 1, kind: "attack", value: 8,  text: "Deal 8. Heal 2." },
  { id: "garden-rest",  name: "Garden Rest",   suit: "leaf",    cost: 2, kind: "heal",   value: 15, text: "Heal 15. Gain 5 Block." },
  { id: "thorn-fan",    name: "Thorn Fan",     suit: "leaf",    cost: 2, kind: "attack", value: 12, text: "Deal 12. Heal 4." },
  { id: "ink-drop",     name: "Ink Drop",      suit: "star",    cost: 0, kind: "ink",    value: 1,  text: "Gain 1 Ink. Draw 1." },
  { id: "comet-ledger", name: "Comet Ledger",  suit: "star",    cost: 2, kind: "attack", value: 14, text: "Deal 14. Score +30." },
  { id: "wish-kite",    name: "Wish Kite",     suit: "star",    cost: 1, kind: "draw",   value: 2,  text: "Draw 2. Score +15." },
  { id: "moon-market",  name: "Moon Market",   suit: "star",    cost: 3, kind: "mix",    value: 16, text: "Deal 16. Gain 1 Ink. Draw 1." },
  { id: "sparkler",     name: "Sparkler",      suit: "lantern", cost: 0, kind: "attack", value: 4,  text: "Deal 4." },
  { id: "dew-veil",     name: "Dew Veil",      suit: "wave",    cost: 0, kind: "block",  value: 5,  text: "Gain 5 Block." },
  { id: "seed-bomb",    name: "Seed Bomb",     suit: "leaf",    cost: 3, kind: "attack", value: 20, text: "Deal 20. Heal 5." },
];

export const STARTER_DECK = [
  "ember-jab", "ember-jab", "sparkler", "festival-arc",
  "paper-shield", "paper-shield", "tide-step", "dew-veil",
  "bamboo-strike", "bamboo-strike", "herb-tea",
  "ink-drop", "wish-kite", "comet-ledger",
  "river-cut", "thorn-fan", "monsoon-wall", "garden-rest",
];

// 12 chapters, auto-advance on a win: chase the next chapter, never a timer.
// intent cycle is readable on the table so the player can counter it.
export const CHAPTERS = [
  { n: 1,  place: "Lantern Gate",    foe: "Gate Sparrow",     hp: 34,  hue: "#ffb340", boss: false, intents: [["strike", 6], ["strike", 7], ["block", 8]] },
  { n: 2,  place: "Noodle Row",      foe: "Broth Bandit",     hp: 44,  hue: "#ff8a5c", boss: false, intents: [["strike", 8], ["charge", 0], ["strike", 13]] },
  { n: 3,  place: "Paper Bridge",    foe: "Kite Thief",       hp: 54,  hue: "#38c8e8", boss: false, intents: [["strike", 9], ["block", 10], ["strike", 11]] },
  { n: 4,  place: "Festival Square", foe: "DRUM OGRE",        hp: 92,  hue: "#ff5c7a", boss: true,  intents: [["strike", 13], ["charge", 0], ["strike", 20], ["block", 12]] },
  { n: 5,  place: "Herb Alley",      foe: "Mint Witch",       hp: 82,  hue: "#6fe08a", boss: false, intents: [["hex", 6], ["strike", 13], ["heal", 9]] },
  { n: 6,  place: "Canal Steps",     foe: "Eel Ferryman",     hp: 94,  hue: "#38c8e8", boss: false, intents: [["strike", 15], ["strike", 15], ["block", 14]] },
  { n: 7,  place: "Star Observatory",foe: "Comet Auditor",    hp: 108,  hue: "#c99aff", boss: false, intents: [["charge", 0], ["strike", 22], ["hex", 7]] },
  { n: 8,  place: "Moon Market",     foe: "LEDGER WRAITH",    hp: 142, hue: "#c99aff", boss: true,  intents: [["strike", 17], ["hex", 8], ["charge", 0], ["strike", 25]] },
  { n: 9,  place: "Bamboo Arcade",   foe: "Thorn Duelist",    hp: 128, hue: "#6fe08a", boss: false, intents: [["strike", 18], ["block", 16], ["strike", 20]] },
  { n: 10, place: "Monsoon Roof",    foe: "Rain Collector",   hp: 142, hue: "#38c8e8", boss: false, intents: [["strike", 20], ["heal", 12], ["strike", 22]] },
  { n: 11, place: "Ember Stair",     foe: "Ash Herald",       hp: 156, hue: "#ffb340", boss: false, intents: [["charge", 0], ["strike", 27], ["strike", 19], ["block", 18]] },
  { n: 12, place: "The Last Lantern",foe: "NIGHT MARKET KING",hp: 205, hue: "#ffd700", boss: true,  intents: [["strike", 21], ["charge", 0], ["strike", 31], ["hex", 9], ["block", 20]] },
];

export function cardById(id) {
  return CARD_POOL.find((c) => c.id === id);
}
