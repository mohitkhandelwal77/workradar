/* Dashboard: the what-if card. Pick a change, see what it does to blocked people, launch risk and workload.
   It is a simulation: nothing is assigned or sent. Real assigning happens with the Assign button (Prompt 7). */
(function () {
  var WR = window.WR, ui = WR.ui, esc = ui.esc;
  WR.parts = WR.parts || {};

  function was(a, b, text) { return a !== b ? '<span class="metric-was">' + esc(text) + "</span>" : ""; }
  function names(list) { return list.length ? list.join(", ") : "nobody"; }

  // One or two plain sentences about what the change does
  function explain(m) {
    var p = m.preset, parts = [];
    var restarts = m.views.filter(function (v) { return v.status.indexOf("RESTARTS") === 0; });
    restarts.forEach(function (v) { parts.push(v.name + " can restart " + v.status.replace("RESTARTS ", "").replace(/^./, function (c) { return c; }).toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); }) + "."); });
    if (p === "farhan-out") {
      var f = m.views.filter(function (v) { return v.id === "farhan"; })[0];
      parts.push("Farhan\u2019s " + f.openCount + " open items stall, including the load-test sign-off due today, and the people waiting on him stay stuck.");
    }
    if (p === "skip-phones" && m.tradeoff) parts.push(m.tradeoff);
    if (p === "hand-over" && !m.candidate) parts.push("Pick who takes JI-232 below to see the effect.");
    if (m.alertOpen && p) parts.push("The alert still needs an owner.");
    return parts.join(" ") || "Nothing changes.";
  }

  function candidates(m) {
    var rows = WR.candidatesFor(m, WR.HANDOVER_ITEM);
    var html = '<div class="cands" role="group" aria-label="Who can take Nikhil\u2019s change"><p class="label">Who can take JI-232 (Nikhil\u2019s change)?</p>';
    rows.forEach(function (c) {
      var sel = m.candidate === c.id;
      html += '<button type="button" class="cand' + (sel ? " on" : "") + (c.available ? "" : " away") + '" data-action="candidate" data-arg="' + c.id + '" data-key="cand-' + c.id + '"' + (c.available ? "" : " disabled") + ' aria-pressed="' + sel + '">' +
        ui.avatar(c.id, 32) +
        '<span class="cand-who"><span class="cand-name">' + esc(c.name) + '</span><span class="cand-role">' + esc(c.role) + "</span></span>" +
        '<span class="cand-fit">' + (c.available ? (c.fit ? ui.statusChip("SAME SKILL", WR.COLORS.green) : '<span class="chip chip-small">Different skill</span>') : ui.statusChip("AWAY", WR.COLORS.muted)) + "</span>" +
        (c.available
          ? '<span class="cand-load"><span class="cand-load-n">' + c.count + " open \u00b7 " + c.load + " \u2192 " + c.loadAfter + ' pts</span>' + ui.statusChip(c.status + " \u2192 " + c.statusAfter, c.tone) + "</span>" +
            '<span class="cand-eta">Kavya restarts ' + c.eta + "</span>"
          : '<span class="cand-load"></span><span class="cand-eta"></span>') +
        "</button>";
    });
    return html + "</div>";
  }

  // Compact card: a row of chips, two numbers, one sentence
  WR.parts.whatif = function (m) {
    var base = m.base, on = m.scenarioOn;
    var html = '<section class="card whatif whatif-compact"><div class="wi-head"><div class="wi-title"><span class="pill pill-accent">WHAT IF\u2026</span></div>' +
      '<div class="presets" role="group" aria-label="What-if scenarios">' +
      '<button type="button" class="preset' + (!on ? " on" : "") + '" data-action="reset-whatif" data-key="preset-none" aria-pressed="' + (!on) + '">Today as it is</button>';
    WR.PRESETS.forEach(function (pr) {
      html += '<button type="button" class="preset' + (m.preset === pr.id ? " on" : "") + '" data-action="preset" data-arg="' + pr.id + '" data-key="preset-' + pr.id + '" aria-pressed="' + (m.preset === pr.id) + '" title="' + esc(pr.hint) + '">' + esc(pr.title) + "</button>";
    });
    html += "</div></div>" +
      '<div class="wi-body"><div class="wi-nums">' +
        '<div class="metric"><span class="label">People stuck</span><span class="metric-n">' + m.blockedCount + "</span>" + was(base.blockedCount, m.blockedCount, "was " + base.blockedCount) + "</div>" +
        '<div class="metric"><span class="label">Launch risk</span><span class="metric-n" style="color:' + m.risk.color + '">' + m.risk.level + "</span>" + was(base.risk.level, m.risk.level, "was " + base.risk.level) + "</div>" +
      "</div>" +
      '<p class="body-muted whatif-text">' + esc(on ? explain(m) : "Pick a change to see what it would do. Nothing is assigned or sent. It only shows the effect.") + "</p></div>";
    html += '<p class="rule-note">Launch risk: High when 3 or more people are stuck, Medium for 1 or 2, Low for none. Stuck means a blocked item.</p>';
    if (m.preset === "hand-over") html += candidates(m);
    return html + "</section>";
  };
})();
