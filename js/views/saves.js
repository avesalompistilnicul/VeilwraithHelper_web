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
      '<p class="hint">Already playing a Campaign? Pick the Vignette and Ribbons you are at, then add your upgrades in the Campaign tab.</p>' +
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
  function memInput(id, label) { return '<label class="field">' + label + '<input id="' + id + '" type="text" maxlength="60" list="mems" autocomplete="off" placeholder="Memory of\u2026"></label>'; }
  VW.memList = function () { return '<datalist id="mems">' + VW.MEMORIES.map(function (m) { return '<option value="' + m + '">'; }).join("") + "</datalist>"; };
  VW.memInput = memInput;

  function box(id, label, small, off) { return '<label class="check' + (off ? " off" : "") + '"><input type="checkbox" id="' + id + '"' + (off ? " disabled" : "") + "><span>" + label + (small ? "<small>" + small + "</small>" : "") + "</span></label>"; }

  VW.actions.won = function () {
    var s = VW.current(), g = s && s.game;
    if (!s) return;
    if (s.type === "single") return finishSingle(s, "won");
    var last = g.vignette === VW.total(s), rule = VW.CARDS[VW.abilityOf(s, g.vignette) || g.vignette];
    var reward = rule && /Defeat:/.test(rule.ability[1]) ? '<p class="ability">' + VW.abilityHtml(rule.ability) + "</p>" : "";
    VW.openModal(function () {
      return VW.modalHead("You escaped", VW.vignetteName(g.vignette) + ", " + VW.rounds(g.round)) +
        (last ? '<p class="what">That was the final Vignette. Save this and the Campaign is won.</p>' :
          '<h4>1. Upgrade a Memory</h4><div class="two">' + memInput("f-out", "Back to the box") + memInput("f-in", "Upgrade added") + "</div>" +
          (rule && rule.extraMemory ? '<p class="hint">' + VW.fmt("**" + rule.ability[0] + ":** one additional Memory") + '</p><div class="two">' + memInput("f-out2", "Back to the box") + memInput("f-in2", "Upgrade added") + "</div>" : "") + VW.memList() +
          '<p class="hint">Same Combine value, or one higher. You can leave this empty and fill it in later.</p>' +
          "<h4>2. Rewards on the Vignette</h4>" + reward +
          box("f-ribbon", "Gain 1 Ribbon", s.noRibbonRewards ? "Ignored in this Campaign" : s.ribbons >= 5 ? "You already have 5" : "", s.noRibbonRewards || s.ribbons >= 5) +
          [["explore", "Explore becomes Hunt"], ["fight", "Fight becomes Assault"], ["influence", "Influence becomes Charm"]].filter(function (a) { return !s.actions[a[0]]; }).map(function (a) { return box("f-" + a[0], a[1]); }).join("") +
          [1, 2, 3].filter(function (n) { return !s.tokens[n - 1]; }).map(function (n) { return box("f-tok" + n, "Token " + n + " becomes a circled " + (n + 1)); }).join("") +
          '<p class="hint">Tick only what the card gives you.</p>') +
        VW.ruleLinks(["after-win", "memory-upgrade", "boxed"]) + foot("saveWin", last ? "Win the Campaign" : "Save and go on");
    });
  };
  function snapshot(s) { var c = JSON.parse(JSON.stringify(s)); delete c.undo; return c; }
  VW.actions.saveWin = function () {
    var s = VW.current(), g = s.game, before = snapshot(s), got = [];
    function on(id) { var e = document.getElementById(id); return !!e && e.checked; }
    if (g.vignette === VW.total(s)) { s.status = "won"; g.stage = "done"; } else {
      ["", "2"].forEach(function (n) {
        if (!document.getElementById("f-out" + n)) return;
        var o = val("f-out" + n).trim(), i = val("f-in" + n).trim();
        if (o || i) { s.swaps.push({ out: o, in: i }); got.push(o && i ? o + " became " + i : i ? "added " + i : "removed " + o); }
      });
      if (on("f-ribbon")) { s.ribbons = Math.min(5, s.ribbons + 1); got.push("gained 1 Ribbon"); }
      [["explore", "Hunt"], ["fight", "Assault"], ["influence", "Charm"]].forEach(function (a) { if (on("f-" + a[0])) { s.actions[a[0]] = true; got.push("upgraded to " + a[1]); } });
      [1, 2, 3].forEach(function (n) { if (on("f-tok" + n)) { s.tokens[n - 1] = true; got.push("upgraded token " + n); } });
    }
    s.log.push({ v: g.vignette, result: "won", round: g.round, date: Date.now(), text: got.join(", ") });
    if (s.status === "active") nextGame(g, g.vignette + 1);
    finish(s, before);
  };
  VW.actions.lost = function () {
    var s = VW.current(), g = s && s.game;
    if (!s) return;
    if (s.type === "single") return finishSingle(s, "lost");
    VW.openModal(function () {
      return VW.modalHead("You faded away", VW.vignetteName(g.vignette) + ", " + VW.rounds(g.round)) +
        '<p class="what">You lose 1 Ribbon. ' + (s.ribbons > 1 ? "You will have <b>" + (s.ribbons - 1) + "</b> left, and you play the same Vignette again." : "It was your last one, so the Campaign is lost.") + "</p>" +
        VW.ruleLinks(["after-loss", "lose"]) + foot("saveLoss", s.ribbons > 1 ? "Lose 1 Ribbon" : "End the Campaign");
    });
  };
  VW.actions.saveLoss = function () {
    var s = VW.current(), g = s.game, before = snapshot(s);
    s.ribbons = Math.max(0, s.ribbons - 1);
    s.log.push({ v: g.vignette, result: "lost", round: g.round, date: Date.now(), text: "" });
    if (s.ribbons) nextGame(g, g.vignette); else { s.status = "lost"; g.stage = "done"; }
    finish(s, before);
  };
  function nextGame(g, v) { g.vignette = v; g.stage = "setup"; g.setup = 0; g.round = 1; g.phase = 0; }
  function finish(s, before) { s.undo = before; VW.save(); VW.closeModal(); VW.go("campaign"); window.scrollTo(0, 0); }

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
