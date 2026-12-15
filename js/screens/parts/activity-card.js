/* Activity log pieces: what the manager did, where each item is now. Used by the Activity screen and the Dashboard card. */
(function () {
  var WR = window.WR, ui = WR.ui, esc = ui.esc;
  WR.parts = WR.parts || {};
  var IST = 5.5 * 3600 * 1000;
  var KIND = { assign: "Assigned", done: "Done", snooze: "Snoozed", reply: "Reply", wake: "Back", reopen: "Back" };
  var DOT = { assign: WR.COLORS.blue, done: WR.COLORS.green, snooze: WR.COLORS.amber, reply: WR.COLORS.lime, wake: WR.COLORS.blue, reopen: WR.COLORS.blue };

  function istDay(ms) { return Math.floor((ms + IST) / 86400000); }
  // Entries from today (India time), newest first
  WR.activityToday = function () {
    var today = istDay(Date.now());
    return WR.store.logList().filter(function (e) { return istDay(e.t) === today; }).reverse();
  };
  // Where the item is right now, in words
  WR.itemNow = function (id) {
    var it = WR.byIdAll && WR.byIdAll[id];
    if (!it) return "";
    if (it.status === "done") return "Now: done";
    if (WR.store.isHidden(it)) return "Now: snoozed";
    var who = it.owner ? "with " + (it.owner === WORKRADAR_DATA.manager ? "you" : WR.personName(it.owner)) : "with nobody yet";
    var st = { blocked: "blocked", in_progress: "in progress", in_review: "in review", open: "not started" }[it.status] || it.status;
    return "Now: " + who + " \u00b7 " + st;
  };

  function entry(e) {
    var it = WR.byIdAll && WR.byIdAll[e.id], all = WR.store.logList();
    var undo = WR.undoable(e, all) ? '<button type="button" class="act-undo" data-action="undo-log" data-arg="' + e.t + '" data-key="undo-' + e.t + '" aria-label="Undo: ' + esc(e.text) + '">Undo</button>' : "";
    return '<li class="act-row"><span class="act-time">' + esc(ui.clock(e.t)) + '</span><span class="act-dot" style="background:' + (DOT[e.kind] || WR.COLORS.blue) + '" aria-hidden="true"></span>' +
      '<span class="act-body"><span class="act-text">' + esc(e.text) + '</span>' +
      '<a class="act-item" href="#/item/' + encodeURIComponent(e.id) + '"><span class="mono">' + esc(e.id) + '</span> ' + esc(it ? it.title : "") + '</a>' +
      '<span class="act-now">' + esc(WR.itemNow(e.id)) + '</span>' + undo + '</span></li>';
  }
  WR.parts.activityRows = function (list) { return '<ol class="act-list">' + list.map(entry).join("") + "</ol>"; };

  // Dashboard card: the last 3
  WR.parts.activityCard = function () {
    var list = WR.activityToday();
    var h = '<section class="card activity-card" aria-label="What I did today"><div class="card-head"><div><p class="label">What I did today</p></div>' +
      (list.length ? '<a class="see-all" href="#/activity">See all ' + list.length + " \u2192</a>" : "") + "</div>";
    h += list.length ? WR.parts.activityRows(list.slice(0, 3)) : '<p class="dmuted">Nothing yet. When you assign, snooze, finish or reply to something, it shows up here.</p>';
    return h + "</section>";
  };
})();
