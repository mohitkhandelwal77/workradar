/* Dashboard: the four tiles. Each tile is one big button: number, trend vs Friday, detail, and a dot grid that fills in on load. */
(function () {
  var WR = window.WR, ui = WR.ui, esc = ui.esc;
  WR.parts = WR.parts || {};

  // goodWhenUp: true when a higher number is good news (Done), false when it is bad news (blocked, alerts)
  function trend(now, was, goodWhenUp) {
    if (was == null) return "";
    var d = now - was;
    if (d === 0) return '<span class="kpi-trend" style="color:var(--faint)">\u2014 same as Friday</span>';
    var good = (d > 0) === goodWhenUp, color = good ? WR.COLORS.green : WR.COLORS.red;
    return '<span class="kpi-trend" style="color:' + color + '">' + (d > 0 ? "\u25B2 " : "\u25BC ") + Math.abs(d) + " vs Friday</span>";
  }

  // 6 x 4 dots; one dot per item, capped at 24
  function dots(n, color) {
    var h = '<span class="kdots" aria-hidden="true">';
    for (var i = 0; i < 24; i++) h += '<span class="kdot' + (i < n ? " on" : "") + '"' + (i < n ? ' style="--i:' + i + ";--c:" + color + '"' : "") + "></span>";
    return h + "</span>";
  }

  function tile(o) {
    return '<a class="kpi' + (o.hot ? " kpi-hot" : "") + '" href="' + o.href + '" data-key="kpi-' + o.key + '">' +
      '<span class="kpi-n" data-count="' + o.n + '">' + o.n + "</span>" +
      '<span class="label kpi-label">' + esc(o.label) + "</span>" +
      o.trend +
      '<span class="kpi-rule"></span>' +
      '<span class="kpi-detail">' + esc(o.detail) + "</span>" +
      (o.avatars ? '<span class="kpi-avs">' + o.avatars + "</span>" : "") +
      dots(o.n, o.color) +
      "</a>";
  }

  WR.parts.kpis = function (m) {
    var F = m.friday || {};
    var answers = m.needs.filter(function (r) { return r.item.owner === m.data.manager; }).length;
    var tiles = [
      { key: "top", label: "Top work today", n: m.topWork, href: "#/feed?tab=top", color: WR.COLORS.blue, trend: trend(m.topWork, F.topWork, false), detail: "scored " + WORKRADAR_PRIORITY.WEIGHTS.topWorkScore + "+ \u00b7 " + m.dueToday + " due today" },
      { key: "needs", label: "Needs you now", n: m.needs.length, href: "#/needs", color: WR.COLORS.lime, trend: trend(m.needs.length, F.needsYou, false), detail: (m.alertOpen ? "1 live alert" : "no live alert") + " \u00b7 " + answers + (answers === 1 ? " answer" : " answers") },
      { key: "blocked", label: "Who is blocked", n: m.blockedCount, href: "#/feed?tab=blocked", hot: true, color: WR.COLORS.red, trend: trend(m.blockedCount, F.blocked, false),
        detail: m.blockedCount ? "longest " + m.longestBlocked + (m.longestBlocked === 1 ? " day" : " days") : "nobody is stuck",
        avatars: m.blockedPeople.map(function (id) { return ui.avatar(id, 24); }).join("") },
      { key: "done", label: "Done since Friday", n: m.doneCount, href: "#/done", color: WR.COLORS.green, trend: trend(m.doneCount, F.done, true), detail: "merged or closed" }
    ];
    return '<section class="kpis" aria-label="Today at a glance">' + tiles.map(tile).join("") + "</section>";
  };
})();
