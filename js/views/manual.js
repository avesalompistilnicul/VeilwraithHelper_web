// Rulebook tab: page-by-page viewer with full-text search. Route: #manual/<page>
(function () {
  var zoom = 100, query = "", lastPage = 1;

  function hits() {
    var q = query.trim().toLowerCase();
    if (q.length < 3) return "";
    var out = (window.MANUAL_TEXT || []).map(function (t, i) {
      var at = t.toLowerCase().indexOf(q);
      if (at < 0) return "";
      return '<a class="hit" href="#manual/' + (i + 1) + '"><b>p. ' + (i + 1) + "</b> \u2026" + VW.esc(t.slice(Math.max(0, at - 50), at)) +
        "<mark>" + VW.esc(t.slice(at, at + q.length)) + "</mark>" + VW.esc(t.slice(at + q.length, at + q.length + 70)) + "\u2026</a>";
    }).join("");
    return out || '<p class="none">No page mentions that.</p>';
  }

  VW.views.manual = function (args) {
    var n = VW.BOOK.pages, p = Math.max(1, Math.min(n, parseInt(args[0], 10) || lastPage)), opts = "";
    lastPage = p;
    for (var i = 1; i <= n; i++) opts += "<option value=\"" + i + '"' + (i === p ? " selected" : "") + ">Page " + i + "</option>";
    var back = VW.lastRoute && VW.lastRoute !== "home";
    function go(to, label, txt) { return '<a class="btn small' + (to < 1 || to > n ? " off" : "") + '" href="#manual/' + Math.max(1, Math.min(n, to)) + '" aria-label="' + label + '">' + txt + "</a>"; }
    return '<div class="page-head"><h1>Rulebook</h1>' + (back ? '<a class="btn small" href="#' + VW.esc(VW.lastRoute) + '">Back to ' + VW.navLabel(VW.lastRoute.split("/")[0]) + "</a>" : "") + "</div>" +
      '<input class="search" type="search" placeholder="Search the rulebook" aria-label="Search the rulebook" value="' + VW.esc(query) + '" data-input="manualQuery" autocomplete="off">' +
      '<div id="hits" class="hits">' + hits() + "</div>" +
      '<div class="mnav">' + go(p - 1, "Previous page", "&larr;") + '<select data-change="manualPage" aria-label="Page">' + opts + "</select>" + go(p + 1, "Next page", "&rarr;") +
      '<span class="zoom"><button class="btn small" data-act="zoom" data-d="-50" aria-label="Zoom out">&minus;</button><span id="zoom">' + zoom + '%</span><button class="btn small" data-act="zoom" data-d="50" aria-label="Zoom in">+</button></span></div>' +
      '<div class="page-wrap"><img id="page-img" style="width:' + zoom + '%" src="assets/manual/p' + (p < 10 ? "0" : "") + p + '.webp" alt="Rulebook page ' + p + '"></div>' +
      // the PDF stays on the computer, so the online copy has no link to it
      (/\.github\.io$/.test(location.hostname) ? "" : '<p class="pdf"><a href="' + encodeURI(VW.BOOK.pdf) + '" target="_blank" rel="noopener">Open the original PDF</a></p>');
  };
  VW.actions.manualPage = function (el) { VW.go("manual/" + el.value); };
  VW.actions.manualQuery = function (el) { query = el.value; document.getElementById("hits").innerHTML = hits(); };
  VW.actions.zoom = function (el) {
    zoom = Math.max(100, Math.min(300, zoom + Number(el.dataset.d)));
    document.getElementById("page-img").style.width = zoom + "%";
    document.getElementById("zoom").textContent = zoom + "%";
  };
})();
