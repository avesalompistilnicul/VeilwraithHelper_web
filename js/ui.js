// Small helpers shared by all views: text formatting, rule links and pop-ups.
window.VW = window.VW || {};
VW.actions = VW.actions || {};

(function () {
  VW.esc = function (s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  };

  VW.icon = function (name) { return '<img class="ic" src="assets/icons/' + name + '.png" alt="">'; };

  // Data text to HTML: {explore} becomes the game symbol, **x** becomes bold.
  VW.fmt = function (s) {
    return VW.esc(s)
      .replace(/\{([a-z-]+)\}/g, function (m, n) { return VW.icon(n); })
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  };

  // Link to a rulebook page in the built-in viewer.
  VW.pageLink = function (page, label) {
    return '<a class="rl" href="#manual/' + page + '" title="Rulebook, page ' + page + '">' + VW.esc(label || "p. " + page) + "</a>";
  };
  VW.ruleLink = function (id) {
    var r = VW.ruleById(id);
    return r ? VW.pageLink(r.page, r.title + " (p. " + r.page + ")") : "";
  };
  VW.ruleLinks = function (ids) {
    return ids && ids.length ? '<p class="links"><span>In the rulebook</span>' + ids.map(VW.ruleLink).join("") + "</p>" : "";
  };

  // ------------------------------------------------------------------ pop-ups
  // VW.openModal(fn): fn returns the pop-up HTML. The backdrop, Escape or a
  // [data-act=closeModal] button closes it. Focus goes back to the button that opened it.
  // VW.openOver(fn) puts a pop-up on top of the open one: closing it goes back there.
  var modalFn = null, opener = null, under = null;
  VW.openModal = function (fn) {
    if (!modalFn) opener = document.activeElement;
    modalFn = fn;
    under = null;
    VW.drawModal(true);
  };
  VW.openOver = function (fn) {
    if (!modalFn || under) return VW.openModal(fn);
    var u = { fn: modalFn, top: document.querySelector(".modal-box").scrollTop };
    modalFn = fn;
    under = u;
    VW.drawModal(true);
  };
  VW.closeModal = function () {
    if (!modalFn) return;
    if (under) {
      var u = under;
      under = null;
      modalFn = u.fn;
      VW.drawModal(true);
      document.querySelector(".modal-box").scrollTop = u.top;
      return;
    }
    modalFn = null;
    VW.drawModal();
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
    opener = null;
  };
  VW.drawModal = function (fresh) {
    var m = document.getElementById("modal");
    document.body.classList.toggle("modal-open", !!modalFn);
    m.hidden = !modalFn;
    m.innerHTML = modalFn ? '<div class="modal-box paper" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1">' + modalFn() + "</div>" : "";
    if (modalFn && fresh) m.firstChild.focus({ preventScroll: true });
  };
  VW.closeAll = function () { under = null; VW.closeModal(); };
  VW.actions.closeModal = VW.closeModal;
  document.addEventListener("click", function (ev) {
    if (ev.target.id === "modal") VW.closeModal();
  });
  document.addEventListener("keydown", function (ev) {
    if (!modalFn) return;
    if (ev.key === "Escape") return VW.closeModal();
    if (ev.key !== "Tab") return;
    // keep keyboard focus inside the pop-up
    var f = document.querySelectorAll("#modal button, #modal a, #modal input"), a = document.activeElement;
    if (!f.length) return;
    if (ev.shiftKey && (a === f[0] || a.classList.contains("modal-box"))) { ev.preventDefault(); f[f.length - 1].focus(); }
    else if (!ev.shiftKey && a === f[f.length - 1]) { ev.preventDefault(); f[0].focus(); }
  });
  // A rulebook link inside a pop-up closes it before the page changes.
  document.addEventListener("click", function (ev) {
    if (ev.target.closest && ev.target.closest("#modal a[href^='#']")) VW.closeAll();
  }, true);

  VW.modalHead = function (title, sub) {
    return '<div class="modal-head"><div><h3 id="modal-title">' + VW.esc(title) + "</h3>" + (sub ? '<p class="limit">' + VW.esc(sub) + "</p>" : "") +
      '</div><button class="x" data-act="closeModal" aria-label="Close">&times;</button></div>';
  };

  // A picture. Wherever it shows an Action card, a tap opens that card large enough to read.
  var ACTIONS = { "card-explore": "explore", "card-fight": "fight", "card-influence": "influence", "card-hunt": "hunt", "card-assault": "assault", "card-charm": "charm", tilt: "explore", use: "explore" };
  var NAMES = { explore: "Explore", fight: "Fight", influence: "Influence", hunt: "Hunt", assault: "Assault", charm: "Charm" };
  VW.artImg = function (art, cls) {
    var img = function (c) { return '<img' + (c ? ' class="' + c + '"' : "") + ' src="assets/art/' + art + '.webp" alt="">'; }, k = ACTIONS[art];
    return k ? '<button class="card-btn ' + (cls || "") + '" data-act="showCard" data-k="' + k + '" aria-label="Open the ' + NAMES[k] + ' card">' + img("") + "</button>" : img(cls);
  };
  VW.actions.showCard = function (el) {
    var k = el.dataset.k, up = k === "hunt" || k === "assault" || k === "charm";
    VW.openOver(function () {
      return VW.modalHead(NAMES[k], up ? "Upgraded Action" : "Basic Action") + '<img class="big-card" src="assets/art/big-' + k + '.webp" width="716" height="1104" alt="Use: ' +
        { explore: "Explore", hunt: "Explore", fight: "Fight", assault: "Fight", influence: "Influence", charm: "Influence" }[k] + " Action, or Draw 1 Memory. Tilt: Add 1 Power Token." + (up ? " Flip: Add 5 Power Tokens." : "") + '">' +
        '<div class="modal-foot"><button class="btn ink solid" data-act="closeModal">Close</button></div>';
    });
  };

  // A pop-up from VW.HOWTO.
  VW.howtoHtml = function (h) {
    return VW.modalHead(h.title, h.limit) +
      (h.art ? VW.artImg(h.art, "modal-art " + h.art) : "") +
      (h.what ? '<p class="what">' + VW.fmt(h.what) + "</p>" : "") +
      '<ol class="howto">' + h.how.map(function (x) { return "<li>" + VW.fmt(x) + "</li>"; }).join("") + "</ol>" +
      (h.note ? '<p class="note">' + VW.fmt(h.note) + "</p>" : "") +
      (h.links ? '<div class="btn-row">' + h.links.map(function (k) {
        return '<button class="btn ink" data-act="howto" data-k="' + k + '">' + VW.esc(VW.HOWTO[k].title) + "</button>";
      }).join("") + "</div>" : "") +
      VW.ruleLinks(h.rules) +
      '<div class="modal-foot"><button class="btn ink solid" data-act="closeModal">Close</button></div>';
  };
  VW.actions.howto = function (el) {
    var h = VW.HOWTO[el.dataset.k];
    if (h) VW.openModal(function () { return VW.howtoHtml(h); });
  };
  VW.howtoBtn = function (k, label, cls) {
    return '<button class="' + (cls || "btn") + '" data-act="howto" data-k="' + k + '">' + VW.esc(label || VW.HOWTO[k].title) + "</button>";
  };
})();
