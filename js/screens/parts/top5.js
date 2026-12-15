/* Dashboard: the top 5 of All work, each with its reason in words and a score bar. */
(function () {
  var WR = window.WR, ui = WR.ui, esc = ui.esc;
  WR.parts = WR.parts || {};

  WR.parts.top5 = function (m) {
    var top = m.ranked.slice(0, 5), max = top.length ? top[0].score : 1;
    var html = '<section class="card top5"><div class="card-head"><div><p class="label">All work</p><h2 class="card-title">The top 5, and why</h2></div>' +
      '<a class="see-all" href="#/feed">See all ' + m.open.length + " \u2192</a></div>";
    if (!top.length) return html + '<p class="body-muted">All clear. Nothing needs attention right now.</p></section>';
    top.forEach(function (r) {
      var o = r.item.owner, prefix = o && r.tone.key !== "needs" && r.item.severity !== "critical" ? WR.personName(o) + " \u00b7 " : "";
      html += '<a class="frow" href="#/item/' + encodeURIComponent(r.item.id) + '">' +
        (o ? ui.avatar(o, 32) : '<span class="av" style="width:32px;height:32px;font-size:13px;background:' + WR.COLORS.red + '" aria-hidden="true">!</span>') +
        '<span class="frow-text"><span class="frow-title">' + esc(r.item.title) + '</span><span class="frow-why" style="color:' + r.tone.color + '">' + esc(prefix + r.short) + "</span></span>" +
        '<span class="frow-score"><span class="sbar" aria-hidden="true"><span style="width:' + Math.round(r.score / max * 100) + "%;background:" + r.tone.color + '"></span></span><span class="snum">' + r.score + "</span></span></a>";
    });
    return html + "</section>";
  };
})();
