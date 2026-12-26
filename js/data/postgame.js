// Post-game setup in a Campaign: the rulebook's Game End steps (page 9) for the game just recorded.
// Same fields as setup.js, plus record: which controls to show ("swaps", "ribbons", "actions", "tokens").
window.VW = window.VW || {};

VW.postSteps = function (s) {
  var p = s.post, won = p.result === "won", card = VW.CARDS[p.v], rule = VW.CARDS[VW.abilityOf(s, p.v) || p.v], steps = [];
  var reward = rule && /Defeat:/.test(rule.ability[1]) ? rule.ability[1] : "";
  if (won) {
    var twice = rule && rule.extraMemory;
    steps.push({ title: twice ? "Upgrade 2 Memories" : "Upgrade a Memory", art: ["card-memory"], ability: twice ? rule.ability : null,
      do: ["Choose 1 Memory in your deck and return it to the box.", "Add 1 Memory Upgrade with the same Combine {combine} value or one higher."].concat(twice ? ["Do both again, because **" + rule.ability[0] + "** gives you 1 additional upgrade."] : []),
      record: ["swaps"], tip: "Upgrades with a Combine value of 3 or more are only available after you have won a Campaign.", rules: ["memory-upgrade", "boxed"] });
    // Nothing to claim when the ability is known and has no reward, or its reward was the Memory above.
    if (!rule || (reward && !twice)) {
      var gain = /Gain 1 Ribbon/.test(reward), o = { title: "Claim your reward", rules: ["after-win"] };
      if (rule) o.ability = rule.ability;
      if (gain) {
        o.art = ["ribbon"];
        o.do = [s.noRibbonRewards ? "This Campaign ignores \u201cGain 1 Ribbon\u201d rewards, so take nothing." : "Take 1 Ribbon from the box, unless you already have 5."].concat(s.noRibbonRewards || s.ribbons >= 5 ? [] : ["Tap + here to match."]);
        o.record = s.noRibbonRewards ? [] : ["ribbons"];
      } else if (/Upgrade 1 Action\./.test(reward)) {
        o.do = ["Choose 1 Action and flip its card to the upgraded side.", "Tap Upgrade under the same Action here."];
        o.record = ["actions"];
      } else {
        o.do = [rule ? "Do what it says after \u201cDefeat:\u201d." : "Look for \u201cDefeat:\u201d in the special ability you played with, and do what it says. If it isn\u2019t there, go on.", "Change the same things here."];
        o.record = ["ribbons", "actions", "tokens"];
      }
      steps.push(o);
    }
  } else {
    steps.push({ title: "Lose a Ribbon", art: ["ribbon"],
      do: ["Return 1 Ribbon to the box.", "You have **" + s.ribbons + (s.ribbons === 1 ? " Ribbon" : " Ribbons") + "** left."],
      tip: "You get no Memory upgrade after a loss.", rules: ["after-loss"] });
  }
  steps.push({ title: "Tidy your Memory deck", art: ["card-memory"],
    do: ["Gather all your Memories: your deck, hand and discard pile, and any that were removed from the game.", "Take out every card that isn\u2019t a Memory or a Memory Upgrade.", "Count them. You should have **" + VW.deckSize(s) + " cards**."],
    tip: "The deck can never have fewer than 20 cards.", rules: ["removed-return", "after-win"] });
  steps.push({ title: "Restore your Spirit", art: ["spirit-dial"],
    do: ["Turn the Spirit Dial back to your maximum, usually **20**.", "Clear the Power Tokens off your Actions and turn the Actions upright.", "Sort the Threats, Foes and Keys, ready for the next setup."],
    tip: won ? "Next is " + VW.vignetteName(s.game.vignette) + "." : "You play " + VW.vignetteName(s.game.vignette) + " again.", rules: ["spirit-limit"] });
  return steps;
};
