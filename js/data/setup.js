// General setup guide: the steps shared by every Vignette, in rulebook order (page 6).
// do: things to do at the table. more: pop-ups from howto.js. rules: ids from rules.js.
window.VW = window.VW || {};

VW.SETUP = [
  { id: "actions", title: "Actions and their numbers", art: ["card-explore", "card-fight", "card-influence"], nums: true,
    do: ["Lay the Action Power Tokens in a row in front of you: 1, 2, 3 from left to right.", "Put **Explore** {explore} under the 1, **Fight** {fight} under the 2 and **Influence** {influence} under the 3."],
    tip: "The Actions start in alphabetical order. Use the Basic sides, unless you have upgraded them in this Campaign.",
    more: ["setup-variants"], rules: ["setup-actions"] },
  { title: "Spirit Dial", art: ["spirit-dial"],
    do: ["Set the dial to **20** and put it in your Play Area."], rules: ["spirit-limit"] },
  { title: "Power Tokens", art: ["power-token"],
    do: ["Put the Power Tokens within reach, outside your Play Area."], rules: ["token-limit"] },
  { id: "memory", title: "Memory deck", art: ["card-memory"],
    do: ["Take the **20 Basic Memories**. If you are continuing a Campaign, take your own upgraded deck instead.", "Shuffle it and put it face-down in front of you."],
    tip: "Don\u2019t draw a starting hand. Your first Memory comes in the first Draw Phase.", rules: ["setup-memory", "removed-return"] },
  { id: "vignette", title: "Vignette", art: ["card-vignette"], wide: true,
    do: ["Take the Vignette you are going to play. In a Campaign, start with number 1 and go in order.", "Put it where you can see it. It lists the Threats at the top and the Foes at the bottom.", "Read its special ability, if it has one."],
    tip: "The Explore {explore-up} number on the Vignette is what you need to beat the Portal at the end.", rules: ["setup-vignette-ability", "stand-alone"] },
  { title: "Threat deck: Keys", art: ["card-key"], stacks: "k",
    do: ["Shuffle the 5 Keys.", "Deal them face-down in a row, one each, to start **5 Stacks**. Stack 1 is on the far left."], more: ["stack-example"], rules: ["setup-stacks"] },
  { title: "Threat deck: Foes", art: ["card-foe"], stacks: "f",
    do: ["Find the Foes named on the Vignette.", "Put each one face-down on the Stack the Vignette names.", "If there are several copies of a Foe, shuffle them first and deal them without looking.", "Put unused Foes back in the box."], more: ["stack-example"], rules: ["setup-random"] },
  { title: "Threat deck: Threats", art: ["card-threat"], stacks: "t",
    do: ["Gather the Threats listed at the top of the Vignette, in the numbers shown.", "If there are more copies than you need, shuffle them and deal the right number face-down. Put the rest away without looking.", "Shuffle all these Threats together.", "Deal them face-down onto the Stacks until **every Stack has six cards**."],
    tip: "Stacks with a Foe need fewer Threats.", more: ["stack-example"], rules: ["setup-stacks", "setup-random"] },
  { title: "Threat deck: pile it up", stacks: "d",
    do: ["Shuffle each Stack **separately**.", "Put Stack 4 on top of Stack 5, then 3, then 2, then 1.", "You now have one deck of 30 cards, with **Stack 1 on top**."], more: ["stack-example"], rules: ["setup-stacks"] },
  { title: "Portal and Archfiend", art: ["card-portal", "card-archfiend"],
    do: ["Set both cards to one side, out of play."],
    tip: "The Portal appears when you have all 5 Keys and no Foes are left. The Archfiend joins the Threat deck when it runs out.", rules: ["setup-aside", "portal", "archfiend"] },
  { id: "ribbons", title: "Ribbons", art: ["ribbon"],
    do: ["Starting a new Campaign? Take **5 Ribbons**.", "Continuing one? Keep the Ribbons you have left.", "Put everything else back in the box."],
    tip: "Playing a single Vignette outside a Campaign? You don\u2019t need Ribbons.", rules: ["after-loss", "campaign", "stand-alone"] },
];

// The steps for the game being played: the general ones, adjusted to the saved game.
VW.setupSteps = function (save) {
  if (!save) return VW.SETUP;
  var v = save.game.vignette, camp = save.type === "campaign", steps = [];
  if (v > 1 && (!camp || (save.start === v && !save.log.length))) {
    steps.push({ title: "Prepare for Vignette " + v,
      do: ["Upgrade your Memory deck **" + (v - 1) + (v === 2 ? " time" : " times") + "**, once for each earlier Vignette.", "Apply the \u201cDefeat:\u201d benefits and penalties of those earlier Vignettes."],
      tip: camp ? "Carrying on a Campaign you already started at the table? Skip this step." : "Each upgrade: return 1 Memory to the box and add 1 Memory Upgrade with the same Combine {combine} value or one higher.",
      rules: ["stand-alone", "memory-upgrade", "boxed"] });
  }
  VW.SETUP.forEach(function (s) {
    var o = Object.assign({}, s);
    if (s.id === "actions" && camp) {
      var up = save.actions, name = function (k, basic, adv) { return up[k] ? "**" + adv + "** {" + k + "} (upgraded side)" : "**" + basic + "** {" + k + "}"; };
      var adv = [1, 2, 3].filter(function (n) { return save.tokens[n - 1]; });
      o.art = [up.explore ? "card-hunt" : "card-explore", up.fight ? "card-assault" : "card-fight", up.influence ? "card-charm" : "card-influence"];
      o.do = [s.do[0], "Put " + name("explore", "Explore", "Hunt") + " under the 1, " + name("fight", "Fight", "Assault") + " under the 2 and " + name("influence", "Influence", "Charm") + " under the 3."];
      if (adv.length) o.do.push("Turn " + (adv.length === 1 ? "token **" : "tokens **") + adv.join(", ") + "** to the Advanced side, with the circled number.");
      o.tip = "The Actions start in alphabetical order.";
    }
    if (s.id === "memory" && camp) {
      o.do = ["Take your Memory deck: **" + VW.deckSize(save) + " cards**" + (save.swaps.length ? ", with your upgrades in it." : ", all Basic Memories."), s.do[1]];
      o.swaps = save.swaps;
    }
    if (s.id === "vignette") {
      o.title = VW.vignetteName(v);
      o.do = ["Take **Vignette " + v + "** and put it where you can see it. It lists the Threats at the top and the Foes at the bottom.", s.do[2]];
      var ab = VW.abilityOf(save, v);
      if (ab && ab !== v) {
        o.do[1] = "Ignore the special ability printed on it. Use the ability of **" + VW.vignetteName(ab) + "** instead, and put that ability token next to the Vignette.";
        o.tip = "Your Campaign has shuffled abilities. " + s.tip;
      } else if (ab) o.do[1] = "Read its special ability. In this Campaign it keeps its own.";
      if (v !== 2) o.art = null;
      o.rules = ["setup-vignette-ability"];
    }
    if (s.id === "ribbons") {
      if (camp) {
        o.do = ["You have **" + save.ribbons + (save.ribbons === 1 ? " Ribbon" : " Ribbons") + "**. Keep them beside you.", s.do[2]];
        o.tip = null;
        o.rules = ["after-loss", "campaign"];
      } else {
        o = { title: "Clear the table", do: [s.do[2]], tip: "You don\u2019t need Ribbons for a single Vignette.", rules: ["stand-alone"] };
      }
    }
    steps.push(o);
  });
  return steps;
};
