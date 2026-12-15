/* Activity (#/activity): what the manager did today, and who got what. Saved in this browser. */
(function () {
  var WR = window.WR, ui = WR.ui, esc = ui.esc;

  WR.screens.activity = {
    nav: "activity",
    crumb: "Activity",
    title: function () { return { a: "What you ", em: "did today", b: "" }; },
    render: function (m) {
      var list = WR.activityToday();
      if (!list.length) return ui.placeholder("activity", "Nothing yet today", "When you assign, snooze, finish or reply to something, each step is written down here.", "#/feed", "Open All work");
      // who got what (assigned today, latest assignment per item)
      var latest = {};
      list.slice().reverse().forEach(function (e) { if (e.kind === "assign") latest[e.id] = e; });
      var byPerson = {};
      Object.keys(latest).forEach(function (id) {
        var it = WR.byIdAll[id]; if (!it || !it.owner) return;
        (byPerson[it.owner] = byPerson[it.owner] || []).push(id);
      });
      var people = Object.keys(byPerson), h = "";
      if (people.length) {
        h += '<section class="card"><div class="card-head"><div><p class="label">Who got what today</p></div></div><ul class="got-list">';
        people.forEach(function (pid) {
          var w = m.workload && m.workload[pid];
          h += '<li class="got-row">' + ui.avatar(pid, 28) + '<span class="got-main"><strong>' + esc(WR.personName(pid)) + "</strong>" +
            (w ? '<span class="got-load"> \u00b7 now ' + w.count + (w.count === 1 ? " item" : " items") + " \u00b7 " + esc(w.status) + "</span>" : "") + "</span>" +
            '<span class="got-items">' + byPerson[pid].map(ui.idChip).join("") + "</span></li>";
        });
        h += "</ul></section>";
      }
      h += '<section class="card"><div class="card-head"><div><p class="label">Newest first</p></div><span class="label">' + list.length + " step" + (list.length === 1 ? "" : "s") + "</span></div>" + WR.parts.activityRows(list) + "</section>";
      var ask = WR.state.resetAsk;
      h += '<section class="card reset-card"><div class="card-head"><div><p class="label">Start over</p></div></div>' +
        '<p class="dmuted">Clears everything you did in this browser (assigns, done, snoozes and this log) and puts the demo back to Monday 9 am.</p>' +
        (ask ? '<div class="dactions"><button type="button" class="btn btn-dark" data-action="reset-confirm" data-key="reset-confirm">Yes, reset everything</button><button type="button" class="btn btn-ghost" data-action="reset-cancel" data-key="reset-cancel">Cancel</button></div>'
             : '<div class="dactions"><button type="button" class="btn btn-ghost" data-action="reset-ask" data-key="reset-ask">Reset my changes</button></div>') + "</section>";
      return h;
    }
  };
})();
