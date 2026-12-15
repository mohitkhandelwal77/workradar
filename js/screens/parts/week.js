/* Dashboard: "This week" strip, Mon to Thu, filled from due dates. Thursday is launch day. */
(function () {
  var WR = window.WR, ui = WR.ui, esc = ui.esc;
  WR.parts = WR.parts || {};

  function row(r) {
    var o = r.item.owner;
    return '<a class="wrow" href="#/item/' + encodeURIComponent(r.item.id) + '">' + ui.sourceIcon(r.item.source, 13) +
      '<span class="wrow-title">' + esc(r.item.title) + "</span>" +
      (o ? ui.avatar(o, 20) : '<span class="av" style="width:20px;height:20px;font-size:11px;background:' + WR.COLORS.red + '" aria-hidden="true">!</span>') + "</a>";
  }

  WR.parts.week = function (m) {
    var html = '<section class="week" aria-label="This week"><div class="card-head"><p class="label">This week</p></div><div class="week-grid">';
    m.week.forEach(function (d, i) {
      var tag = d.today ? "today" : d.launchDay ? "launch day" : d.yourAnswer ? "your answer" : "";
      html += '<div class="day' + (d.today ? " day-today" : "") + (d.launchDay ? " day-launch" : "") + '"><div class="day-head"><span class="day-name">' + esc(d.label) + "</span>" +
        (tag ? '<span class="chip chip-small">' + tag + "</span>" : "") + "</div>";
      if (d.launchDay) {
        html += '<a class="wrow wrow-launch" href="#/feed"><span class="dot" style="background:' + WR.COLORS.lime + '"></span><span class="wrow-title">UPI AutoPay ships</span>' + ui.avatar("mohit", 20) + "</a>";
      } else if (!d.items.length) {
        html += '<p class="body-muted day-empty">Nothing due.</p>';
      } else {
        html += d.items.map(row).join("") + (d.more ? '<p class="day-more">+' + d.more + " more</p>" : "");
      }
      html += "</div>";
    });
    return html + "</div></section>";
  };
})();
