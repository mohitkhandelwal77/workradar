/*
  Person panel: opens from the right over a dim backdrop (full screen on a phone).
  Header stays fixed; only the list scrolls. Items are grouped by stage. Each open item has Reassign, Snooze till 9 am and Open.
  Finished items show only Open. It lives outside the page (#panelRoot) so scrolling the page never moves it.
*/
(function () {
  var WR = window.WR, ui = WR.ui, esc = ui.esc;
  var root = document.getElementById("panelRoot");
  var lastFocus = null, scrollKeep = 0;

  function itemRow(it, m, stage) {
    var r = m.rankById[it.id], done = stage.key === "done", id = esc(it.id);
    var note = done ? (it.doneByMe ? "Marked done by you" : "Finished " + ui.when(it.doneAt)) : r ? r.short : "";
    var html = '<li class="pp-item"><div class="pp-top">' + ui.sourceIcon(it.source, 14) + '<span class="mono pp-id">' + id + "</span>" + (done ? "" : WR.duePill(it, m)) + "</div>" +
      '<p class="pp-title">' + esc(it.title) + "</p>" + (note ? '<p class="pp-note" style="color:' + (r && !done ? r.tone.color : "var(--muted)") + '">' + esc(note) + "</p>" : "") +
      '<div class="pp-actions">';
    if (!done) {
      html += '<button type="button" class="btn btn-ghost btn-small" data-action="reassign-toggle" data-arg="' + id + '" data-key="re-' + id + '" aria-expanded="' + (WR.state.reassign === it.id) + '">Reassign ' + (WR.state.reassign === it.id ? "\u25B4" : "\u25BE") + "</button>" +
        '<button type="button" class="btn btn-ghost btn-small" data-action="snooze-9" data-arg="' + id + '" data-key="sn-' + id + '">Snooze till 9 am</button>';
    }
    html += '<a class="btn btn-ghost btn-small" href="#/item/' + encodeURIComponent(it.id) + '" data-key="op-' + id + '">Open \u2192</a></div>';
    if (!done && WR.state.reassign === it.id) html += WR.parts.peopleList(m, it.id);
    return html + "</li>";
  }

  WR.renderPanel = function (m) {
    var P = WR.state.panel;
    var old = root.querySelector(".pp-list"); if (old) scrollKeep = old.scrollTop;
    if (!P) { root.innerHTML = ""; root.classList.remove("open"); document.body.classList.remove("panel-open"); if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} lastFocus = null; } return; }
    var row = m.board.rows.filter(function (r) { return r.id === P.person; })[0];
    if (!row) { WR.state.panel = null; return WR.renderPanel(m); }
    var wasOpen = root.classList.contains("open"), c = WR.STATUS_COLORS[row.status];
    var stages = WR.STAGES.filter(function (s) { return row.cells[s.key].length && (!P.stage || P.stage === s.key); });
    var stageDef = P.stage ? WR.STAGES.filter(function (s) { return s.key === P.stage; })[0] : null;
    var total = WR.STAGES.reduce(function (n, s) { return n + row.cells[s.key].length; }, 0);

    var html = '<div class="pp-backdrop" data-action="close-panel"></div>' +
      '<aside class="pp' + (wasOpen ? "" : " enter") + '" role="dialog" aria-modal="true" aria-labelledby="ppName">' +
      '<header class="pp-head"><div class="pp-id-row">' + ui.avatar(row.id, 44) + '<div class="pp-who"><h2 class="pp-name" id="ppName">' + esc(row.name) + '</h2><p class="pp-role">' + esc(row.role) + "</p></div>" +
      '<button type="button" class="pp-close" data-action="close-panel" data-key="pp-close" aria-label="Close">\u2715</button></div>' +
      '<div class="pp-meta">' + ui.statusChip(row.status, c) + '<span class="pp-stat"><strong>' + row.count + "</strong> open</span><span class=\"pp-stat\"><strong>" + row.points + "</strong> pts</span></div>" +
      (stageDef ? '<div class="pp-filter">Showing only <strong>' + stageDef.label + '</strong> <button type="button" class="linkbtn" data-action="panel-all" data-key="pp-all">Show all</button></div>' : "") + "</header>" +
      '<div class="pp-list">';
    if (!total) html += '<p class="body-muted pp-empty">Nothing here.</p>';
    stages.forEach(function (s) {
      var items = row.cells[s.key];
      html += '<section class="pp-stage"><h3 class="pp-stage-h"><span class="dot" style="background:' + s.color + '"></span>' + s.label + '<span class="pp-stage-n">' + items.length + '</span></h3><ul class="pp-items">';
      items.forEach(function (it) { html += itemRow(it, m, s); });
      html += "</ul></section>";
    });
    html += "</div></aside>";
    root.innerHTML = html;
    root.classList.add("open"); document.body.classList.add("panel-open");
    var list = root.querySelector(".pp-list"); if (list) list.scrollTop = P.fresh ? 0 : scrollKeep;
    if (P.fresh) { P.fresh = false; var cl = root.querySelector(".pp-close"); if (cl) cl.focus({ preventScroll: true }); }
  };

  // ---- Actions ----
  WR.actions["open-person"] = function (arg, el) {
    var p = String(arg).split("|");
    lastFocus = el || null;
    WR.state.panel = { person: p[0], stage: p[1] || null, fresh: true };
    WR.state.reassign = null;
    WR.refresh();
  };
  WR.actions["close-panel"] = function () { WR.state.panel = null; WR.state.reassign = null; WR.refresh(); };
  WR.actions["panel-all"] = function () { if (WR.state.panel) WR.state.panel.stage = null; WR.refresh(); };
  WR.actions["reassign-toggle"] = function (id) { WR.state.reassign = WR.state.reassign === id ? null : id; WR.refresh(); };
  WR.actions["fyi-toggle"] = function () { WR.state.fyiOpen = !WR.state.fyiOpen; WR.refresh(); };
  WR.actions["assign-to"] = function (arg) {
    var p = String(arg).split("|");
    var person = WORKRADAR_DATA.people.filter(function (x) { return x.id === p[1]; })[0];
    if (!person || person.today === "on leave") return;
    WR.assignItem(p[0], p[1]);
  };
  WR.actions["snooze-9"] = function (id) {
    var item = WR.byIdAll[id]; if (!item) return;
    WR.store.snooze(item, WR.snoozeUntil("tomorrow") - Date.now());
    WR.state.reassign = null;
    WR.refresh();
    ui.toast("Snoozed until tomorrow 9 am \u00b7 " + id, function () { WR.store.unsnooze(id); WR.refresh(); });
  };

  // Esc closes; Tab stays inside the panel
  document.addEventListener("keydown", function (e) {
    if (!WR.state.panel) return;
    if (e.key === "Escape") { e.preventDefault(); WR.actions["close-panel"](); return; }
    if (e.key === "Tab") {
      var f = root.querySelectorAll('button:not([disabled]),a[href]'); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
