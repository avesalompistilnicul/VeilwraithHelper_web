// Names the app knows. The rulebook names only some Vignettes and Memories: add the rest from the cards.
window.VW = window.VW || {};
VW.VIGNETTES = { 1: "Lost Ruins", 2: "Nesting Woods", 4: "Weald Heart" };
VW.BASE_VIGNETTES = 5;
VW.ALL_VIGNETTES = 20; // with Absolution, which adds 15
VW.MEMORIES = ["Blood", "Cold", "Elements", "Heart", "Heaven", "Locus", "Redemption", "Sorrow", "Vision"].map(function (n) { return "Memory of " + n; });
VW.vignetteName = function (v) { return "Vignette " + v + (VW.VIGNETTES[v] ? ": " + VW.VIGNETTES[v] : ""); };
