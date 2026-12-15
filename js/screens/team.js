/* Team (#/team): one card per person. Status, note and counts come from the same model as the Dashboard radar. */
(function () {
  var WR = window.WR, ui = WR.ui, esc = ui.esc;
  var WORK_TONE = WR.STATUS_COLORS;
  var WORK_WORD = { FREE: "Free", BUSY: "Busy", OVERLOADED: "Overloaded", STUCK: "Stuck" };

  WR.screens.team = {
    nav: "team",
    crumb: "Team",
    title: function () { return { a: "Your team ", em: "right now", b: "" }; },
    render: function (m) {
      var html = WR.parts.radar(m) + '<div class="tgrid">';
      m.views.forEach(function (v) {
        var top = v.items[0], w = v.work;
        html += '<article class="card tcard"><div class="tcard-head">' + ui.avatar(v.id, 40) +
          '<div class="tcard-who"><h2 class="tcard-name">' + esc(v.name) + '</h2><p class="tcard-role">' + esc(v.role) + "</p></div>" +
          ui.statusChip(v.status, v.tone) + "</div>" +
          '<p class="tcard-note">' + esc(v.note) + "</p>" +
          '<div class="tcard-foot"><span class="tcard-meta"><strong>' + v.openCount + "</strong> open" +
          (WORK_WORD[w.status] ? ' <span class="tcard-work" style="color:' + WORK_TONE[w.status] + '">\u00b7 ' + WORK_WORD[w.status] + "</span>" : "") + "</span>" +
          (top ? '<a class="btn btn-ghost" href="#/item/' + encodeURIComponent(top.id) + '" aria-label="Open ' + esc(v.name) + "\u2019s top item, " + esc(top.id) + '">Open \u2192</a>'
               : '<span class="tcard-none">Nothing open</span>') + "</div></article>";
      });
      return html + "</div>";
    }
  };
})();
