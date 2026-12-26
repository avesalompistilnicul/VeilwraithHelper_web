// Rules tab: "easily forgotten" rules, all rules and the glossary, each linking to its rulebook
// page. The "!" button in the top bar opens the forgotten rules and glossary from any screen.
(function () {
  var esc = VW.esc;

  function entry(title, text, page, extra, icon) {
    return '<div class="rule" data-q="' + esc((title + " " + text).replace(/\{[a-z-]+\}/g, "").toLowerCase()) + '"><div class="rule-h"><b>' + (icon ? VW.icon(icon) : "") + esc(title) + "</b>" + VW.pageLink(page) + "</div>" +
      "<p>" + VW.fmt(text) + (extra || "") + "</p></div>";
  }
  function ruleCard(r) { return entry(r.title, r.text, r.page); }

  function forgotten() { return VW.RULES.filter(function (r) { return r.forgotten; }).map(ruleCard).join(""); }

  function search(ph) { return '<input class="search" type="search" placeholder="' + ph + '" aria-label="' + ph + '" data-input="filterRules" autocomplete="off">'; }
  var NONE = '<p class="none" hidden>Nothing matches. Try the search in the Rulebook tab.</p>';

  function all() {
    return search("Find a rule") + VW.RULE_GROUPS.map(function (g) {
      return '<section class="grp"><h3>' + esc(g) + "</h3>" + VW.RULES.filter(function (r) { return r.group === g; }).map(ruleCard).join("") + "</section>";
    }).join("") + NONE;
  }
  function glossary() {
    return search("Find a term") + VW.GLOSSARY.map(function (g) {
      var r = g.rule && VW.ruleById(g.rule);
      return entry(g.term, g.text, g.page, r ? ' <span class="see">See also ' + VW.pageLink(r.page, r.title) + "</span>" : "", g.icon);
    }).join("") + NONE;
  }
  // Hides what doesn't match, in place, so the search box keeps its focus.
  VW.actions.filterRules = function (el) {
    var q = el.value.trim().toLowerCase(), box = el.parentNode, shown = 0;
    box.querySelectorAll(".rule").forEach(function (n) {
      n.hidden = !!q && n.dataset.q.indexOf(q) < 0;
      if (!n.hidden) shown++;
    });
    box.querySelectorAll(".grp").forEach(function (n) { n.hidden = !n.querySelector(".rule:not([hidden])"); });
    box.querySelector(".none").hidden = shown > 0;
  };

  var TABS = { forgotten: ["Easily forgotten", forgotten], all: ["All rules", all], glossary: ["Glossary", glossary] };
  function seg(keys, on, act) {
    return '<div class="seg">' + keys.map(function (k) {
      return '<button data-act="' + act + '" data-t="' + k + '"' + (k === on ? ' class="on" aria-pressed="true"' : "") + ">" + TABS[k][0] + "</button>";
    }).join("") + "</div>";
  }

  VW.views.rules = function (args) {
    var t = TABS[args[0]] ? args[0] : "forgotten";
    return '<div class="page-head"><h1>Rules</h1></div>' + seg(["forgotten", "all", "glossary"], t, "rulesTab") + '<div class="paper rules">' + TABS[t][1]() + "</div>";
  };
  VW.actions.rulesTab = function (el) { VW.go("rules/" + el.dataset.t); };

  var quick = "forgotten";
  function quickHtml() {
    return VW.modalHead(TABS[quick][0] + (quick === "forgotten" ? " rules" : "")) + seg(["forgotten", "glossary"], quick, "quickTab") +
      '<div class="rules">' + TABS[quick][1]() + '</div><div class="modal-foot"><a class="btn ink" href="#rules/all">All rules</a><button class="btn ink solid" data-act="closeModal">Close</button></div>';
  }
  VW.actions.quickRules = function () { VW.openModal(quickHtml); };
  VW.actions.quickTab = function (el) { quick = el.dataset.t; VW.openModal(quickHtml); };
})();
