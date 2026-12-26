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
  var modalFn = null, opener = null;
  VW.openModal = function (fn) {
    if (!modalFn) opener = document.activeElement;
    modalFn = fn;
    VW.drawModal(true);
  };
  VW.closeModal = function () {
    if (!modalFn) return;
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
    if (ev.target.closest && ev.target.closest("#modal a[href^='#']")) VW.closeModal();
  }, true);

  VW.modalHead = function (title, sub) {
    return '<div class="modal-head"><div><h3 id="modal-title">' + VW.esc(title) + "</h3>" + (sub ? '<p class="limit">' + VW.esc(sub) + "</p>" : "") +
      '</div><button class="x" data-act="closeModal" aria-label="Close">&times;</button></div>';
  };

  // A pop-up from VW.HOWTO.
  VW.howtoHtml = function (h) {
    return VW.modalHead(h.title, h.limit) +
      (h.art ? '<img class="modal-art ' + h.art + '" src="assets/art/' + h.art + '.webp" alt="">' : "") +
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
