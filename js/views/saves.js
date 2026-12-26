// Starting, finishing, deleting, backing up and restoring saved games.
(function () {
  var esc = VW.esc;

  // One line under a page title: what is being played.
  VW.playing = function () {
    var s = VW.current();
    if (!s) return "";
    return '<p class="playing">' + esc(VW.vignetteName(s.game.vignette)) + (s.type === "campaign" ? ' <a href="#campaign">' + esc(s.name) + "</a>" : " <span>Single Vignette</span>") + (s.abilities ? "<br>" + VW.abilityText(s) : "") + "</p>";
  };
  VW.abilityHtml = function (a) { return "<b>" + esc(a[0]) + ".</b> " + VW.fmt(a[1]); };
  // The special ability in force and the Portal value, shown during play.
  VW.inForce = function () {
    var s = VW.current(), v = s && s.game.vignette, card = VW.CARDS[v], rule = s && VW.CARDS[VW.abilityOf(s, v) || v];
    return card || rule ? '<p class="inforce">' + (rule ? VW.abilityHtml(rule.ability) : "") + (card ? " <span>Portal: Explore " + VW.icon("explore-up") + " <b>" + card.explore + "</b></span>" : "") + "</p>" : "";
  };

  VW.abilityText = function (s) {
    var v = s.game.vignette, n = VW.abilityOf(s, v);
    return n === v ? "Uses its own ability" : "Uses the ability of " + esc(VW.vignetteName(n));
  };
  VW.shuffleBox = function (on, hidden) {
    return '<label class="check" id="f-shufbox"' + (hidden ? " hidden" : "") + '><input type="checkbox" id="f-shuf"' + (on ? " checked" : "") + "><span>Shuffle the Vignette abilities<small>Vignettes 1 to 19 swap their special rules. The order you play them in stays the same.</small></span></label>";
  };

  // ------------------------------------------------------------------ new games
  function vigOptions(sel, max) {
    var o = "";
    for (var i = 1; i <= max; i++) o += '<option value="' + i + '"' + (i === sel ? " selected" : "") + ">" + esc(VW.vignetteName(i)) + "</option>";
    return o;
  }
  VW.vigOptions = vigOptions;
  function absolutionBox(on) {
    return '<label class="check"><input type="checkbox" id="f-abs" data-change="absToggle"' + (on ? " checked" : "") + "><span>With the Absolution expansion<small>20 Vignettes instead of 5</small></span></label>";
  }
  // Ticking Absolution changes which Vignettes can be picked.
  VW.actions.absToggle = function (el) {
    var sel = document.getElementById("f-vig"), v = Number(sel.value), max = el.checked ? VW.ALL_VIGNETTES : VW.BASE_VIGNETTES;
    sel.innerHTML = vigOptions(Math.min(v, max), max);
    var shuf = document.getElementById("f-shufbox");
    if (shuf) shuf.hidden = !el.checked;
  };
  function val(id) { var e = document.getElementById(id); return e.type === "checkbox" ? e.checked : e.value; }
  function foot(act, label, attrs) {
    return '<div class="modal-foot"><button class="btn ink" data-act="closeModal">Cancel</button><button class="btn ink solid" data-act="' + act + '"' + (attrs || "") + ">" + label + "</button></div>";
  }

  VW.actions.newSingle = function () {
    VW.openModal(function () {
      return VW.modalHead("Play one Vignette") + "<p>No Ribbons and no Campaign, just this game.</p>" +
        '<label class="field">Vignette<select id="f-vig">' + vigOptions(1, VW.BASE_VIGNETTES) + "</select></label>" + absolutionBox(false) +
        VW.ruleLinks(["stand-alone"]) + foot("createSingle", "Set it up");
    });
  };
  function start(save) {
    var s = VW.addSave(save);
    VW.setCurrent(s.id);
    VW.keepStorage();
    VW.closeModal();
    return s;
  }
  VW.actions.createSingle = function () {
    start({ type: "single", absolution: val("f-abs"), game: { vignette: Number(val("f-vig")) } });
    VW.go("setup");
  };

  // from: a finished campaign to follow on from (sets sensible starting values)
  function campaignForm(from) {
    var n = VW.saves().filter(function (s) { return s.type === "campaign"; }).length + 1;
    var won = from && from.status === "won", rib = from ? (won ? Math.max(1, from.startRibbons - 1) : from.startRibbons) : 5, opts = "";
    for (var i = 5; i >= 1; i--) opts += '<option value="' + i + '"' + (i === rib ? " selected" : "") + ">" + i + "</option>";
    return VW.modalHead("New campaign") +
      (won ? '<p class="what">You won your last Campaign, so this one starts with 1 Ribbon fewer and without Ribbon rewards.</p>' : "") +
      '<label class="field">Name<input id="f-name" type="text" maxlength="60" value="Campaign ' + n + '" autocomplete="off"></label>' +
      absolutionBox(from && from.absolution) + VW.shuffleBox(from && from.abilities, !(from && from.absolution)) +
      '<div class="two rib"><label class="field">Ribbons<select id="f-rib">' + opts + "</select></label>" +
      '<label class="field">Start at<select id="f-vig">' + vigOptions(1, from && from.absolution ? VW.ALL_VIGNETTES : VW.BASE_VIGNETTES) + "</select></label></div>" +
      '<label class="check"><input type="checkbox" id="f-norib"' + (won || (from && from.noRibbonRewards) ? " checked" : "") + "><span>Ignore \u201cGain 1 Ribbon\u201d rewards<small>For every Campaign after your first win</small></span></label>" +
      '<p class="hint">Already playing a Campaign? Pick the Vignette and Ribbons you are at, then write down your upgrades in the first setup step.</p>' +
      VW.ruleLinks(["campaign", "difficulty"]) + foot("createCampaign", "Start");
  }
  VW.actions.newCampaign = function (el) {
    var from = el.dataset.from ? VW.saveById(el.dataset.from) : null;
    VW.openModal(function () { return campaignForm(from); });
  };
  VW.actions.createCampaign = function () {
    var v = Number(val("f-vig")), r = Number(val("f-rib"));
    start({ type: "campaign", name: val("f-name").trim(), absolution: val("f-abs"), start: v, ribbons: r, startRibbons: r, noRibbonRewards: val("f-norib"),
      abilities: val("f-abs") && val("f-shuf") && VW.canShuffle(v) ? VW.shuffleAbilities(v) : null, game: { vignette: v } });
    VW.go("campaign");
  };

  VW.actions.openSave = function (el) {
    var s = VW.saveById(el.dataset.id);
    if (!s) return;
    VW.setCurrent(s.id);
    VW.go(VW.placeRoute(s));
  };
  VW.actions.askDelete = function (el) {
    var s = VW.saveById(el.dataset.id);
    if (s) VW.openModal(function () {
      return VW.modalHead("Delete this saved game?") + "<p><b>" + esc(VW.saveTitle(s)) + "</b><br>" + esc(VW.saveSub(s)) + "</p><p>You can\u2019t undo this. Back it up first if you might want it later.</p>" +
        foot("doDelete", "Delete", ' data-id="' + s.id + '"');
    });
  };
  VW.actions.doDelete = function (el) { VW.deleteSave(el.dataset.id); VW.closeModal(); VW.go(VW.route().name === "campaign" ? "campaign" : "home"); };

  // ------------------------------------------------------------------ end of a game
  // Memory picker: what is in the deck now, then the upgrades still in the box, each with its text.
  // The ones that fit the Memory going back come first.
  VW.memPick = function (s) {
    return '<label class="field">Back to the box<select id="f-out" data-change="memOut"><option value="">Nothing</option>' + VW.deck(s).map(function (c) {
      return '<option value="' + esc(c.name) + '">' + esc(c.name) + " (" + c.n + " in the deck)" + "</option>";
    }).join("") + '</select></label><p class="hint" id="f-info" hidden></p><h4>Upgrade added</h4><p class="hint">Combine 3 or more only after you have won a Campaign.</p><div id="f-list">' + inList(s, "", "") + "</div>";
  };
  function inList(s, out, was) {
    var u = VW.upgradesFor(s, out);
    function row(name, text, side, left) {
      return '<label class="pick"><input type="radio" name="f-in" value="' + esc(name) + '"' + (left === 0 ? " disabled" : name === was ? " checked" : "") + "><span>" + (name || "No upgrade") + (left === undefined ? "" : " (" + (left || "none") + " left)") + (text ? "<small>" + text + "</small>" : "") + "</span>" + (side || "") + "</label>";
    }
    function group(label, cards) {
      return cards.length ? "<h5>" + esc(label) + "</h5>" + cards.map(function (c) { return row(c.name, VW.fmt(c.text) + boxedNote(c), combineTag(c), c.left); }).join("") : "";
    }
    return row("", "") + group("Fits " + out, u.fits) + group(u.fits.length ? "Other upgrades" : "All upgrades", u.other) + group("Both copies are in your deck", u.none);
  }
  VW.pickedIn = function () { var r = document.querySelector('[name="f-in"]:checked'); return r ? r.value : ""; };
  VW.actions.memOut = function (el) {
    var c = el.value && VW.memCard(el.value), p = document.getElementById("f-info");
    document.getElementById("f-list").innerHTML = inList(VW.shownCampaign(), el.value, VW.pickedIn());
    p.hidden = !c;
    p.innerHTML = c ? VW.fmt(c.text) + " (Combine " + c.combine + ")" : "";
  };
  function combineTag(c) { return c.combine ? '<i aria-label="Combine value ' + c.combine + '">' + VW.icon("combine") + " " + c.combine + "</i>" : ""; }
  // What a Memory does, for the lists of upgrades. Empty for names the app doesn't know.
  VW.memText = function (name) { var c = VW.memCard(name || ""); return c ? VW.fmt(c.text) : ""; };
  function boxedNote(c) { return c.boxed ? " <em>Boxed: " + c.boxed + ".</em>" : ""; }
  function deckList(cards) {
    return '<ul class="deck">' + cards.map(function (c) {
      return "<li>" + (c.n ? "<b>" + c.n + "</b>" : "") + "<span>" + esc(c.name) + (c.text ? "<small>" + VW.fmt(c.text) + boxedNote(c) + "</small>" : "") + "</span>" + combineTag(c) + "</li>";
    }).join("") + '</ul><div class="modal-foot"><button class="btn ink solid" data-act="closeModal">Close</button></div>';
  }
  // Every card in the Memory deck, with what it does.
  VW.actions.showDeck = function () {
    var s = VW.route().name === "campaign" ? VW.shownCampaign() : VW.current(), camp = s && s.type === "campaign" ? s : null, cards = VW.deck(camp);
    VW.openModal(function () { return VW.modalHead(camp ? "Memory Deck" : "Basic Memories", cards.reduce(function (n, c) { return n + c.n; }, 0) + " cards") + deckList(cards); });
  };
  VW.actions.showUpgrades = function () {
    VW.openModal(function () { return VW.modalHead("Memory Upgrades", "2 copies of each in the game") + deckList(VW.UPGRADES); });
  };

  function box(id, label, small, off) { return '<label class="check' + (off ? " off" : "") + '"><input type="checkbox" id="' + id + '"' + (off ? " disabled" : "") + "><span>" + label + (small ? "<small>" + small + "</small>" : "") + "</span></label>"; }

  // Offers the post-game setup. "Later" leaves it waiting in the Campaign tab.
  function offer(act) {
    return '<div class="modal-foot"><button class="btn ink" data-act="' + act + '">Later</button><button class="btn ink solid" data-act="' + act + '" data-post="1">Post-game setup</button></div>';
  }
  VW.actions.won = function () {
    var s = VW.current(), g = s && s.game;
    if (!s) return;
    if (s.type === "single") return finishSingle(s, "won");
    var last = g.vignette === VW.total(s);
    VW.openModal(function () {
      return VW.modalHead("You escaped", VW.vignetteName(g.vignette) + ", " + VW.rounds(g.round)) +
        '<p class="what">' + (last ? "That was the final Vignette. Save this and the Campaign is won." :
          "Do the post-game setup now? It takes you step by step through your Memory upgrade, any reward and getting ready for " + esc(VW.vignetteName(g.vignette + 1)) + ".") + "</p>" +
        VW.ruleLinks(["after-win"]) + (last ? foot("saveWin", "Win the Campaign") : offer("saveWin"));
    });
  };
  function snapshot(s) { var c = JSON.parse(JSON.stringify(s)); delete c.undo; return c; }
  VW.actions.saveWin = function (el) {
    var s = VW.current(), g = s.game, before = snapshot(s);
    s.log.push({ v: g.vignette, result: "won", round: g.round, date: Date.now(), text: "" });
    if (g.vignette === VW.total(s)) { s.status = "won"; g.stage = "done"; } else {
      s.post = { v: g.vignette, result: "won", step: 0 };
      nextGame(g, g.vignette + 1);
    }
    finish(s, before, el);
  };
  VW.actions.lost = function () {
    var s = VW.current(), g = s && s.game;
    if (!s) return;
    if (s.type === "single") return finishSingle(s, "lost");
    VW.openModal(function () {
      return VW.modalHead("You faded away", VW.vignetteName(g.vignette) + ", " + VW.rounds(g.round)) +
        '<p class="what">You lose 1 Ribbon. ' + (s.ribbons > 1 ? "You will have <b>" + (s.ribbons - 1) + "</b> left, and you play the same Vignette again. Do the post-game setup now?" : "It was your last one, so the Campaign is lost.") + "</p>" +
        VW.ruleLinks(["after-loss", "lose"]) + (s.ribbons > 1 ? offer("saveLoss") : foot("saveLoss", "End the Campaign"));
    });
  };
  VW.actions.saveLoss = function (el) {
    var s = VW.current(), g = s.game, before = snapshot(s);
    s.ribbons = Math.max(0, s.ribbons - 1);
    s.log.push({ v: g.vignette, result: "lost", round: g.round, date: Date.now(), text: "" });
    if (s.ribbons) { s.post = { v: g.vignette, result: "lost", step: 0 }; nextGame(g, g.vignette); } else { s.status = "lost"; g.stage = "done"; }
    finish(s, before, el);
  };
  function nextGame(g, v) { g.vignette = v; g.stage = "setup"; g.setup = 0; g.round = 1; g.phase = 0; g.ticks = []; }
  function finish(s, before, el) { s.undo = before; VW.save(); VW.closeModal(); VW.go(s.post && el.dataset.post ? "post" : "campaign"); window.scrollTo(0, 0); }

  function finishSingle(s, result) { s.result = result; s.game.stage = "done"; VW.save(); VW.render(); window.scrollTo(0, 0); }
  VW.doneHtml = function (s) {
    if (s.type === "campaign") return '<div class="page-head"><h1>' + (s.status === "won" ? "Campaign won" : "Campaign lost") + '</h1></div><div class="btn-row"><a class="btn solid" href="#campaign">Open the campaign</a></div>';
    var won = s.result === "won";
    return '<section class="finished"><img src="assets/art/' + (won ? "card-portal" : "card-archfiend") + '.webp" alt=""><h1>' + (won ? "You escaped" : "You faded away") + "</h1>" +
      "<p>" + esc(VW.vignetteName(s.game.vignette)) + ", " + (won ? "won" : "lost") + " in " + VW.rounds(s.game.round) + ".</p>" +
      '<div class="cover-btns"><button class="btn solid" data-act="replaySingle">Play it again</button><button class="btn" data-act="newSingle">Choose another Vignette</button><button class="btn" data-act="undoSingle">Undo, I\u2019m still playing</button></div></section>';
  };
  VW.actions.replaySingle = function () { var s = VW.current(); s.result = ""; nextGame(s.game, s.game.vignette); VW.save(); VW.go("setup"); };
  VW.actions.undoSingle = function () { var s = VW.current(); s.result = ""; s.game.stage = "turn"; VW.save(); VW.go("turn"); };

  // ------------------------------------------------------------------ backup and restore
  var APP = "veilwraith-companion";
  VW.actions.backup = function (el) {
    var one = el.dataset.id && VW.saveById(el.dataset.id), saves = one ? [one] : VW.saves();
    if (!saves.length) return;
    var d = new Date(), day = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
    var name = "veilwraith-" + (one ? VW.saveTitle(one).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "game" : "all-games") + "-" + day + ".json";
    var text = JSON.stringify({ app: APP, version: 1, exported: d.toISOString(), saves: saves }, null, 1);
    // iPhone and iPad: the share sheet offers Save to Files, AirDrop and so on. Elsewhere: a download.
    var ios = /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), file = null;
    try { file = new File([text], name, { type: "application/json" }); } catch (e) { /* old browser: download */ }
    if (ios && file && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file] }).catch(function (e) { if (e.name !== "AbortError") download(text, name); });
    } else download(text, name);
  };
  function download(text, name) {
    var url = URL.createObjectURL(new Blob([text], { type: "application/json" })), a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    message("Backup made", "The file is called " + name + ". Look for it in your downloads.");
  }
  function message(title, text) {
    VW.openModal(function () { return VW.modalHead(title) + "<p>" + esc(text) + '</p><div class="modal-foot"><button class="btn ink solid" data-act="closeModal">Close</button></div>'; });
  }

  var pending = [];
  VW.actions.restoreFile = function (el) {
    var f = el.files[0];
    el.value = "";
    if (!f) return;
    var bad = function () { message("Can\u2019t restore this file", "It isn\u2019t a Veilwraith backup, or it is damaged. Choose a .json file made with Back up."); };
    if (f.size > 5e6) return bad();
    var r = new FileReader();
    r.onerror = bad;
    r.onload = function () {
      var d = null;
      try { d = JSON.parse(r.result); } catch (e) { /* handled below */ }
      pending = d && d.app === APP && Array.isArray(d.saves) ? d.saves.map(function (s) { return VW.cleanSave(s); }).filter(Boolean) : [];
      if (!pending.length) return bad();
      var clash = pending.filter(function (s) { return VW.saveById(s.id); });
      if (!clash.length) return restore("replace");
      VW.openModal(function () {
        return VW.modalHead(clash.length === 1 ? "You already have this game" : "You already have some of these games") +
          clash.map(function (s) {
            var h = VW.saveById(s.id);
            return '<div class="cmp"><p><b>On this device</b><br>' + esc(VW.saveTitle(h)) + "<br>" + esc(VW.saveSub(h)) + "<br>" + VW.date(h.updated) + "</p><p><b>In the backup</b><br>" + esc(VW.saveTitle(s)) + "<br>" + esc(VW.saveSub(s)) + "<br>" + VW.date(s.updated) + "</p></div>";
          }).join("") +
          '<div class="btn-row"><button class="btn ink solid" data-act="restoreAs" data-how="copy">Keep both</button><button class="btn ink" data-act="restoreAs" data-how="replace">Use the backup</button><button class="btn ink" data-act="closeModal">Cancel</button></div>';
      });
    };
    r.readAsText(f);
  };
  VW.actions.restoreAs = function (el) { restore(el.dataset.how); };
  function restore(how) {
    var names = pending.map(function (s) {
      if (how === "copy" && VW.saveById(s.id)) { s.id = VW.newId(); if (s.name) s.name = s.name.slice(0, 48) + " (backup)"; if (s.undo) s.undo.id = s.id; }
      return VW.saveTitle(VW.addSave(s));
    });
    pending = [];
    VW.render();
    message("Restored", names.join(", ") + (names.length === 1 ? " is" : " are") + " in your saved games.");
  }
})();
