// Rule index: every rule the app points to, with the rulebook page it lives on.
// Page numbers are the printed numbers, which match the PDF pages.
// forgotten: true puts the rule in the "Easily forgotten rules" menu.
// Text may use {icon} for a game symbol and **bold** (see VW.fmt in js/ui.js).
window.VW = window.VW || {};

VW.BOOK = { title: "Veilwraith Rulebook", pages: 12, pdf: "Docs/Veilwraith Rulebook 211123.pdf" };

VW.RULE_GROUPS = ["Setup", "The round", "Actions & Power", "Memories", "Keys", "Threats & Foes", "Spirit", "Winning & losing", "After the game", "Card wording", "Variants"];

VW.RULES = [
  // Setup
  { id: "setup-actions", group: "Setup", title: "Starting order of the Actions", page: 6,
    text: "Explore under 1, Fight under 2, Influence under 3: alphabetical order. Basic sides up, unless you have upgraded them in this Campaign." },
  { id: "setup-memory", group: "Setup", title: "No starting hand", page: 6, forgotten: true,
    text: "You begin with no Memories in hand. Your first card comes in the first Draw Phase." },
  { id: "setup-stacks", group: "Setup", title: "Building the Threat deck", page: 6,
    text: "5 Stacks with 1 Key each, Foes where the Vignette says, then the shuffled Threats until every Stack has six cards. Shuffle each Stack separately, then pile them up with Stack 1 on top and Stack 5 at the bottom." },
  { id: "setup-random", group: "Setup", title: "Spare Threats and Foes stay secret", page: 6, forgotten: true,
    text: "If a card type has more copies than you need, shuffle them and deal the number you need face-down. Remove the rest from the game without looking at them." },
  { id: "setup-aside", group: "Setup", title: "Portal and Archfiend start out of play", page: 6,
    text: "Set both to one side. Each comes in later, when its own condition is met." },
  { id: "setup-vignette-ability", group: "Setup", title: "Vignette special abilities", page: 6,
    text: "Some Vignettes change how the game plays. You may ignore these abilities in your first game." },

  // The round
  { id: "round", group: "The round", title: "The five Phases", page: 7,
    text: "Threat, Draw, Play, Spirit, End. Then a new round begins." },
  { id: "threat-phase", group: "The round", title: "Threat Phase", page: 7,
    text: "Start of Round abilities first, then draw and play 1 Threat, then its Played ability." },
  { id: "start-of-round", group: "The round", title: "Start of Round comes before the new Threat", page: 7, forgotten: true,
    text: "Cards already in play with a Start of Round ability trigger before you draw the new Threat." },
  { id: "draw-phase", group: "The round", title: "Draw Phase", page: 7,
    text: "Draw 1 Memory. If the Memory deck is empty when you need to draw, shuffle the Memory discard pile into a new deck. There is no penalty." },
  { id: "draw-both", group: "The round", title: "Draw both cards together", page: 7,
    text: "Rulebook tip: if you keep forgetting a draw, draw the Threat and the Memory at the same time and resolve the Threat first." },
  { id: "play-phase", group: "The round", title: "Play Phase", page: 7,
    text: "In any order, do any, none or all of these: play Memories, Combine Memories, Tilt 1 Action, Use 1 Action, activate Key abilities." },
  { id: "end-phase", group: "The round", title: "End Phase", page: 9,
    text: "Discard played Memories, check the limit of 6 in hand, reset the Actions, then End of Round abilities." },
  { id: "hand-limit", group: "The round", title: "Hand limit of 6, checked only at the end", page: 9, forgotten: true,
    text: "With more than 6 Memories in the End Phase, play or discard until you have 6. Keys never count: they are in play, not in hand." },

  // Actions & Power
  { id: "tilt", group: "Actions & Power", title: "Tilt 1 Action", page: 7,
    text: "Once per round: rotate an Action that isn\u2019t Tilted or Used by 45 degrees and add 1 Power Token to it." },
  { id: "tilt-not-use", group: "Actions & Power", title: "A Tilted Action can\u2019t be Used this turn", page: 7, forgotten: true,
    text: "Tilt one Action and Use a different one. The token helps in a later round." },
  { id: "token-limit", group: "Actions & Power", title: "5 Power Tokens per Action", page: 7, forgotten: true,
    text: "An Action never holds more than 5 Power Tokens." },
  { id: "use", group: "Actions & Power", title: "Use 1 Action", page: 8,
    text: "Once per round: rotate an Action that isn\u2019t Tilted or Used by 90 degrees, resolve it, then move it under the 1." },
  { id: "power", group: "Actions & Power", title: "Working out an Action\u2019s Power", page: 8,
    text: "Number above the Action + Memories played next to it + Combined Memories + any Power Tokens you spend from it." },
  { id: "tokens-optional", group: "Actions & Power", title: "Spend only the tokens you want", page: 8, forgotten: true,
    text: "You choose how many Power Tokens to spend. Unspent tokens stay on the Action." },
  { id: "one-go", group: "Actions & Power", title: "One Action, one go", page: 8, forgotten: true,
    text: "A Threat value must be beaten in one go by a single Action. Power doesn\u2019t carry over to another Action or another round." },
  { id: "move-to-one", group: "Actions & Power", title: "The Used Action moves under the 1", page: 8, forgotten: true,
    text: "Do this right after the Action, keeping it sideways. The others move up. If it was already under the 1, nothing moves." },
  { id: "draw-option", group: "Actions & Power", title: "Use any Action to draw", page: 8, forgotten: true,
    text: "Instead of Exploring, Fighting or Influencing, any Action can draw 1 Memory. It\u2019s also a way to reorder your Actions." },
  { id: "advanced-actions", group: "Actions & Power", title: "Upgraded Actions: Hunt, Assault, Charm", page: 4,
    text: "The circled side of an Action, earned during the Campaign. It adds a Flip ability: Add 5 Power Tokens." },
  { id: "advanced-flip", group: "Actions & Power", title: "Flipping an upgraded Action", page: 11, forgotten: true,
    text: "A Flipped Action keeps its Power Tokens and its position. It returns to its upgraded side at the start of the next Vignette." },
  { id: "power-tokens-advanced", group: "Actions & Power", title: "Advanced Action Power Tokens", page: 4,
    text: "The reverse sides show circled 2, 3 and 4. You can earn them during a Campaign or use them for an easier game." },
  { id: "exhaust", group: "Actions & Power", title: "Exhausting isn\u2019t Using", page: 11,
    text: "If an effect tells you to Exhaust a card, turn it sideways with no benefit. It doesn\u2019t count as Using an Action." },

  // Memories
  { id: "play-memories", group: "Memories", title: "Play Memories", page: 7,
    text: "Play as many as you like. Use any, all or none of the abilities on each one, then leave it face-up until the End Phase." },
  { id: "memories-anytime", group: "Memories", title: "Memories can be played at any time", page: 7, forgotten: true,
    text: "During an Action, or even outside the Play Phase." },
  { id: "power-memories", group: "Memories", title: "Power Memories need an Action", page: 8,
    text: "A Memory that adds Power is played together with an Action. It can\u2019t normally beat a Threat by itself." },
  { id: "combine", group: "Memories", title: "Combine 2 Memories", page: 7,
    text: "Discard any 2 Memories to add Power to the Action being Used, equal to the lowest Combine {combine} number of the two. You can do it several times per Play Phase." },
  { id: "combine-lost", group: "Memories", title: "Extra Combine Power is lost", page: 7,
    text: "Power from Combining is spent immediately. Whatever you don\u2019t need is gone. Combining doesn\u2019t Tilt or Use an Action." },
  { id: "your-deck", group: "Memories", title: "\u201cYour deck\u201d is the Memory deck", page: 5, forgotten: true,
    text: "Cards that say \u201cyour deck\u201d or \u201cyour discard pile\u201d mean the Memory deck and its discard pile, never the Threat deck." },

  // Keys
  { id: "collect-key", group: "Keys", title: "Collecting a Key", page: 8,
    text: "Beat a Key\u2019s value with an Explore {explore} Action. Move it from the Threat Area to your Play Area." },
  { id: "key-abilities", group: "Keys", title: "Key abilities", page: 8,
    text: "Turn or Flip collected Keys during the Play Phase. You can use several Keys in one round, but each ability only once per game." },
  { id: "key-turn", group: "Keys", title: "Turn a Key", page: 8,
    text: "Rotate it 90 degrees and immediately Use 1 Action that isn\u2019t Tilted or Used, on top of your normal one." },
  { id: "key-flip", group: "Keys", title: "Flip a Key", page: 8,
    text: "Turn it face-down for its Flip ability. It stays in your Play Area and still counts as collected." },
  { id: "key-order", group: "Keys", title: "Turn first, then Flip", page: 8, forgotten: true,
    text: "A Turned Key can still be Flipped, even in the same Play Phase. A Flipped Key can\u2019t be Turned any more." },
  { id: "key-reset", group: "Keys", title: "Keys don\u2019t reset", page: 9, forgotten: true,
    text: "Actions reset in the End Phase. Keys stay Turned or Flipped for the rest of the game." },

  // Threats & Foes
  { id: "threat-values", group: "Threats & Foes", title: "Threat values", page: 4,
    text: "Explore {explore}, Fight {fight} and Influence {influence} show how much Power of that kind defeats the Threat." },
  { id: "multi-values", group: "Threats & Foes", title: "Several values: pick one", page: 9,
    text: "If a Threat has more than one value, you choose which one to beat." },
  { id: "star-values", group: "Threats & Foes", title: "Values with * must all be beaten", page: 9, forgotten: true,
    text: "Beat each * value with a separate Action, in any order and even over several rounds. Put a Veil Crystal on each value you have beaten." },
  { id: "defeat-threat", group: "Threats & Foes", title: "Defeating a Threat", page: 8,
    text: "Put it in the Threat discard pile, trigger its Defeat ability, then gain its Spirit Boost {boost}, if it has them." },
  { id: "defeat-foe", group: "Threats & Foes", title: "Defeated Foes leave the game", page: 8,
    text: "Set a defeated Foe aside. It doesn\u2019t go to the discard pile, so it never comes back." },
  { id: "discard-not-defeat", group: "Threats & Foes", title: "Discarded isn\u2019t defeated", page: 11, forgotten: true,
    text: "A discarded card goes to its discard pile and triggers no Defeat effects." },
  { id: "archfiend", group: "Threats & Foes", title: "The Archfiend", page: 7,
    text: "When you must draw a Threat and the deck is empty, shuffle the Archfiend into the discarded Threats to make a new deck. Draw him and you lose at once." },
  { id: "thief", group: "Threats & Foes", title: "Thief (Absolution)", page: 11,
    text: "If the Thief goes back to the top or bottom of the Threat deck, draw the card tucked under her into your hand, as if you had defeated or discarded her." },

  // Spirit
  { id: "spirit-phase", group: "Spirit", title: "Spirit Phase", page: 9,
    text: "Add up the Spirit Cost {cost} of every Threat in the Threat Area and lose that much Spirit." },
  { id: "spirit-limit", group: "Spirit", title: "20 Spirit is the maximum", page: 4,
    text: "You can\u2019t go above 20. If you run out, you lose the game." },
  { id: "ignore", group: "Spirit", title: "Ignoring a Threat", page: 11, forgotten: true,
    text: "This only cancels its Spirit Cost, not its abilities. The cost must match exactly: \u201cIgnore a Spirit Cost -1 Threat\u201d can\u2019t ignore a -2." },

  // Winning & losing
  { id: "win", group: "Winning & losing", title: "How you win", page: 9,
    text: "Collect all 5 Keys, defeat all of the Vignette\u2019s Foes, then defeat the Portal. Other Threats may still be in play." },
  { id: "portal", group: "Winning & losing", title: "The Portal", page: 8,
    text: "As soon as you have all 5 Keys and no Foes are left, put it in the Threat Area. Beat the Explore {explore-up} value printed on the Vignette to escape." },
  { id: "lose", group: "Winning & losing", title: "How you lose", page: 9,
    text: "You run out of Spirit, or you draw the Archfiend." },

  // After the game
  { id: "after-win", group: "After the game", title: "After a win", page: 9,
    text: "Upgrade a Memory, claim the Vignette\u2019s rewards, remove non-Memory cards from your deck, restore your Spirit, and go to the next Vignette." },
  { id: "memory-upgrade", group: "After the game", title: "Memory Upgrades", page: 9,
    text: "Return 1 Memory to the box and add 1 Memory Upgrade with the same Combine value or one higher. Combine 3 or more only after you have won a Campaign. The deck never drops below 20." },
  { id: "boxed", group: "After the game", title: "Boxed Memories", page: 9, forgotten: true,
    text: "If an upgrade lists a \u201cBoxed:\u201d Memory, a copy of that Memory must already have gone back to the box." },
  { id: "after-loss", group: "After the game", title: "After a loss", page: 9,
    text: "Lose 1 Ribbon and replay the same Vignette. With no Ribbons left, the Campaign is lost." },
  { id: "removed-return", group: "After the game", title: "Removed Memories come back", page: 11, forgotten: true,
    text: "Memories removed from the game are restored before the next game." },
  { id: "campaign", group: "After the game", title: "The Campaign", page: 10,
    text: "Defeat every Vignette in order before you run out of Ribbons. Next time, start with 1 Ribbon fewer and ignore Gain 1 Ribbon rewards." },
  { id: "stand-alone", group: "After the game", title: "Playing a single Vignette", page: 9,
    text: "First upgrade your Memory deck once for each earlier Vignette, then apply their Defeat benefits and penalties. For Vignette 4, that is 3 upgrades." },

  // Card wording
  { id: "monochrome", group: "Card wording", title: "Cards beat the rulebook", page: 3,
    text: "The Monochrome Rule: if a card contradicts a rule, follow the card." },
  { id: "timing", group: "Card wording", title: "Several effects at once", page: 11,
    text: "You choose the order in which they resolve." },
  { id: "partial", group: "Card wording", title: "Do as much as you can", page: 11,
    text: "Resolve as much of an effect as possible. If none of it is possible, ignore it." },
  { id: "open-wording", group: "Card wording", title: "You choose, unless it says random", page: 11,
    text: "If an ability is open to interpretation, you decide. \u201cDiscard 1 card\u201d means a card of your choice." },
  { id: "no-trigger", group: "Card wording", title: "Abilities with no trigger word", page: 11,
    text: "They stay in effect until the card is discarded or defeated." },

  // Variants
  { id: "starting-abilities", group: "Variants", title: "Bonus starting abilities", page: 10,
    text: "Before play you may pick one: 1 Power Token on Explore, Fight or Influence; or 1 Memory in hand but Exhaust 2 Actions; or 1 extra Spirit but Exhaust 2 Actions." },
  { id: "difficulty", group: "Variants", title: "Difficulty variants", page: 10,
    text: "Easy Dream, Day Dream, Veil Veteran, Nightmare, Endworld, Rogue Wraith Mode and Absolute Absolution." },
  { id: "advanced-order", group: "Variants", title: "Choose the order of your Actions", page: 6,
    text: "Advanced variant: you decide which Action starts under which number." },
];

VW.ruleById = function (id) { return VW.RULES.find(function (r) { return r.id === id; }); };
