// Setup tab: one step per page, with Back and Next, plus the rulebook's table layout.
(function () {
  // The five Stacks as small piles: a Key, then Foes, then Threats up to six cards.
  // Uses the Vignette being set up, or Nesting Woods as the example when its card isn't known.
  function stacks(mode, card) {
    var foes = VW.stackFoes(card || VW.CARDS[2]), names = [], out = "", ex = card ? "" : "Example: Vignette 2. ";
    for (var i = 1; i <= 5; i++) {
      var c = ['<i class="k">' + VW.icon("key") + "</i>"], f = foes[i] || [];
      if (mode !== "k") f.forEach(function () { c.push('<i class="f">Foe</i>'); });
      if (f.length) names.push(i);
      if (mode === "t" || mode === "d") while (c.length < 6) c.push("<i></i>");
      out += '<div class="stack"><div class="pile">' + c.join("") + "</div><b>" + i + "</b></div>";
    }
    var where = names.length > 1 ? "Stacks " + names.slice(0, -1).join(", ") + " and " + names[names.length - 1] : "Stack " + names[0];
    return '<figure class="stacks"><div class="stack-row">' + out + "</div><figcaption>" +
      (mode === "k" ? "One Key in each Stack" : mode === "f" ? ex + "Foes go on " + where : mode === "t" ? ex + "Every Stack has six cards" : "Stack 1 ends up on top, Stack 5 at the bottom") + "</figcaption></figure>";
  }

  function art(s) {
    if (!s.art) return "";
    return '<div class="step-art' + (s.wide ? " wide" : "") + '">' + s.art.map(function (a, i) {
      return '<div>' + (!s.nums ? "" : s.tokens && s.tokens[i] ? '<span class="toks num"><i class="adv">' + (i + 2) + "</i></span>" : '<img class="num" src="assets/art/token-' + (i + 1) + '.webp" alt="' + (i + 1) + '">') +
        '<img class="' + a + '" src="assets/art/' + a + '.webp" alt="">' + (s.captions ? "<p>" + s.captions[i] + (s.upgraded[i] ? "<b>Upgraded</b>" : s.basic ? "<small>Basic</small>" : "") + "</p>" : "") + "</div>";
    }).join("") + "</div>";
  }

  // The cards that left and joined the Memory deck in the earlier games of the Campaign.
  function changes(c) {
    function col(title, list) {
      return "<div><h3>" + title + "</h3>" + (list.length ? '<ul class="threats">' + list.map(function (x) { return "<li><b>" + x.n + "</b><span>" + VW.esc(x.name) + (title === "Added" && VW.memText(x.name) ? "<small>" + VW.memText(x.name) + "</small>" : "") + "</span></li>"; }).join("") + "</ul>" : "<p>Nothing yet</p>") + "</div>";
    }
    return '<div class="changes">' + col("Removed", c.removed) + col("Added", c.added) + "</div>";
  }

  // The Actions and tokens as they start the next game, to look at only.
  VW.actions.showActions = function () {
    var s = VW.shownCampaign(), step = VW.setupSteps(s).find(function (x) { return x.id === "actions"; });
    VW.openModal(function () {
      return VW.modalHead("Actions", "In their starting order") + art(Object.assign({}, step, { basic: true })) + VW.upgradeNote("actions") + VW.upgradeNote("tokens") +
        '<div class="modal-foot"><button class="btn ink solid" data-act="closeModal">Close</button></div>';
    });
  };

  // Shared with the post-game setup. extra: controls shown under the steps.
  VW.stepDots = function (steps, i, act) {
    return '<div class="dots">' + steps.map(function (x, k) {
      return '<button data-act="' + act + '" data-i="' + k + '" class="' + (k === i ? "on" : k < i ? "past" : "") + '" aria-label="Step ' + (k + 1) + ": " + VW.esc(x.title) + '"' + (k === i ? ' aria-current="step"' : "") + "><span></span></button>";
    }).join("") + "</div>";
  };
  VW.stepHtml = function (s, i, n, extra) {
    return '<article class="paper step"><p class="count">Step ' + (i + 1) + " of " + n + "</p><h2>" + VW.esc(s.title) + "</h2>" + (s.verse ? '<p class="verse">' + s.verse.map(VW.esc).join("<br>") + "</p>" : "") + art(s) +
      '<ol class="howto">' + s.do.map(function (x) { return "<li>" + VW.fmt(x) + "</li>"; }).join("") + "</ol>" +
      (s.threats ? '<ul class="threats ticks">' + s.threats.map(function (t) {
        return '<li><label><input type="checkbox" data-change="tickThreat" value="' + VW.esc(t[0]) + '"' + ((VW.game().ticks || []).indexOf(t[0]) >= 0 ? " checked" : "") + "><b>" + t[1] + "</b> <span>" + VW.esc(t[0]) + "</span></label></li>";
      }).join("") + "</ul>" : "") +
      (s.ability ? '<p class="ability">' + VW.abilityHtml(s.ability) + "</p>" : "") +
      (s.upgraded && s.upgraded.some(Boolean) ? VW.upgradeNote("actions") : "") + (s.tokens && s.tokens.some(Boolean) ? VW.upgradeNote("tokens") : "") +
      (s.changes ? changes(s.changes) : "") +
      (s.id === "memory" ? '<div class="btn-row"><button class="btn ink" data-act="showDeck">See the cards</button></div>' : "") +
      (s.stacks ? stacks(s.stacks, s.card) : "") + (extra || "") +
      (s.tip ? '<p class="note">' + VW.fmt(s.tip) + "</p>" : "") +
      (s.more ? '<div class="btn-row">' + s.more.map(function (k) { return VW.howtoBtn(k, null, "btn ink"); }).join("") + "</div>" : "") +
      VW.ruleLinks(s.rules) + "</article>";
  };

  VW.views.setup = function () {
    var save = VW.current(), g = VW.game(), steps = VW.setupSteps(save), n = steps.length, i = Math.min(g.setup, n - 1), last = i === n - 1;
    if (save && save.game.stage === "done") return VW.doneHtml(save);
    var end = g.stage === "turn" ? '<a class="btn solid" href="#turn">Back to round ' + g.round + "</a>" : '<button class="btn solid" data-act="startGame">Start round 1</button>';
    return '<div class="page-head"><h1>Setup</h1><button class="btn small" data-act="tableLayout">Table layout</button></div>' + VW.playing() +
      (save && save.post ? '<p class="inforce">You haven\u2019t finished the post-game setup for ' + VW.esc(VW.vignetteName(save.post.v)) + '. <a href="#post">Open it</a></p>' : "") +
      (g.stage !== "turn" && !last ? '<div class="skip"><button class="link" data-act="skipSetup">Skip setup</button></div>' : "") +
      VW.stepDots(steps, i, "setupStep") + VW.stepHtml(steps[i], i, n, save && VW.recordHtml(save, steps[i].record, 0)) +
      '<div class="pager">' + (i ? '<button class="btn" data-act="setupStep" data-i="' + (i - 1) + '">Back</button>' : "<span></span>") +
      (last ? end : '<button class="btn solid" data-act="setupStep" data-i="' + (i + 1) + '">Next</button>') + "</div>";
  };
  VW.actions.setupStep = function (el) { VW.game().setup = Number(el.dataset.i); VW.save(); VW.render(); window.scrollTo(0, 0); };
  VW.actions.tickThreat = function (el) {
    var g = VW.game();
    g.ticks = (g.ticks || []).filter(function (t) { return t !== el.value; });
    if (el.checked) g.ticks.push(el.value);
    VW.save();
  };
  // Straight to round 1. The steps stay readable in the Setup tab during the game.
  VW.actions.skipSetup = function () {
    var s = VW.current();
    if (!s || !s.post) return VW.actions.startGame();
    VW.openModal(function () {
      return VW.modalHead("Skip setup?") + "<p>You haven\u2019t finished the post-game setup for " + VW.esc(VW.vignetteName(s.post.v)) + ". Once round 1 starts, you can\u2019t write down its upgrades any more.</p>" +
        '<div class="modal-foot"><button class="btn ink" data-act="startGame">Skip both</button><a class="btn ink solid" href="#post">Post-game setup</a></div>';
    });
  };
  VW.actions.startGame = function () { var g = VW.game(), s = VW.current(); if (s) s.post = null; g.stage = "turn"; g.setup = 0; g.round = 1; g.phase = 0; g.ticks = []; VW.save(); VW.go("turn"); };
  VW.actions.tableLayout = function () {
    VW.openModal(function () {
      return VW.modalHead("Table layout") + '<div class="table-wrap"><img src="assets/art/table.webp" alt="Table layout from the rulebook: Threat deck and Vignette on the left, Threats in the middle, Keys on the right, Actions below"></div>' +
        '<p class="links">' + VW.pageLink(6, "Setup (p. 6)") + '</p><div class="modal-foot"><button class="btn ink solid" data-act="closeModal">Close</button></div>';
    });
  };
})();
