// What is printed on each Vignette card, typed in from photos of the cards.
// threats: [name, how many]. foes: [name, the Stacks it goes to]. ability: [name, text].
// verse: the back of the card.
// Every card should add up to 30: 5 Keys + Foes + Threats (tests/vignettes.js checks this).
window.VW = window.VW || {};
VW.CARDS = {
  1: { name: "Lost Ruins", explore: 3,
    threats: [["Enforcer", 3], ["Fighter", 3], ["Goblin", 3], ["Healer", 3], ["Hobgoblin", 4], ["Mystic", 4], ["Pariah", 4]],
    foes: [["Goblin King", [4]]],
    ability: ["Riches", "Defeated Keys give Spirit Boost {boost} +1."],
    verse: ["In life the ruined Goblin was King", "Beyond death, wielding sickness and sin"] },
  2: { name: "Nesting Woods", explore: 4,
    threats: [["Enforcer", 3], ["Eremite", 3], ["Fighter", 4], ["Goblin", 2], ["Healer", 3], ["Nymph", 3], ["Pariah", 4]],
    foes: [["Ogre", [2, 4]], ["Mad Watcher", [3]]],
    ability: ["Silk", "Flipping a Key also adds 1 Influence {influence} Power Token."],
    verse: ["The Watcher sees only the Rending", "Her twins cursed with rage neverending"] },
  3: { name: "Serene Lake", explore: 5,
    threats: [["Enforcer", 4], ["Eremite", 4], ["Goblin", 4], ["Hobgoblin", 2], ["Nymph", 2], ["Pariah", 2], ["Seraph", 4]],
    foes: [["Crazed Soul", [2, 3, 4]]],
    extraMemory: true, // the win form asks for a second Memory
    ability: ["Umbra", "**Defeat:** Upgrade 1 additional Memory."],
    verse: ["Serene Lake saw the drownings and madness", "Butcher suicides now mere ripples of sadness"] },
  4: { name: "Weald Heart", explore: 6,
    threats: [["Enforcer", 3], ["Eremite", 4], ["Fighter", 2], ["Hobgoblin", 4], ["Mystic", 4], ["Nymph", 3], ["Pariah", 3]],
    foes: [["Lantern Bearer", [3, 4]]],
    ability: ["Gaia", "**Defeat:** Upgrade 1 Action."],
    verse: ["At the heart of the forest there reaches no light", "But two blinking lanterns gleaming madly in sight"] },
  5: { name: "Forlorn Village", explore: 7,
    threats: [["Eremite", 2], ["Fighter", 4], ["Goblin", 4], ["Healer", 3], ["Hobgoblin", 3], ["Nymph", 2], ["Seraph", 4]],
    foes: [["Succubus", [3, 5]], ["Incubus", [4]]],
    ability: ["Benefaction", "**Defeat:** Gain 1 Ribbon."],
    verse: ["Atonement for the lives they have drained", "Moulds the shades of their unbearable pain"] },
};
Object.keys(VW.CARDS).forEach(function (v) { VW.VIGNETTES[v] = VW.CARDS[v].name; });

// Foes in each Stack: { 4: ["Goblin King"] }
VW.stackFoes = function (card) {
  var out = {};
  card.foes.forEach(function (f) { f[1].forEach(function (n) { (out[n] = out[n] || []).push(f[0]); }); });
  return out;
};
