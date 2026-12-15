/* Dashboard: "Needs an owner". Only real work nobody owns (a critical alert or a Jira ticket). Chat, newsletters and bot messages are counted, not listed. */
(function () {
  var WR = window.WR, ui = WR.ui, esc = ui.esc;
  WR.parts = WR.parts || {};

  function duePill(it, m) {
    if (!it.due) return "";
    var t = m.data.now.slice(0, 10), d = Math.round((new Date(it.due) - new Date(t)) / 86400000);
    var text = d < 0 ? "Overdue" : d === 0 ? "Due today" : d === 1 ? "Due tomorrow" : "Due " + ui.when(it.due + "T12:00:00+05:30", true);
    var color = d <= 0 ? WR.COLORS.red : d === 1 ? WR.COLORS.amber : WR.COLORS.muted;
    return '<span class="dpill" style="color:' + color + '">' + esc(text) + "</span>";
  }
  WR.duePill = duePill;

  // Shared list of people for Assign / Reassign: same skill first, then lightest load. Away people are greyed and cannot be picked.
  WR.parts.peopleList = function (m, itemId) {
    var html = '<div class="plist" role="group" aria-label="Choose who takes this">';
    WR.candidatesFor(m, itemId).forEach(function (c) {
      html += '<button type="button" class="pl-row' + (c.available ? "" : " off") + '" data-action="assign-to" data-arg="' + esc(itemId) + "|" + esc(c.id) + '" data-key="pl-' + esc(itemId) + "-" + esc(c.id) + '"' + (c.available ? "" : " disabled") + ">" +
        ui.avatar(c.id, 26) + '<span class="pl-name">' + esc(c.name) + "</span>" +
        (c.available
          ? '<span class="pl-sub"><span>' + (c.fit ? "same skill" : "different skill") + ' \u00b7 </span><strong style="color:' + c.tone + '">' + c.statusAfter + " after</strong></span>"
          : '<span class="pl-sub">on leave</span>') + "</button>";
    });
    return html + "</div>";
  };

  WR.parts.owner = function (m) {
    var work = m.noOwner.work, fyi = m.noOwner.fyi;
    var html = '<section class="card owner" aria-label="Needs an owner"><div class="card-head"><div><p class="label">Needs an owner \u00b7 ' + work.length + '</p><h2 class="card-title">Real work nobody owns yet</h2></div></div>';
    if (!work.length) html += '<p class="body-muted owner-empty">Everything real has an owner.</p>';
    work.forEach(function (it) {
      var cands = WR.candidatesFor(m, it.id), sug = cands.filter(function (c) { return c.available; })[0];
      var open = WR.state.reassign === it.id;
      html += '<article class="ocard"><div class="ocard-top">' + ui.sourceIcon(it.source, 14) + '<span class="mono ocard-id">' + esc(it.id) + "</span>" + duePill(it, m) + "</div>" +
        '<h3 class="ocard-title">' + esc(it.title) + "</h3>";
      if (sug) html += '<p class="ocard-sug">Suggested: <strong>' + esc(sug.name) + "</strong> \u00b7 " + (sug.fit ? "same skill" : "lightest load") + ' \u00b7 <span style="color:' + sug.tone + '">' + sug.statusAfter + " after</span></p>";
      html += '<div class="ocard-actions">' + (sug ? '<button type="button" class="btn" data-action="assign-to" data-arg="' + esc(it.id) + "|" + esc(sug.id) + '" data-key="own-' + esc(it.id) + '">Assign to ' + esc(sug.name) + "</button>" : "") +
        '<button type="button" class="btn btn-ghost" data-action="reassign-toggle" data-arg="' + esc(it.id) + '" data-key="else-' + esc(it.id) + '" aria-expanded="' + open + '">Someone else ' + (open ? "\u25B4" : "\u25BE") + "</button></div>";
      if (open) html += WR.parts.peopleList(m, it.id);
      html += "</article>";
    });
    html += '<p class="owner-fyi">' + fyi.length + " more " + (fyi.length === 1 ? "has" : "have") + " no owner but " + (fyi.length === 1 ? "is an FYI message" : "are FYI messages") + ", so " + (fyi.length === 1 ? "it doesn\u2019t" : "they don\u2019t") + " need one. " +
      (fyi.length ? '<button type="button" class="linkbtn" data-action="fyi-toggle" data-key="fyi" aria-expanded="' + !!WR.state.fyiOpen + '">' + (WR.state.fyiOpen ? "Hide them" : "Show them") + "</button>" : "") + "</p>";
    if (WR.state.fyiOpen) {
      html += '<ul class="fyi-list">';
      fyi.forEach(function (it) { html += '<li><a href="#/item/' + encodeURIComponent(it.id) + '">' + ui.sourceIcon(it.source, 13) + '<span class="mono">' + esc(it.id) + '</span><span class="fyi-title">' + esc(it.title) + "</span></a></li>"; });
      html += "</ul>";
    }
    return html + "</section>";
  };
})();
