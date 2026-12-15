/* Dashboard: Team progress board. People down the side, five stages across. Click a person for their panel, a number for that stage only. */
(function () {
  var WR = window.WR, ui = WR.ui, esc = ui.esc;
  WR.parts = WR.parts || {};

  WR.parts.board = function (m) {
    var B = m.board;
    var html = '<section class="card board" aria-label="Team progress"><div class="card-head"><div><p class="label">Team progress</p><h2 class="card-title">Where everyone\u2019s work stands</h2></div></div>' +
      '<div class="bgrid" role="table"><div class="brow bhead" role="row"><span class="bcell-who label" role="columnheader">Person</span>';
    WR.STAGES.forEach(function (s) {
      html += '<span class="bstage" role="columnheader"><span class="label">' + s.label + '</span><span class="bstage-n">' + B.totals[s.key] + "</span></span>";
    });
    html += "</div>";
    B.rows.forEach(function (r) {
      html += '<div class="brow' + (r.stuck ? " stuck" : "") + (r.away ? " away" : "") + '" role="row">' +
        '<button type="button" class="bcell-who" role="rowheader" data-action="open-person" data-arg="' + r.id + '" data-key="bp-' + r.id + '" aria-label="Open ' + esc(r.name) + '\u2019s work">' +
        ui.avatar(r.id, 28) + '<span class="bwho"><span class="bname">' + esc(r.name) + '</span><span class="brole">' + esc(r.away ? "away" : r.role) + "</span></span></button>";
      WR.STAGES.forEach(function (s) {
        var n = r.cells[s.key].length;
        html += '<span class="bcell" role="cell" data-stage="' + esc(s.label) + '">' + (n
          ? '<button type="button" class="bnum" style="--c:' + s.color + '" data-action="open-person" data-arg="' + r.id + "|" + s.key + '" data-key="bn-' + r.id + "-" + s.key + '" aria-label="' + esc(r.name) + ", " + n + " " + s.label.toLowerCase() + '">' + n + "</button>"
          : '<span class="bzero" aria-label="none">\u2013</span>') + "</span>";
      });
      html += "</div>";
    });
    return html + "</div></section>";
  };
})();
