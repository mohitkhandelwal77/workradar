/* Dashboard: "Needs you" panel (the light contrast card). Up to 3 cards. */
(function () {
  var WR = window.WR, ui = WR.ui, esc = ui.esc;
  WR.parts = WR.parts || {};

  function tag(r, m) {
    if (r.item.severity === "critical" && !r.item.owner) return { text: "ACT NOW", cls: "t-red" };
    if (r.item.due === m.data.now.slice(0, 10)) return { text: "TODAY", cls: "t-blue" };
    return { text: "ANSWER", cls: "t-lime" };
  }

  // Who sent it? A team member gets their own colour; others get a neutral circle.
  function sender(item) {
    var p = WR.personByName(item.raisedBy);
    if (p) return ui.avatar(p.id, 22) + "<span>" + esc(p.name) + "</span>";
    var isAlert = item.raisedBy === "Monitoring";
    return '<span class="av" style="width:22px;height:22px;font-size:11px;background:' + (isAlert ? WR.COLORS.red : "#E5E7EB") + '" aria-hidden="true">' + (isAlert ? "!" : esc(item.raisedBy.charAt(0))) + "</span><span>" + esc(item.raisedBy) + "</span>";
  }

  WR.parts.needsPanel = function (m) {
    var top = m.needs.slice(0, 3);
    var html = '<section class="contrast needs"><div class="card-head"><p class="label">Needs you \u00b7 ' + m.needs.length + "</p>" +
      (m.needs.length ? '<a class="see-all" href="#/needs">See all ' + m.needs.length + " \u2192</a>" : "") + "</div>";
    if (!top.length) {
      return html + '<div class="needs-empty"><h2 class="card-title">All clear</h2><p>Nothing needs you right now.</p></div></section>';
    }
    top.forEach(function (r) {
      var t = tag(r, m);
      html += '<article class="ncard"><div class="ncard-top"><span class="tag ' + t.cls + '">' + t.text + '</span><span class="mono ncard-id">' + esc(r.item.id) +
        '</span><span class="ncard-from">' + sender(r.item) + "</span></div>" +
        '<h3 class="ncard-title">' + esc(r.item.title) + "</h3>" +
        '<div class="ncard-actions"><a class="btn btn-dark" href="#/item/' + encodeURIComponent(r.item.id) + '">Open</a>' +
        '<button type="button" class="btn btn-light" data-action="snooze" data-arg="' + esc(r.item.id) + '" data-key="snooze-' + esc(r.item.id) + '">Snooze 1 h</button></div></article>';
    });
    return html + "</section>";
  };
})();
