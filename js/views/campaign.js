// Campaign tab: where you are, Ribbons, notes and history. The deck and the Actions are only shown here:
// they change in the post-game setup, or in the first setup step of a Campaign that starts later than Vignette 1.
(function () {
  var esc = VW.esc;

  VW.deckSize = function (s) { return s.swaps.reduce(function (n, x) { return n + (x.in ? 1 : 0) - (x.out ? 1 : 0); }, 20); };
  VW.swapList = function (swaps, edit, from) { // from: place of the first one in the whole list
    return '<ul class="swaps">' + swaps.map(function (x, i) {
      return "<li><span>" + (x.in ? "<b>" + esc(x.in) + "</b>" + (VW.memText(x.in) ? "<em>" + VW.memText(x.in) + "</em>" : "") : "Removed") + (x.out ? "<small>" + (x.in ? "instead of " : "") + esc(x.out) + "</small>" : "<small>added</small>") + "</span>" +
        (edit ? '<button class="x" data-act="dropSwap" data-i="' + (i + (from || 0)) + '" aria-label="Remove this upgrade from the list">&times;</button>' : "") + "</li>";
    }).join("") + "</ul>";
  };

  function shown() {
    var c = VW.current();
    return c && c.type === "campaign" ? c : VW.saves().find(function (s) { return s.type === "campaign"; }) || null;
  }

  VW.shownCampaign = shown;

  function path(s) {
    var won = {}, tries = {}, out = "", n = VW.total(s);
    s.log.forEach(function (l) { if (l.result === "won") won[l.v] = l.round; else tries[l.v] = (tries[l.v] || 0) + 1; });
    for (var v = 1; v <= n; v++) {
      var here = v === s.game.vignette && s.status === "active";
      var note = won[v] ? "Won in " + VW.rounds(won[v]) : here ? "You are here" : v < s.game.vignette ? "Played before" : "";
      // later abilities stay hidden until you get there
      if (s.abilities && (here || won[v]) && VW.abilityOf(s, v) !== v) note += ", ability of Vignette " + VW.abilityOf(s, v);
      if (tries[v]) note += (note ? ", " : "") + "lost " + (tries[v] === 1 ? "once" : tries[v] + " times");
      out += '<li class="' + (here ? "here" : won[v] || v < s.game.vignette ? "past" : "") + '"' + (here ? ' aria-current="step"' : "") + "><b>" + v + "</b><span>" + esc(VW.VIGNETTES[v] || "Vignette " + v) + (note ? "<small>" + note + "</small>" : "") + "</span></li>";
    }
    return '<ol class="path">' + out + "</ol>";
  }

  // What the upgraded sides do (rulebook page 4).
  VW.upgradeNote = function (k) {
    return '<p class="effect">' + VW.fmt(k === "actions" ?
      "**Upgraded Action:** the same Use and Tilt as the Basic side, plus **Flip: Add 5 Power Tokens**. You can Flip each one once per game." :
      "**Upgraded token:** 1 becomes 2, 2 becomes 3 and 3 becomes 4, so the Action under it has 1 more Power.") + "</p>";
  };

  // Controls for the steps that record something: { swaps, ribbons, actions, tokens }.
  // from: the first Memory upgrade that belongs to this step.
  VW.recordHtml = function (s, record, from) {
    return (record || []).map(function (r) {
      if (r !== "swaps") return VW.campControls[r](s);
      var mine = s.swaps.slice(from);
      return (mine.length ? VW.swapList(mine, true, from) : "") + '<div class="btn-row"><button class="btn ink" data-act="addSwap">' + (mine.length ? "Write down another" : "Write down the upgrade") + '</button><button class="btn ink" data-act="showUpgrades">See the upgrades</button></div>';
    }).join("");
  };
  VW.campControls = {
    ribbons: function (s) {
      var rib = "", active = s.status === "active";
      for (var i = 1; i <= 5; i++) rib += '<img src="assets/art/ribbon.webp" alt="" class="' + (i <= s.ribbons ? "" : "gone") + '">';
      return '<div class="ribbons"><div role="img" aria-label="' + s.ribbons + ' of 5 Ribbons">' + rib + "</div>" +
        (active ? '<span><button class="btn small" data-act="ribbon" data-d="-1" aria-label="One Ribbon fewer"' + (s.ribbons <= 1 ? " disabled" : "") + '>&minus;</button><button class="btn small" data-act="ribbon" data-d="1" aria-label="One Ribbon more"' + (s.ribbons >= 5 ? " disabled" : "") + ">+</button></span>" : "") + "</div>";
    },
    actions: function (s) {
      return '<div class="ups">' + [["explore", "Explore", "Hunt", "hunt"], ["fight", "Fight", "Assault", "assault"], ["influence", "Influence", "Charm", "charm"]].map(function (a) {
      var up = s.actions[a[0]];
      return '<div class="up">' + VW.artImg("card-" + (up ? a[3] : a[0])) + "<span>" + (up ? a[2] : a[1]) + "<small>" + (up ? "Upgraded" : "Basic") + '</small></span><button class="btn ink small" data-act="toggleAction" data-k="' + a[0] + '" aria-label="' + (up ? "Turn " + a[2] + " back to Basic" : "Upgrade " + a[1]) + '">' + (up ? "Undo" : "Upgrade") + "</button></div>";
    }).join("") + "</div>" + VW.upgradeNote("actions");
    },
    tokens: function (s) {
      return '<div class="ups toks">' + [1, 2, 3].map(function (n) {
      var up = s.tokens[n - 1];
      return '<button data-act="toggleToken" data-i="' + (n - 1) + '" aria-pressed="' + up + '"><i class="' + (up ? "adv" : "") + '">' + (up ? n + 1 : n) + "</i><span>Token " + n + "<small>" + (up ? "Advanced" : "Basic") + "</small></span></button>";
    }).join("") + "</div>" + VW.upgradeNote("tokens");
    },
  };

  VW.views.campaign = function () {
    var s = shown();
    if (!s) return '<div class="page-head"><h1>Campaign</h1></div><p>Play the Vignettes in order before you run out of Ribbons. The app keeps track of your Ribbons, Memory deck and upgrades.</p><div class="btn-row"><button class="btn solid" data-act="newCampaign">New campaign</button></div>';
    var g = s.game, active = s.status === "active", id = ' data-id="' + s.id + '"';
    return '<div class="page-head"><h1>' + esc(s.name) + '</h1><button class="btn small" data-act="campOptions">Options</button></div>' +
      (active ?
        '<section class="paper now"><p class="count">' + (g.stage === "turn" ? "Round " + g.round + ", " + VW.PHASES[g.phase].name + " Phase" : s.post ? "Up next" : "Ready to set up") + "</p><h2>" + esc(VW.vignetteName(g.vignette)) + "</h2>" +
          (s.abilities ? "<p>" + VW.abilityText(s) + "." + (VW.canShuffle(g.vignette) ? ' <button class="link" data-act="changeAbility">Change</button>' : "") + "</p>" : "") +
          (s.post ? "<p>First, the post-game setup for " + esc(VW.vignetteName(s.post.v)) + ".</p>" : "") +
          '<div class="btn-row">' + (s.post ? '<a class="btn ink solid" href="#post" data-act="usePost">Post-game setup</a>' : "") + '<button class="btn ink' + (s.post ? "" : " solid") + '" data-act="' + (s.post ? "skipToSetup" : "openSave") + '"' + id + ">" + (g.stage === "turn" ? "Continue" : s.post ? "Skip it" : g.setup ? "Continue setup" : "Set up") + "</button>" +
          (g.stage === "turn" ? '<button class="btn ink" data-act="campWon">I escaped</button><button class="btn ink" data-act="campLost">I lost</button>' : "") + "</div></section>" :
        '<section class="paper now"><h2>' + (s.status === "won" ? "You won the Campaign" : "The Campaign is lost") + "</h2><p>" +
          (s.status === "won" ? "Every Vignette is defeated, with " + s.ribbons + (s.ribbons === 1 ? " Ribbon" : " Ribbons") + " left. The next Campaign starts with 1 Ribbon fewer." : "No Ribbons are left. Start again from Vignette 1.") + "</p>" +
          '<div class="btn-row"><button class="btn ink solid" data-act="newCampaign" data-from="' + s.id + '">' + (s.status === "won" ? "Start the next Campaign" : "Start again") + "</button></div></section>") +
      (s.undo ? '<div class="btn-row"><button class="btn small" data-act="askUndo">Undo last result</button></div>' : "") +

      '<div class="two view"><button class="btn" data-act="showDeck">Memory Deck</button><button class="btn" data-act="showActions">Actions</button></div>' +

      '<section class="block"><h2>Ribbons</h2>' + VW.campControls.ribbons(s) + "</section>" +

      '<section class="block"><h2>Vignettes</h2>' + path(s) + "</section>" +

      '<section class="block"><h2><label for="notes">Notes</label></h2><textarea id="notes" rows="3" maxlength="5000" data-input="notes">' + esc(s.notes) + "</textarea></section>" +

      (s.log.length ? '<section class="block"><h2>History</h2><ul class="log">' + s.log.slice().reverse().map(function (l) {
        return "<li><b>" + esc(VW.vignetteName(l.v)) + "</b><span>" + (l.result === "won" ? "Won" : "Lost") + " in " + VW.rounds(l.round) + (l.text ? ". " + esc(l.text.charAt(0).toUpperCase() + l.text.slice(1)) : "") + ". " + VW.date(l.date) + "</span></li>";
      }).join("") + "</ul></section>" : "") +
      '<div class="btn-row"><button class="btn" data-act="backup"' + id + ">Back up this campaign</button></div>";
  };

  // Until the next game starts, the history line of the last win lists what you changed after it.
  function noteResult(s) {
    var l = s.log[s.log.length - 1], u = s.undo, got = [];
    if (!s.post || !u || !l || l.result !== "won") return;
    s.swaps.slice(u.swaps.length).forEach(function (x) { got.push(x.out && x.in ? x.out + " became " + x.in : x.in ? "added " + x.in : "removed " + x.out); });
    if (s.ribbons !== u.ribbons) got.push(s.ribbons > u.ribbons ? "gained 1 Ribbon" : "lost 1 Ribbon");
    [["explore", "Hunt"], ["fight", "Assault"], ["influence", "Charm"]].forEach(function (a) { if (s.actions[a[0]] && !u.actions[a[0]]) got.push("upgraded to " + a[1]); });
    [0, 1, 2].forEach(function (n) { if (s.tokens[n] && !u.tokens[n]) got.push("upgraded token " + (n + 1)); });
    l.text = got.join(", ").slice(0, 400);
  }

  // Changing something here makes this the campaign being played.
  function edit(fn, still) {
    var s = shown();
    if (!s) return;
    VW.setCurrent(s.id);
    fn(s);
    noteResult(s);
    VW.save();
    if (!still) VW.render();
  }
  VW.actions.usePost = function () { VW.setCurrent(shown().id); };
  VW.actions.skipToSetup = function (el) { var s = VW.saveById(el.dataset.id); s.post = null; VW.setCurrent(s.id); VW.save(); VW.go("setup"); };
  VW.actions.campWon = function () { VW.setCurrent(shown().id); VW.actions.won(); };
  VW.actions.campLost = function () { VW.setCurrent(shown().id); VW.actions.lost(); };
  VW.actions.ribbon = function (el) { edit(function (s) { s.ribbons = Math.max(1, Math.min(5, s.ribbons + Number(el.dataset.d))); }); };
  VW.actions.toggleAction = function (el) { edit(function (s) { s.actions[el.dataset.k] = !s.actions[el.dataset.k]; }); };
  VW.actions.toggleToken = function (el) { edit(function (s) { s.tokens[el.dataset.i] = !s.tokens[el.dataset.i]; }); };
  VW.actions.notes = function (el) { edit(function (s) { s.notes = el.value; }, true); };
  VW.actions.dropSwap = function (el) { edit(function (s) { s.swaps.splice(Number(el.dataset.i), 1); }); };

  VW.actions.addSwap = function () {
    VW.openModal(function () {
      return VW.modalHead("Add an upgrade") + VW.memPick(shown()) +
        VW.ruleLinks(["memory-upgrade", "boxed"]) + '<div class="modal-foot"><button class="btn ink" data-act="closeModal">Cancel</button><button class="btn ink solid" data-act="saveSwap">Add</button></div>';
    });
  };
  VW.actions.saveSwap = function () {
    var o = document.getElementById("f-out").value.trim(), i = VW.pickedIn();
    if (!o && !i) return document.getElementById("f-out").focus();
    VW.closeModal();
    edit(function (s) { s.swaps.push({ out: o, in: i }); });
  };

  VW.actions.campOptions = function () {
    var s = shown();
    VW.openModal(function () {
      return VW.modalHead("Campaign options") +
        '<label class="field">Name<input id="f-name" type="text" maxlength="60" value="' + esc(s.name) + '" autocomplete="off"></label>' +
        (s.status === "active" ? '<label class="field">Current Vignette<select id="f-vig">' + VW.vigOptions(s.game.vignette, VW.total(s)) + '</select></label><p class="hint">Change this only to correct it. The new Vignette starts at setup.</p>' : "") +
        '<label class="check"><input type="checkbox" id="f-norib"' + (s.noRibbonRewards ? " checked" : "") + "><span>Ignore \u201cGain 1 Ribbon\u201d rewards</span></label>" +
        (s.status === "active" && s.absolution && VW.canShuffle(s.game.vignette) ? VW.shuffleBox(s.abilities) + (s.abilities ? "" : '<p class="hint">Only this Vignette and the ones after it are shuffled.</p>') : "") +
        '<div class="btn-row"><button class="btn ink" data-act="backup" data-id="' + s.id + '">Back up</button><button class="btn ink" data-act="askDelete" data-id="' + s.id + '">Delete</button><button class="btn ink" data-act="newCampaign">New campaign</button></div>' +
        '<div class="modal-foot"><button class="btn ink" data-act="closeModal">Cancel</button><button class="btn ink solid" data-act="saveOptions">Save</button></div>';
    });
  };
  VW.actions.saveOptions = function () {
    var name = document.getElementById("f-name").value.trim(), vig = document.getElementById("f-vig"), v = vig && Number(vig.value), no = document.getElementById("f-norib").checked, shuf = document.getElementById("f-shuf"), mix = shuf && shuf.checked;
    VW.closeModal();
    edit(function (s) {
      if (name) s.name = name;
      s.noRibbonRewards = no;
      if (v && v !== s.game.vignette) s.post = null;
      if (v && v !== s.game.vignette) s.game = { vignette: v, stage: "setup", setup: 0, round: 1, phase: 0 };
      if (shuf && !mix) s.abilities = null;
      if (mix && !s.abilities && VW.canShuffle(s.game.vignette)) s.abilities = VW.shuffleAbilities(s.game.vignette);
    });
  };

  // For tokens shuffled at the table, or to fix a mistake.
  VW.actions.changeAbility = function () {
    var s = shown(), v = s.game.vignette;
    VW.openModal(function () {
      return VW.modalHead("Change the ability", VW.vignetteName(v)) + "<p>Shuffled the tokens at the table? Pick the one you drew. The Vignette that had this ability takes the old one.</p>" +
        '<label class="field">Uses the ability of<select id="f-abil">' + VW.vigOptions(VW.abilityOf(s, v), VW.ALL_VIGNETTES - 1) + "</select></label>" +
        '<div class="modal-foot"><button class="btn ink" data-act="closeModal">Cancel</button><button class="btn ink solid" data-act="saveAbility">Save</button></div>';
    });
  };
  VW.actions.saveAbility = function () {
    var n = Number(document.getElementById("f-abil").value);
    VW.closeModal();
    edit(function (s) { VW.setAbility(s, s.game.vignette, n); });
  };

  VW.actions.askUndo = function () {
    var s = shown(), l = s.log[s.log.length - 1];
    VW.openModal(function () {
      return VW.modalHead("Undo last result?") + "<p>" + (l ? esc(VW.vignetteName(l.v)) + ", " + l.result + ". " : "") + "The campaign goes back to just before that. Anything you changed since then is lost, except the name and notes.</p>" +
        '<div class="modal-foot"><button class="btn ink" data-act="closeModal">Cancel</button><button class="btn ink solid" data-act="doUndo">Undo it</button></div>';
    });
  };
  VW.actions.doUndo = function () {
    var s = shown(), u = VW.cleanSave(s.undo);
    u.id = s.id; u.name = s.name; u.notes = s.notes;
    VW.replaceSave(u);
    VW.setCurrent(u.id);
    VW.closeModal();
    VW.save();
    VW.render();
    window.scrollTo(0, 0);
  };
})();
