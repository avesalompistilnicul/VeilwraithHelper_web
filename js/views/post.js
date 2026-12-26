// Post-game setup: one step per page, offered after each Campaign game. save.post says which game it is for.
(function () {
  VW.views.post = function () {
    var s = VW.current();
    if (!s || !s.post) return '<div class="page-head"><h1>Post-game setup</h1></div><p>There is no finished game to tidy up after.</p><div class="btn-row"><a class="btn solid" href="#campaign">Open the campaign</a></div>';
    var p = s.post, steps = VW.postSteps(s), n = steps.length, i = Math.min(p.step, n - 1), x = steps[i], rec = "";
    (x.record || []).forEach(function (r) {
      if (r === "swaps") {
        var from = s.undo ? Math.min(s.undo.swaps.length, s.swaps.length) : s.swaps.length, mine = s.swaps.slice(from);
        rec += (mine.length ? VW.swapList(mine, true, from) : "") + '<div class="btn-row"><button class="btn ink" data-act="addSwap">' + (mine.length ? "Write down another" : "Write down the upgrade") + '</button><button class="btn ink" data-act="showUpgrades">See the upgrades</button></div>';
      } else rec += VW.campControls[r](s);
    });
    return '<div class="page-head"><h1>Post-game</h1><button class="btn small" data-act="postSkip">Skip</button></div>' +
      '<p class="playing">' + VW.esc(VW.vignetteName(p.v)) + " <em>" + (p.result === "won" ? "Won" : "Lost") + "</em></p>" +
      VW.stepDots(steps, i, "postStep") + VW.stepHtml(x, i, n, rec) +
      '<div class="pager">' + (i ? '<button class="btn" data-act="postStep" data-i="' + (i - 1) + '">Back</button>' : "<span></span>") +
      (i === n - 1 ? '<button class="btn solid" data-act="postDone">Set up Vignette ' + s.game.vignette + "</button>" : '<button class="btn solid" data-act="postStep" data-i="' + (i + 1) + '">Next</button>') + "</div>";
  };
  VW.actions.postStep = function (el) { VW.current().post.step = Number(el.dataset.i); VW.save(); VW.render(); window.scrollTo(0, 0); };
  function leave(to) { VW.current().post = null; VW.save(); VW.go(to); window.scrollTo(0, 0); }
  VW.actions.postDone = function () { leave("setup"); };
  VW.actions.postSkip = function () { leave("campaign"); };
})();
