// Turn tab: which round and Phase you are in, and what you can do. Every item opens a pop-up.
// The app never plays for you: it only moves when you tap a Phase or Next.
(function () {
  function tile(t) {
    var ico = t.icon === "token" ? '<img class="tok" src="assets/art/power-token.webp" alt="">' : t.icon === "use" ? "" : VW.icon(t.icon);
    var main = '<button class="tile" data-act="howto" data-k="' + t.k + '">' + ico + "<span><b>" + VW.esc(t.name) + "</b><small>" + VW.esc(t.sub) + "</small></span></button>";
    if (!t.sub4) return main;
    return '<div class="use-tile">' + main + '<div class="use-row">' + t.sub4.map(function (s) {
      return '<button data-act="howto" data-k="' + s[0] + '">' + VW.icon(s[2]) + "<span>" + s[1] + "</span></button>";
    }).join("") + "</div></div>";
  }
  function line(x) { return '<li><button data-act="howto" data-k="' + x[0] + '"><span>' + VW.esc(x[1]) + "</span></button></li>"; }

  VW.views.turn = function () {
    var s = VW.state, i = Math.min(s.phase, 4), p = VW.PHASES[i], first = s.round === 1 && i === 0;
    return '<div class="page-head"><h1>Round ' + s.round + '</h1><button class="btn small" data-act="newGame">New game</button></div>' +
      '<div class="phases">' + VW.PHASES.map(function (x, k) {
        return '<button data-act="phase" data-i="' + k + '"' + (k === i ? ' class="on" aria-current="step"' : "") + "><b>" + (k + 1) + "</b><span>" + x.name + "</span></button>";
      }).join("") + "</div>" +
      '<section class="phase"><h2>' + p.name + " Phase</h2><p class=\"lead\">" + VW.esc(p.lead) + "</p>" +
      (p.steps ? '<ol class="steps">' + p.steps.map(line).join("") + "</ol>" : "") +
      (p.tiles ? '<div class="tiles">' + p.tiles.map(tile).join("") + "</div>" : "") +
      (p.when ? '<h3>When this happens</h3><ul class="when">' + p.when.map(line).join("") + "</ul>" : "") + "</section>" +
      '<div class="pager">' + (first ? "<span></span>" : '<button class="btn" data-act="phaseBack">Back</button>') +
      '<button class="btn solid" data-act="phaseNext">' + (i === 4 ? "Start round " + (s.round + 1) : "Next: " + VW.PHASES[i + 1].name) + "</button></div>" +
      '<div class="game-end">' + VW.howtoBtn("won", "I escaped", "btn small") + VW.howtoBtn("lost", "I lost", "btn small") + "</div>";
  };

  function move(round, phase) {
    VW.state.round = round; VW.state.phase = phase; VW.save(); VW.render(); window.scrollTo(0, 0);
  }
  VW.actions.phase = function (el) { move(VW.state.round, Number(el.dataset.i)); };
  VW.actions.phaseNext = function () { var s = VW.state; if (s.phase >= 4) move(s.round + 1, 0); else move(s.round, s.phase + 1); };
  VW.actions.phaseBack = function () { var s = VW.state; if (s.phase > 0) move(s.round, s.phase - 1); else if (s.round > 1) move(s.round - 1, 4); };
  VW.actions.newGame = function () {
    VW.openModal(function () {
      return VW.modalHead("Start a new game?") + "<p>The round counter goes back to 1.</p>" +
        '<div class="btn-row"><button class="btn ink solid" data-act="newGameSetup">Go to setup</button><button class="btn ink" data-act="newGameTurn">Go to round 1</button><button class="btn ink" data-act="closeModal">Cancel</button></div>';
    });
  };
  VW.actions.newGameSetup = function () { VW.closeModal(); VW.state = { setup: 0, round: 1, phase: 0 }; VW.save(); VW.go("setup"); };
  VW.actions.newGameTurn = function () { VW.closeModal(); move(1, 0); };
})();
