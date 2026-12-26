// Home: the rulebook cover, and the way into the two guides.
VW.views.home = function () {
  var s = VW.state, started = s.round > 1 || s.phase > 0;
  return '<section class="cover"><img class="cover-logo" src="assets/art/logo.webp" alt="Veilwraith">' +
    '<p class="quote">\u201cHe has gone too far,\u201d The Lady whispers.</p>' +
    '<div class="cover-btns">' +
    (started ? '<a class="btn solid" href="#turn">Continue: round ' + s.round + ", " + VW.PHASES[s.phase].name + " Phase</a>" : "") +
    '<button class="btn' + (started ? "" : " solid") + '" data-act="startSetup">Set up a game</button>' +
    (started ? "" : '<a class="btn" href="#turn">Turn guide</a>') +
    "</div></section>" +
    '<section class="goal"><h2>How to win</h2><ol class="goal-list">' +
    "<li>" + VW.icon("key") + "<span>Collect all <b>5 Keys</b></span></li>" +
    "<li>" + VW.icon("fight") + "<span>Defeat all of the Vignette\u2019s <b>Foes</b></span></li>" +
    "<li>" + VW.icon("portal") + "<span>Defeat the <b>Portal</b> and escape</span></li></ol>" +
    "<p>You lose if you run out of Spirit or draw the Archfiend.</p>" +
    '<div class="btn-row">' + VW.howtoBtn("won", "After a win") + VW.howtoBtn("lost", "After a loss") + "</div></section>";
};
VW.actions.startSetup = function () { VW.state.setup = 0; VW.save(); VW.go("setup"); };
