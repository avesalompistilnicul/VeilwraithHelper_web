// Setup tab: one step per page, with Back and Next, plus the rulebook's table layout.
(function () {
  // The five Stacks as small piles: K = Key, F = Foe (Nesting Woods as the example), then Threats.
  function stacks(mode) {
    var foe = { 2: 1, 3: 1, 4: 1 }, out = "";
    for (var i = 1; i <= 5; i++) {
      var c = ['<i class="k">' + VW.icon("key") + "</i>"];
      if (mode !== "k" && foe[i]) c.push('<i class="f">Foe</i>');
      if (mode === "t" || mode === "d") while (c.length < 6) c.push("<i></i>");
      out += '<div class="stack"><div class="pile">' + c.join("") + "</div><b>" + i + "</b></div>";
    }
    return '<figure class="stacks' + (mode === "d" ? " done" : "") + '"><div class="stack-row">' + out + "</div><figcaption>" +
      (mode === "k" ? "One Key in each Stack" : mode === "f" ? "Example: Vignette 2 puts Foes on Stacks 2, 3 and 4" :
        mode === "t" ? "Example: Vignette 2, filled up to six cards each" : "Stack 1 ends up on top, Stack 5 at the bottom") + "</figcaption></figure>";
  }

  function art(s) {
    if (!s.art) return "";
    return '<div class="step-art' + (s.wide ? " wide" : "") + '">' + s.art.map(function (a, i) {
      return '<div>' + (s.nums ? '<img class="num" src="assets/art/token-' + (i + 1) + '.webp" alt="' + (i + 1) + '">' : "") +
        '<img class="' + a + '" src="assets/art/' + a + '.webp" alt=""></div>';
    }).join("") + "</div>";
  }

  VW.views.setup = function () {
    var n = VW.SETUP.length, i = Math.min(VW.state.setup, n - 1), s = VW.SETUP[i], last = i === n - 1;
    return '<div class="page-head"><h1>Setup</h1><button class="btn small" data-act="tableLayout">Table layout</button></div>' +
      '<div class="dots">' + VW.SETUP.map(function (x, k) {
        return '<button data-act="setupStep" data-i="' + k + '" class="' + (k === i ? "on" : k < i ? "past" : "") + '" aria-label="Step ' + (k + 1) + ": " + VW.esc(x.title) + '"' + (k === i ? ' aria-current="step"' : "") + "><span></span></button>";
      }).join("") + "</div>" +
      '<article class="paper step"><p class="count">Step ' + (i + 1) + " of " + n + "</p><h2>" + VW.esc(s.title) + "</h2>" + art(s) +
      '<ol class="howto">' + s.do.map(function (x) { return "<li>" + VW.fmt(x) + "</li>"; }).join("") + "</ol>" +
      (s.stacks ? stacks(s.stacks) : "") +
      (s.tip ? '<p class="note">' + VW.fmt(s.tip) + "</p>" : "") +
      (s.more ? '<div class="btn-row">' + s.more.map(function (k) { return VW.howtoBtn(k, null, "btn ink"); }).join("") + "</div>" : "") +
      VW.ruleLinks(s.rules) + "</article>" +
      '<div class="pager">' + (i ? '<button class="btn" data-act="setupStep" data-i="' + (i - 1) + '">Back</button>' : "<span></span>") +
      (last ? '<button class="btn solid" data-act="startGame">Start round 1</button>' : '<button class="btn solid" data-act="setupStep" data-i="' + (i + 1) + '">Next</button>') + "</div>";
  };
  VW.actions.setupStep = function (el) { VW.state.setup = Number(el.dataset.i); VW.save(); VW.render(); window.scrollTo(0, 0); };
  VW.actions.startGame = function () { VW.state = { setup: 0, round: 1, phase: 0 }; VW.save(); VW.go("turn"); };
  VW.actions.tableLayout = function () {
    VW.openModal(function () {
      return VW.modalHead("Table layout") + '<div class="table-wrap"><img src="assets/art/table.webp" alt="Table layout from the rulebook: Threat deck and Vignette on the left, Threats in the middle, Keys on the right, Actions below"></div>' +
        '<p class="links">' + VW.pageLink(6, "Setup (p. 6)") + '</p><div class="modal-foot"><button class="btn ink solid" data-act="closeModal">Close</button></div>';
    });
  };
})();
