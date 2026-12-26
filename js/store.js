// Saved games. Everything lives in this browser's localStorage and is saved after every change.
// A save is a campaign or a single Vignette. VW.game() is the place in the game being played:
// the current save's, or the plain guide's when nothing is being played.
window.VW = window.VW || {};

(function () {
  var KEY = "veilwraith.v2", OLD = "veilwraith.v1";
  var data;

  // ---- cleaning: every value read from storage or from a backup file passes through here
  function int(v, min, max, def) { v = Number(v); return Number.isInteger(v) ? Math.max(min, Math.min(max, v)) : def; }
  function str(v, max) { return typeof v === "string" ? v.slice(0, max) : ""; }
  function list(v) { return Array.isArray(v) ? v : []; }
  function obj(v) { return v && typeof v === "object" ? v : {}; }
  function time(v) { return int(v, 0, 8e15, Date.now()); }

  function cleanGame(g, max) {
    g = obj(g);
    return { vignette: int(g.vignette, 1, max, 1), stage: ["setup", "turn", "done"].indexOf(g.stage) >= 0 ? g.stage : "setup",
      setup: int(g.setup, 0, 50, 0), round: int(g.round, 1, 9999, 1), phase: int(g.phase, 0, 4, 0),
      // Threats ticked off while building the Threat deck
      ticks: list(g.ticks).slice(0, 30).map(function (t) { return str(t, 40); }).filter(Boolean) };
  }
  function cleanSave(s, isUndo) {
    s = obj(s);
    if (s.type !== "campaign" && s.type !== "single") return null;
    var max = s.absolution ? VW.ALL_VIGNETTES : VW.BASE_VIGNETTES;
    var o = { id: /^[a-z0-9]{4,40}$/.test(str(s.id, 41)) ? s.id : newId(), type: s.type, absolution: !!s.absolution,
      created: time(s.created), updated: time(s.updated), game: cleanGame(s.game, max) };
    if (s.type === "single") {
      o.result = s.result === "won" || s.result === "lost" ? s.result : "";
      return o;
    }
    var a = obj(s.actions), t = list(s.tokens);
    o.name = str(s.name, 60) || "Campaign";
    o.status = s.status === "won" || s.status === "lost" ? s.status : "active";
    o.start = int(s.start, 1, max, 1);
    o.ribbons = int(s.ribbons, 0, 5, 5);
    o.startRibbons = int(s.startRibbons, 1, 5, 5);
    o.noRibbonRewards = !!s.noRibbonRewards;
    o.actions = { explore: !!a.explore, fight: !!a.fight, influence: !!a.influence };
    o.tokens = [!!t[0], !!t[1], !!t[2]];
    o.swaps = list(s.swaps).slice(0, 200).map(function (x) { x = obj(x); return { out: str(x.out, 60), in: str(x.in, 60) }; });
    o.abilities = o.absolution ? cleanAbilities(s.abilities) : null;
    o.notes = str(s.notes, 5000);
    o.log = list(s.log).slice(0, 1000).map(function (x) {
      x = obj(x);
      return { v: int(x.v, 1, max, 1), result: x.result === "won" ? "won" : "lost", round: int(x.round, 1, 9999, 1), date: time(x.date), text: str(x.text, 400) };
    });
    var p = obj(s.post);
    // the finished game whose post-game setup is still to do
    o.post = o.status === "active" && o.game.stage === "setup" && (p.result === "won" || p.result === "lost") ? { v: int(p.v, 1, max, 1), result: p.result, step: int(p.step, 0, 20, 0) } : null;
    o.undo = !isUndo && s.undo ? cleanSave(s.undo, true) : null;
    return o;
  }
  VW.cleanSave = cleanSave;

  // ---- shuffled Vignette abilities (Absolution): abilities[v - 1] is the Vignette whose ability
  // Vignette v uses. Only the first 19 are shuffled; Vignette 20 always keeps its own.
  var SHUFFLED = VW.ALL_VIGNETTES - 1;
  function cleanAbilities(a) {
    a = list(a);
    var seen = {};
    var ok = a.length === SHUFFLED && a.every(function (n) { var good = Number.isInteger(n) && n >= 1 && n <= SHUFFLED && !seen[n]; seen[n] = true; return good; });
    return ok ? a.slice() : null;
  }
  function random(n) { // 0 to n - 1, every number equally likely
    var a = new Uint32Array(1), top = Math.floor(4294967296 / n) * n;
    do crypto.getRandomValues(a); while (a[0] >= top);
    return a[0] % n;
  }
  // from: the first Vignette to shuffle. Earlier ones keep their own ability.
  VW.shuffleAbilities = function (from) {
    var a = [], i, j, t;
    for (i = 1; i <= SHUFFLED; i++) a.push(i);
    for (i = SHUFFLED - 1; i >= from; i--) { j = from - 1 + random(i - from + 2); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  VW.canShuffle = function (v) { return v <= SHUFFLED; };
  // The Vignette whose ability is used in Vignette v, or 0 when nothing is shuffled.
  VW.abilityOf = function (s, v) { return s && s.abilities ? s.abilities[v - 1] || v : 0; };
  // Give Vignette v the ability of Vignette n. The Vignette that had it takes v's old one.
  VW.setAbility = function (s, v, n) {
    var a = s.abilities, k = a.indexOf(n), old = a[v - 1];
    a[k] = old; a[v - 1] = n;
  };

  function newId() {
    var a = new Uint32Array(3);
    crypto.getRandomValues(a);
    return Array.prototype.map.call(a, function (n) { return n.toString(36); }).join("").padStart(8, "0");
  }
  VW.newId = newId;

  function read() {
    var raw = null, old = null;
    try { raw = JSON.parse(localStorage.getItem(KEY)); old = JSON.parse(localStorage.getItem(OLD)); } catch (e) { /* unreadable: start fresh */ }
    raw = obj(raw);
    data = { current: str(raw.current, 40), guide: cleanGame(raw.guide || old, 20), saves: list(raw.saves).map(function (s) { return cleanSave(s); }).filter(Boolean) };
  }
  read();
  // Another tab changed the saves: use the newest version.
  window.addEventListener("storage", function (ev) { if (ev.key === KEY) { read(); VW.render(); } });

  VW.storageOk = true;
  VW.save = function () {
    var s = VW.current();
    if (s) s.updated = Date.now();
    write();
  };
  function write() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); VW.storageOk = true; } catch (e) { VW.storageOk = false; }
  }

  // ---- access
  VW.saves = function () { return data.saves.slice().sort(function (a, b) { return b.updated - a.updated; }); };
  VW.saveById = function (id) { return data.saves.find(function (s) { return s.id === id; }) || null; };
  VW.current = function () { return VW.saveById(data.current); };
  VW.game = function () { var s = VW.current(); return s ? s.game : data.guide; };
  VW.setCurrent = function (id) { data.current = id; write(); };
  VW.addSave = function (s) {
    s = cleanSave(s);
    data.saves = data.saves.filter(function (x) { return x.id !== s.id; });
    data.saves.push(s);
    write();
    return s;
  };
  VW.deleteSave = function (id) {
    data.saves = data.saves.filter(function (s) { return s.id !== id; });
    if (data.current === id) data.current = "";
    write();
  };
  VW.replaceSave = function (s) { data.saves = data.saves.map(function (x) { return x.id === s.id ? s : x; }); write(); };

  // Ask the browser to keep the saves when it cleans up storage (ignored where unsupported).
  VW.keepStorage = function () { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); };

  // ---- words
  VW.total = function (s) { return s.absolution ? VW.ALL_VIGNETTES : VW.BASE_VIGNETTES; };
  VW.rounds = function (n) { return n + (n === 1 ? " round" : " rounds"); };
  VW.date = function (t) { return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); };
  VW.saveTitle = function (s) { return s.type === "campaign" ? s.name : VW.vignetteName(s.game.vignette); };
  VW.placeText = function (g) { return g.stage === "turn" ? "round " + g.round + ", " + VW.PHASES[g.phase].name + " Phase" : "setup"; };
  VW.saveSub = function (s) {
    var g = s.game;
    if (s.type === "single") return "Single Vignette, " + (s.result ? s.result + " in " + VW.rounds(g.round) : VW.placeText(g));
    if (s.status !== "active") return "Campaign " + s.status;
    return (s.post ? "Post-game setup after " + VW.vignetteName(s.post.v) : VW.vignetteName(g.vignette) + ", " + VW.placeText(g)) + ". " + s.ribbons + (s.ribbons === 1 ? " Ribbon" : " Ribbons");
  };
  // Where Continue leads.
  VW.placeRoute = function (s) {
    if (s.type === "campaign" && s.status !== "active") return "campaign";
    if (s.post) return "post";
    return s.game.stage === "setup" ? "setup" : "turn";
  };
})();
