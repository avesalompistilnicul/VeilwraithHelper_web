// Turn guide: the five Phases. Each entry points to a pop-up in howto.js.
// steps: done in order. tiles: free choice, in any order. when: may come up during the Phase.
window.VW = window.VW || {};

VW.PHASES = [
  { id: "threat", name: "Threat", lead: "Something stirs in the gloom.",
    steps: [["start-of-round", "Resolve Start of Round abilities"], ["draw-threat", "Draw 1 Threat and put it in the Threat Area"], ["played", "Resolve its Played ability"]],
    when: [["archfiend", "The Threat deck is empty"]] },
  { id: "draw", name: "Draw", lead: "A fragment of the world returns to you.",
    steps: [["draw-memory", "Draw 1 Memory"]] },
  { id: "play", name: "Play", lead: "Your turn. Do any, none or all of these, in any order.",
    tiles: [
      { k: "play-memory", icon: "memory", name: "Play Memories", sub: "Any number" },
      { k: "combine", icon: "combine", name: "Combine 2 Memories", sub: "Any number" },
      { k: "tilt", icon: "token", name: "Tilt 1 Action", sub: "Once per round" },
      { k: "use", icon: "use", name: "Use 1 Action", sub: "Once per round", sub4: [["explore", "Explore", "explore"], ["fight", "Fight", "fight"], ["influence", "Influence", "influence"], ["draw-action", "Draw", "memory"]] },
      { k: "key-turn", icon: "key", name: "Turn a Key", sub: "Once per game, each Key" },
      { k: "key-flip", icon: "key", name: "Flip a Key", sub: "Once per game, each Key" },
      { k: "action-flip", icon: "explore-up", name: "Flip an upgraded Action", sub: "Hunt, Assault or Charm" },
    ],
    when: [["threat-defeated", "You defeat a Threat"], ["foe-defeated", "You defeat a Foe"], ["key-collected", "You collect a Key"], ["portal", "You have 5 Keys and no Foes are left"]] },
  { id: "spirit", name: "Spirit", lead: "What you left standing drains you.",
    steps: [["spirit-loss", "Lose Spirit for every Threat still in play"]] },
  { id: "end", name: "End", lead: "The mists settle, for a moment.",
    steps: [["end-discard", "Discard the Memories you played"], ["end-limit", "Keep up to 6 Memories in hand"], ["end-reset", "Reset your Actions"], ["end-abilities", "Resolve End of Round abilities"]] },
];
