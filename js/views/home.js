// Home: continue, start something new, and the list of saved games.
VW.views.home = function () {
  var s = VW.current(), all = VW.saves(), g = VW.game();
  var guide = !s && (g.stage === "turn" || g.round > 1 || g.phase > 0);
  return '<section class="cover' + (all.length ? " short" : "") + '"><img class="cover-logo" src="assets/art/logo.webp" alt="Veilwraith">' +
    '<p class="quote">\u201cHe has gone too far,\u201d The Lady whispers.</p><div class="cover-btns">' +
    (s ? '<button class="btn solid" data-act="openSave" data-id="' + s.id + '"><span>Continue<small>' + VW.esc(VW.saveTitle(s)) + "</small></span></button>" :
      guide ? '<a class="btn solid" href="#turn">Continue: round ' + g.round + "</a>" : "") +
    '<button class="btn' + (s || guide ? "" : " solid") + '" data-act="newCampaign">New campaign</button>' +
    '<button class="btn" data-act="newSingle">Play one Vignette</button><button class="btn" data-act="howToWin">How to Win</button></div></section>' +
    '<section class="goal"><h2>Saved games</h2>' +
    (VW.storageOk ? "" : '<p class="warn">This browser isn\u2019t letting the app save. Turn off private browsing, or back up before you close it.</p>') +
    (all.length ? '<ul class="saves">' + all.map(function (x) {
      return '<li><button class="save-main" data-act="openSave" data-id="' + x.id + '"><b>' + VW.esc(VW.saveTitle(x)) + "</b><small>" + VW.esc(VW.saveSub(x)) + "</small><small>" + VW.date(x.updated) + "</small></button>" +
        '<div class="save-btns"><button class="btn small" data-act="backup" data-id="' + x.id + '">Back up</button><button class="btn small" data-act="askDelete" data-id="' + x.id + '">Delete</button></div></li>';
    }).join("") + "</ul>" : "<p>Your campaigns and Vignettes are saved here as you play.</p>") +
    '<div class="btn-row">' + (all.length > 1 ? '<button class="btn small" data-act="backup">Back up all</button>' : "") +
    '<label class="btn small file">Restore a backup<input type="file" accept=".json,application/json" data-change="restoreFile"></label></div>' +
    '<p class="hint">Games are saved in this browser, on this device only. A backup is a file you can keep, or restore on another device.</p></section>';
};
VW.actions.howToWin = function () {
  VW.openModal(function () {
    return VW.modalHead("How to Win") + '<ol class="goal-list">' +
      "<li>" + VW.icon("key") + "<span>Collect all <b>5 Keys</b></span></li>" +
      "<li>" + VW.icon("fight") + "<span>Defeat all of the Vignette\u2019s <b>Foes</b></span></li>" +
      "<li>" + VW.icon("portal") + "<span>Defeat the <b>Portal</b> and escape</span></li></ol>" +
      "<p>You lose if you run out of Spirit or draw the Archfiend.</p>" + VW.ruleLinks(["win", "lose"]) +
      '<div class="modal-foot"><button class="btn ink solid" data-act="closeModal">Close</button></div>';
  });
};
