/*
  Dashboard: "Today's summary".
  Every time the Dashboard opens (once per page visit) the page asks the online helper (api/summary.js) for an AI-written summary.
  Before anything is shown, the page checks it: right shape, at most 5 lines, every item id real. If the AI is slow (8 s),
  fails, or names an item that does not exist, the ready-made summary (js/fallback-summary.js) is shown instead, with a small note.
  The AI only writes the words. The order of items always comes from js/priority.js.
*/
(function () {
  var WR = window.WR, ui = WR.ui, esc = ui.esc;
  WR.parts = WR.parts || {};
  var TIMEOUT = 8000;
  // status: "idle" | "loading" | "ai" | "backup".  why: short reason for the backup (also shown to people as one calm note)
  var S = WR.summary = { status: "idle", lines: [], why: "", runs: 0, run: 0, ctl: null };

  // ---- What the AI is allowed to see: the top items in rule order, plus facts the rules already counted ----
  function blockedOn(it, m) {
    if (!it.blockedBy) return null;
    var bp = m.people[WORKRADAR_PRIORITY.blockerPerson(it, m.wById)], who = bp ? bp.name + (bp.today === "on leave" ? ", on leave" : "") : "";
    return it.blockedBy.type === "item" ? it.blockedBy.id + (who ? " (owner " + who + ")" : "") : who || it.blockedBy.id;
  }
  function payloadFrom(m0) {
    var m = m0.base || m0;
    var items = m.ranked.slice(0, 12).map(function (r) {
      var it = r.item;
      return { id: it.id, source: it.source, title: it.title, text: it.text, owner: it.owner ? WR.personName(it.owner) : null, raisedBy: it.raisedBy,
               status: it.status, due: it.due || null, blockedOn: blockedOn(it, m), why: r.reason, mentionsYou: it.mentionsManager === true };
    });
    var onLeave = m.team.filter(function (p) { return p.today === "on leave"; }).map(function (p) { return p.name; });
    return { items: items, facts: {
      today: "Monday 14 December 2026, 9:00 am", launch: "UPI AutoPay, Thursday 17 December",
      launchTasksDone: m.launch.done, launchTasksTotal: m.launch.total,
      peopleBlocked: m.blockedCount, peopleBlockedNames: m.blockedPeople.map(WR.personName), launchRisk: m.risk.level,
      needsYouCount: m.needs.length, openItems: m.open.length, onLeave: onLeave
    } };
  }

  function backupLines(m) {
    return WR.FALLBACK_SUMMARY.map(function (l) {
      var ids = l.ids.filter(function (id) { return !!m.byId[id]; });   // a chip must point at a real item
      return ids.length ? { text: l.text, ids: ids } : null;
    }).filter(Boolean);
  }

  function paint() {   // redraw just this card, so nothing else on the page jumps
    var el = document.getElementById("summaryCard");
    if (el) el.outerHTML = WR.parts.summary(WR.model({ scenario: WR.state.scenario }), true);
  }

  function useBackup(m, why) {
    S.status = "backup"; S.lines = backupLines(m); S.why = why;
    if (window.console) console.info("[WorkRadar] ready-made summary shown: " + why);
    paint();
  }

  // Ask the helper. force = Regenerate button.
  WR.summaryRun = function (m, force) {
    var token = ++S.run;
    if (S.ctl) S.ctl.abort();
    S.status = "loading"; S.runs++;
    paint();
    if (location.protocol === "file:") { setTimeout(function () { if (token === S.run) useBackup(m, "the online helper is not available when the page is opened from a folder"); }, 250); return; }
    var data = payloadFrom(m), allowed = data.items.map(function (i) { return i.id; });
    var ctl = S.ctl = new AbortController(), timedOut = false;
    var timer = setTimeout(function () { timedOut = true; ctl.abort(); }, TIMEOUT);
    fetch("api/summary", { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctl.signal,
        body: JSON.stringify({ items: data.items, facts: data.facts, regenerate: !!force }) })
      .then(function (res) { if (!res.ok) throw new Error("helper answered " + res.status); return res.json(); })
      .then(function (json) {
        if (token !== S.run) return;
        var v = WR_SUMMARY_CHECK.check(json, allowed);   // the page checks again; it never trusts the helper blindly
        if (!v.ok) return useBackup(m, "the answer did not pass the checks (" + v.reason + ")");
        S.status = "ai"; S.lines = v.lines; S.why = ""; paint();
      })
      .catch(function (e) {
        if (token !== S.run) return;
        useBackup(m, timedOut ? "the AI took longer than 8 seconds" : "the AI helper could not be reached (" + (e && e.message) + ")");
      })
      .then(function () { clearTimeout(timer); });
  };

  WR.actions["summary-regenerate"] = function () { if (S.status !== "loading") WR.summaryRun(WR.model({ scenario: WR.state.scenario }), true); };

  WR.actions["summary-toggle"] = function () { WR.state.sumOpen = !WR.state.sumOpen; paint(); };

  // ---- The banner: one slim line, expands to all lines ----
  WR.parts.summary = function (m, noStart) {
    // First time the Dashboard draws in this visit: start writing, and show the skeleton meanwhile
    if (S.status === "idle" && !noStart) setTimeout(function () { if (S.status === "idle") WR.summaryRun(WR.model({ scenario: WR.state.scenario }), false); }, 0);
    var loading = S.status === "idle" || S.status === "loading";
    var open = !!WR.state.sumOpen && !loading;
    var label = loading ? "Writing\u2026" : S.status === "ai" ? "AI-written" : "Ready-made";
    var tip = S.status === "ai" ? "Written by AI from today\u2019s top items. The order always comes from fixed rules." : "Written by hand from today\u2019s data";
    var lines = loading ? [] : (S.lines.length ? S.lines : backupLines(m)).map(function (l) {
      return { text: l.text, ids: l.ids.filter(function (id) { return !!m.byId[id]; }) };   // ids must point at real items on this page too
    }).filter(function (l) { return l.ids.length; });

    var html = '<section class="card summary banner' + (open ? " open" : "") + '" id="summaryCard" aria-busy="' + loading + '">' +
      '<div class="sum-row"><span class="sum-ic" aria-hidden="true">AI</span><div class="sum-main"><p class="label">Today\u2019s summary <span class="pill' + (S.status === "ai" ? " pill-accent" : "") + '" title="' + esc(tip) + '">' + label + "</span></p>";
    if (loading) html += '<div class="skel" role="status" aria-label="Writing today\u2019s summary"><span style="width:86%"></span></div>';
    else html += '<p class="sum-line">' + esc(lines.length ? lines[0].text : "Nothing to summarise yet.") + "</p>";
    html += '</div><div class="sum-tools"><button type="button" class="btn btn-ghost btn-small" data-action="summary-regenerate" data-key="regen"' + (loading ? " disabled" : "") + ">Regenerate</button>" +
      (loading || lines.length < 2 ? "" : '<button type="button" class="sum-toggle" data-action="summary-toggle" data-key="sum-toggle" aria-expanded="' + open + '">' + (open ? "Show less \u2191" : "Read all " + lines.length + " lines \u2192") + "</button>") + "</div></div>";
    if (open) {
      html += '<ul class="summary-list" aria-live="polite">';
      lines.forEach(function (l) { html += '<li><span class="summary-text">' + esc(l.text) + '</span><span class="summary-chips">' + l.ids.map(ui.idChip).join("") + "</span></li>"; });
      html += "</ul>";
    }
    if (!loading && S.status === "backup") html += '<p class="summary-note">AI summary unavailable. Showing the ready-made one.</p>';
    return html + "</section>";
  };
})();
