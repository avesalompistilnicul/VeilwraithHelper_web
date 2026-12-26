// Names the app knows. Vignette names also come from vignettes.js.
window.VW = window.VW || {};
VW.VIGNETTES = { 1: "Lost Ruins", 2: "Nesting Woods", 4: "Weald Heart" };
VW.BASE_VIGNETTES = 5;
VW.ALL_VIGNETTES = 20; // with Absolution, which adds 15
// The Basic Memories, typed in from the cards: [name, Combine value, text]. The starting deck has 2 of each.
VW.BASIC = [
  ["Blood", 1, "{fight} 2"], ["Cold", 1, "Ignore a Spirit Cost {cost} -1 Threat this round."], ["Creation", 1, "{boost} 1"],
  ["Heart", 1, "Use 1 additional available Action."], ["Home", 1, "{explore} 1"], ["Honour", 1, "{influence} 1"],
  ["Knowledge", 1, "Swap the positions of any 2 Actions."], ["Might", 1, "{fight} 1"], ["Redemption", 1, "{influence} 2"], ["Veil", 1, "{explore} 2"],
].map(function (c) { return { name: "Memory of " + c[0], combine: c[1], text: c[2] }; });
// Memory Upgrades named in the rulebook. The rest are still to come from the cards.
VW.UPGRADES = ["Elements", "Heaven", "Locus", "Sorrow", "Vision"].map(function (n) { return "Memory of " + n; });

// The Memory deck of a saved Campaign (or the starting deck): [{ name, n, combine, text }].
VW.deck = function (s) {
  var cards = VW.BASIC.map(function (c) { return { name: c.name, n: 2, combine: c.combine, text: c.text }; });
  function find(name) { name = name.trim().toLowerCase(); return cards.find(function (c) { return c.name.toLowerCase() === name; }); }
  (s && s.swaps || []).forEach(function (x) {
    var o = x.out && find(x.out), i = x.in && find(x.in);
    if (o) o.n--;
    if (i) i.n++; else if (x.in) cards.push({ name: x.in, n: 1 });
  });
  return cards.filter(function (c) { return c.n > 0; });
};
VW.vignetteName = function (v) { return "Vignette " + v + (VW.VIGNETTES[v] ? ": " + VW.VIGNETTES[v] : ""); };
