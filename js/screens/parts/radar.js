/* Dashboard: team radar. Three columns read left to right, and a panel for the picked person. */
(function () {
  var WR = window.WR, ui = WR.ui, esc = ui.esc;
  WR.parts = WR.parts || {};

  function personCard(v, picked) {
    var alertCol = v.column === 0;
    return '<button type="button" class="pcard' + (picked ? " on" : "") + (v.status === "BLOCKED" || v.blocking ? " warn" : "") + (v.onLeave ? " away" : "") + '" data-action="pick" data-arg="' + v.id + '" data-key="p-' + v.id + '" aria-pressed="' + picked + '">' +
      '<span class="' + (alertCol ? "pulse" : "") + '">' + ui.avatar(v.id, 36) + "</span>" +
      '<span class="pcard-text"><span class="pcard-name">' + esc(v.name) + '</span><span class="pcard-short">' + esc(v.short) + "</span></span></button>";
  }

  function panel(v, m) {
    var html = '<div class="ppanel" aria-live="polite"><div class="ppanel-head">' + ui.avatar(v.id, 40) +
      '<div class="ppanel-who"><span class="ppanel-name">' + esc(v.name) + '</span><span class="muted">' + esc(v.role) + "</span></div>" +
      ui.statusChip(v.status, v.tone) + "</div>" +
      '<p class="ppanel-note">' + esc(v.note) + "</p>";
    if (v.chain) {
      var plural = v.chain.left.indexOf(" + ") >= 0;
      html += '<div class="chain"><span class="chain-node">' + esc(v.chain.left) + '</span><span class="chain-arrow">' + (plural ? "wait on" : "waits on") + ' \u2192</span><span class="chain-node">' + esc(v.chain.right) + "</span></div>";
    }
    html += '<p class="label">Their open work (' + v.openCount + ")</p>";
    if (!v.items.length) html += '<p class="body-muted">Nothing open.</p>';
    v.items.forEach(function (it) {
      html += '<a class="prow" href="#/item/' + encodeURIComponent(it.id) + '"><span class="mono prow-id">' + esc(it.id) + '</span><span class="prow-title">' + esc(it.title) + '</span><span class="prow-open">Open \u2192</span></a>';
    });
    return html + "</div>";
  }

  WR.parts.radar = function (m) {
    var pick = m.views.filter(function (v) { return v.id === WR.state.radarPick; })[0] ||
      (m.columns[0].people[0] || m.views[0]);
    var bottleneck = m.views.filter(function (v) { return v.blocking >= 2; })[0];
    var line = m.blockedCount + (m.blockedCount === 1 ? " person blocked" : " people blocked") + (m.alertOpen ? ", 1 live alert with no owner" : "") +
      "." + (bottleneck ? " " + bottleneck.name + " is the bottleneck: " + bottleneck.blocking + " people wait on " + bottleneck.name + "." : "");

    var html = '<section class="card radar"><div class="card-head"><div><p class="label">Team radar</p><h2 class="card-title">Who needs what, left to right</h2></div></div>' +
      '<p class="body-muted radar-line">' + esc(line) + "</p><div class=\"radar-cols\">";
    m.columns.forEach(function (c) {
      html += '<div class="rcol" style="--col:' + c.color + '"><div class="rcol-head"><span class="dot" style="background:' + c.color + '"></span>' +
        '<span class="rcol-label">' + c.label + '</span><span class="rcol-count">' + c.people.length + "</span></div>" +
        '<div class="rcol-list">' + (c.people.length ? c.people.map(function (v) { return personCard(v, v.id === pick.id); }).join("") : '<p class="body-muted rcol-empty">Nobody here.</p>') + "</div></div>";
    });
    return html + "</div>" + panel(pick, m) + "</section>";
  };
})();
