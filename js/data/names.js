// Names the app knows. Vignette names also come from vignettes.js.
window.VW = window.VW || {};
VW.VIGNETTES = { 1: "Lost Ruins", 2: "Nesting Woods", 4: "Weald Heart" };
VW.BASE_VIGNETTES = 5;
VW.ALL_VIGNETTES = 20; // with Absolution, which adds 15
// The Memories, typed in from the cards: [name, Combine value, text, Boxed: Memory]. There are 2 of each.
// The 20 Basic ones are the starting deck.
(function () {
function card(c) { return { name: "Memory of " + c[0], combine: c[1], text: c[2], boxed: c[3] ? "Memory of " + c[3] : "" }; }
VW.BASIC = [
  ["Blood", 1, "{fight} 2"], ["Cold", 1, "Ignore a Spirit Cost {cost} -1 Threat this round."], ["Creation", 1, "{boost} 1"],
  ["Heart", 1, "Use 1 additional available Action."], ["Home", 1, "{explore} 1"], ["Honour", 1, "{influence} 1"],
  ["Knowledge", 1, "Swap the positions of any 2 Actions."], ["Might", 1, "{fight} 1"], ["Redemption", 1, "{influence} 2"], ["Veil", 1, "{explore} 2"],
].map(card);
VW.UPGRADES = [
  ["Elements", 2, "Draw 2 Memories."],
  ["Fear", 2, "Any Veilwraith gains 1 Spirit {boost}, OR each other Veilwraith discards 1 Power Token. {influence} 2"],
  ["Heaven", 2, "Add 1 Power Token to a Fight {fight} Action. {boost} 2"],
  ["Law", 2, "Any Veilwraith gains 1 Spirit {boost}, OR each other Veilwraith loses 1 Spirit {cost}. {fight} 2"],
  ["Locus", 2, "Use 1 additional Action, then add 1 Power Token to any Action.", "Heart"],
  ["Poison", 2, "Any Veilwraith gains 1 Spirit {boost}, OR each other Veilwraith chooses 1 Memory to discard. {explore} 2"],
  ["Sorrow", 2, "Return a Threat in play to the top of the Threat deck. {influence} 1"],
  ["Strength", 2, "Ignore a Spirit Cost {cost} -2 Threat this round. {fight} 2"],
  ["Vision", 2, "Return a Threat in play to the bottom of the Threat deck, then remove this card from the game."],
  ["Confusion", 3, "Any Veilwraith gains 2 Spirit {boost}, then swap the positions of any of your Actions."],
  ["Magic", 3, "Draw 3 Memories, then discard 1 non-Threat Memory.", "Elements"],
  ["Murder", 3, "Add 1 Power Token to an Influence {influence} Action. {fight} 3"],
  ["Name", 3, "Add 1 Power Token to an Explore {explore} Action. {influence} 3"],
  ["Rage", 3, "Ignore any 1 Threat this round. {boost} 2"],
  ["Seeking", 3, "Ignore non-Foe Threats this round."],
  ["Storm", 3, "Discard 1 non-Foe, non-Key Threat from play, then remove this card from the game."],
  ["Gloom", 4, "Discard up to 2 non-Foe, non-Key Threats from play, then remove this card from the game."],
].map(card);
})();
// "Cold" and "memory of cold" are the same card: older saves hold typed names.
function plain(name) { return name.trim().toLowerCase().replace(/^memory of\s+/, ""); }
function sameName(a, b) { return plain(a) === plain(b); }
VW.memCard = function (name) { return VW.BASIC.concat(VW.UPGRADES).find(function (c) { return sameName(c.name, name); }) || null; };

// The Memory deck of a saved Campaign (or the starting deck): [{ name, n, combine, text }].
VW.deck = function (s) {
  var cards = VW.BASIC.map(function (c) { return Object.assign({}, c, { n: 2 }); });
  function find(name) { return cards.find(function (c) { return sameName(c.name, name); }); }
  (s && s.swaps || []).forEach(function (x) {
    var o = x.out && find(x.out), i = x.in && find(x.in);
    if (o) o.n--;
    if (i) i.n++; else if (x.in) cards.push(Object.assign({ name: x.in }, VW.memCard(x.in), { n: 1 }));
  });
  return cards.filter(function (c) { return c.n > 0; });
};
// What changed since the starting deck: { removed: [{ name, n }], added: [...] }.
// An upgrade that was itself upgraded later is in neither.
VW.deckChanges = function (s) {
  var deck = VW.deck(s), r = { removed: [], added: [] };
  function basic(name) { return VW.BASIC.some(function (b) { return sameName(b.name, name); }); }
  VW.BASIC.forEach(function (b) {
    var c = deck.find(function (x) { return x.name === b.name; }), n = (c ? c.n : 0) - 2;
    if (n) (n < 0 ? r.removed : r.added).push({ name: b.name, n: Math.abs(n) });
  });
  deck.forEach(function (c) { if (!basic(c.name)) r.added.push({ name: c.name, n: c.n }); });
  s.swaps.forEach(function (x) { // typed names the app doesn't know
    if (x.out && !VW.memCard(x.out) && !s.swaps.some(function (y) { return y.in && sameName(y.in, x.out); })) r.removed.push({ name: x.out, n: 1 });
  });
  return r;
};
// The upgrades still in the box, once the Memory called out has gone back to it: { fits: [], other: [], none: [] },
// each with left: how many of the 2 copies you can still take.
// Fits: the same Combine value as that Memory or one higher, and its own copy of the "Boxed:" Memory in the box.
VW.upgradesFor = function (s, out) {
  var deck = VW.deck({ swaps: s.swaps.concat(out ? [{ out: out, in: "" }] : []) }), from = out && VW.memCard(out), r = { fits: [], other: [], none: [] };
  function n(name) { var c = deck.find(function (x) { return sameName(x.name, name); }); return c ? c.n : 0; }
  VW.UPGRADES.forEach(function (c) {
    c = Object.assign({}, c, { left: Math.max(0, 2 - n(c.name)) });
    if (!c.left) return r.none.push(c);
    // every copy of Boxed upgrade needs a boxed copy; an upgrade only counts as boxed if it was in the deck before
    var gone = c.boxed ? s.swaps.concat([{ out: out }]).filter(function (x) { return x.out && sameName(x.out, c.boxed); }).length : 0;
    var ok = from && (c.combine === from.combine || c.combine === from.combine + 1) && (!c.boxed || gone > n(c.name));
    r[ok ? "fits" : "other"].push(c);
  });
  return r;
};
VW.vignetteName = function (v) { return "Vignette " + v + (VW.VIGNETTES[v] ? ": " + VW.VIGNETTES[v] : ""); };
