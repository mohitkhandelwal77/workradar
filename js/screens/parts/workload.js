/* Dashboard: Workload chart. One bar per person: length = workload points, colour = status word. Dashed marks at Busy (9) and Overloaded (20). */
(function () {
  var WR = window.WR, ui = WR.ui, esc = ui.esc;
  WR.parts = WR.parts || {};

  WR.parts.workload = function (m) {
    var rows = m.workloadRows, W = WR.WORKLOAD;
    var max = Math.max(30, Math.ceil(Math.max.apply(null, rows.map(function (r) { return r.points; }).concat([0])) / 5) * 5);
    var pct = function (v) { return Math.min(100, v / max * 100); };
    var html = '<section class="card workload" aria-label="Workload"><div class="card-head"><div><p class="label">Workload</p><h2 class="card-title">Who has room</h2></div></div><div class="wl">';
    rows.forEach(function (r) {
      var c = WR.STATUS_COLORS[r.status];
      html += '<button type="button" class="wrow2" data-action="open-person" data-arg="' + r.id + '" data-key="wl-' + r.id + '" aria-label="' + esc(r.name) + ": " + r.points + " points, " + r.status + '">' +
        '<span class="wl-who">' + ui.avatar(r.id, 24) + '<span class="wl-name">' + esc(r.name) + "</span></span>" +
        '<span class="wl-track" aria-hidden="true"><span class="wl-fill" style="width:' + pct(r.points) + "%;background:" + c + '"></span>' +
        '<span class="wl-mark" style="left:' + pct(W.busyLoad) + '%"></span><span class="wl-mark" style="left:' + pct(W.overLoad) + '%"></span></span>' +
        '<span class="wl-text"><span>' + r.points + " pts \u00b7 " + r.count + (r.count === 1 ? " item" : " items") + ' \u00b7 </span><strong style="color:' + c + '">' + r.status + "</strong></span></button>";
    });
    html += '</div><div class="wl-legend" aria-label="What the colours mean">';
    ["FREE", "BUSY", "OVERLOADED", "STUCK", "AWAY"].forEach(function (k) {
      html += '<span class="wl-key"><span class="dot" style="background:' + WR.STATUS_COLORS[k] + '"></span>' + k + "</span>";
    });
    return html + '</div><p class="rule-note">Busy from ' + W.busyLoad + " points, overloaded from " + W.overLoad + " points or " + W.overCount + " items. Stuck means a blocked item. Points = priority score \u00d7 days of effort \u00f7 10.</p></section>";
  };
})();
