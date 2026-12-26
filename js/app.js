// App shell: saved place, hash router, bottom navigation and event dispatch.
// Views register in VW.views (functions returning HTML) and their buttons in VW.actions.
window.VW = window.VW || {};
VW.views = VW.views || {};
VW.actions = VW.actions || {};

(function () {
  var KEY = "veilwraith.v1";
  var NAV = [
    { route: "home", label: "Home", ico: "portal" },
    { route: "setup", label: "Setup", ico: "explore" },
    { route: "turn", label: "Turn", ico: "influence" },
    { route: "rules", label: "Rules", ico: "key" },
    { route: "manual", label: "Rulebook", ico: "memory" },
  ];

  // Only your place in the guides is remembered: setup step, round and Phase.
  VW.state = { setup: 0, round: 1, phase: 0 };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    Object.keys(VW.state).forEach(function (k) { if (Number.isInteger(saved[k]) && saved[k] >= 0) VW.state[k] = saved[k]; });
  } catch (e) { /* storage unavailable: start fresh */ }
  VW.state.round = Math.max(1, VW.state.round);
  VW.save = function () {
    try { localStorage.setItem(KEY, JSON.stringify(VW.state)); } catch (e) { /* keep playing without saving */ }
  };

  VW.route = function () {
    var h = (location.hash || "#home").slice(1).split("/");
    return { name: VW.views[h[0]] ? h[0] : "home", args: h.slice(1) };
  };
  VW.go = function (hash) {
    if (location.hash === "#" + hash) VW.render(); else location.hash = hash;
  };
  VW.render = function () {
    var r = VW.route(), main = document.getElementById("main");
    if (r.name !== "manual") VW.lastRoute = (location.hash || "#home").slice(1);
    main.innerHTML = VW.views[r.name](r.args);
    main.className = "view-" + r.name;
    document.getElementById("nav").innerHTML = NAV.map(function (n) {
      return '<a href="#' + n.route + '"' + (r.name === n.route ? ' class="on" aria-current="page"' : "") + ">" + VW.icon(n.ico) + "<span>" + n.label + "</span></a>";
    }).join("");
  };
  VW.navLabel = function (route) {
    var n = NAV.find(function (x) { return x.route === route; });
    return n ? n.label : "Home";
  };

  function dispatch(ev, attr) {
    var el = ev.target.closest("[" + attr + "]");
    var fn = el && VW.actions[el.getAttribute(attr)];
    if (fn) fn(el, ev);
  }
  document.addEventListener("click", function (ev) { dispatch(ev, "data-act"); });
  document.addEventListener("change", function (ev) { dispatch(ev, "data-change"); });
  document.addEventListener("input", function (ev) { dispatch(ev, "data-input"); });
  window.addEventListener("hashchange", function () { VW.closeModal(); VW.render(); window.scrollTo(0, 0); });
  document.addEventListener("DOMContentLoaded", VW.render);
})();
