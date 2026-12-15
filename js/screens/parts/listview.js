/*
  Shared by All work and Needs you: tabs, the ranked list on the left and the detail panel on the right.
  The panel here is the simple version (Prompt 6). Timeline and the Assign / Mark done / Snooze buttons arrive in Prompt 7.
*/
(function () {
  var WR = window.WR, ui = WR.ui, esc = ui.esc;
  WR.parts = WR.parts || {};

  var TABS = [
    { key: "all", label: "All", test: function () { return true; } },
    { key: "top", label: "Top work", test: function (r) { return r.score >= WORKRADAR_PRIORITY.WEIGHTS.topWorkScore; } },
    { key: "blocked", label: "Blocked", test: function (r, m) { return r.item.status === "blocked" && !WORKRADAR_PRIORITY.waitingForReturn(r.item, m.scenario); } },
    { key: "due", label: "Due today", test: function (r, m) { return r.item.due === m.data.now.slice(0, 10); } },
    { key: "mentions", label: "Mentions me", test: function (r) { return r.item.mentionsManager === true; } }
  ];
  var TAB_KEYS = { all: 1, top: 1, blocked: 1, due: 1, mentions: 1 };

  // Colours on the light panel are the darker set from DESIGN.md
  var ON_LIGHT = { alert: "#B4203F", blocked: "#8A5300", needs: "#4D6B00", info: "#2A4BC4", done: "#05704F" };

  function chipFor(r, it, m) {
    if (it.status === "done") return { text: "DONE", key: "done" };
    var k = r ? r.tone.key : "info";
    if (it.status === "blocked" && WORKRADAR_PRIORITY.waitingForReturn(it, m.scenario)) return { text: "WAITING", key: "blocked" };
    if (k === "alert") return { text: "ALERT", key: "alert" };
    if (k === "blocked") return { text: "BLOCKED", key: "blocked" };
    if (k === "needs") return { text: "NEEDS YOU", key: "needs" };
    if (it.due === m.data.now.slice(0, 10)) return { text: "DUE TODAY", key: "info" };
    if (it.status === "in_review" || it.waitingForReviewSince) return { text: "IN REVIEW", key: "info" };
    return { text: it.status === "in_progress" ? "IN PROGRESS" : "OPEN", key: "info" };
  }

  // The query part of the address that keeps your tab, source and screen while you click around
  function keep(ctx, tab) {
    var q = [];
    if (tab && tab !== "all") q.push("tab=" + tab);
    if (ctx.src) q.push("src=" + encodeURIComponent(ctx.src));
    if (ctx.screen === "needs") q.push("from=needs");
    return q.length ? "?" + q.join("&") : "";
  }

  function row(r, max, ctx, tab, selected) {
    var o = r.item.owner;
    var prefix = o && r.tone.key !== "needs" && r.item.severity !== "critical" ? WR.personName(o) + " \u00b7 " : "";
    return '<a class="frow lrow" data-key="row-' + esc(r.item.id) + '" href="#/item/' + encodeURIComponent(r.item.id) + keep(ctx, tab) + '"' + (selected ? ' aria-current="true"' : "") + ">" +
      (o ? ui.avatar(o, 32) : '<span class="av" style="width:32px;height:32px;font-size:13px;background:' + WR.COLORS.red + '" aria-hidden="true">!</span>') +
      '<span class="frow-text"><span class="frow-title">' + esc(r.item.title) + '</span><span class="frow-why" style="color:' + r.tone.color + '">' + esc(prefix + r.short) + "</span></span>" +
      '<span class="frow-score">' + ui.sourceIcon(r.item.source, 14) + '<span class="sbar" aria-hidden="true"><span style="width:' + Math.round(r.score / max * 100) + "%;background:" + r.tone.color + '"></span></span><span class="snum">' + r.score + "</span></span></a>";
  }

  var SKILL_NAMES = { backend: "Backend", frontend: "Frontend", qa: "QA", devops: "DevOps", design: "Design" };
  var STATE_LIGHT = WR.STATUS_LIGHT;

  function snoozeOptions() {
    return [
      { key: "1h", label: "1 hour", sub: "Back at " + ui.clock(WR.snoozeUntil("1h")) },
      { key: "tomorrow", label: "Tomorrow 9 am", sub: ui.when(WR.snoozeUntil("tomorrow")) },
      { key: "monday", label: "Next Monday", sub: ui.when(WR.snoozeUntil("monday")) }
    ];
  }

  function actions(it, m) {
    var pick = WR.state.pick && WR.state.pick.id === it.id ? WR.state.pick : null;
    var id = esc(it.id);
    var h = '<div class="dactions"><button type="button" class="btn btn-dark" data-action="open-assign" data-arg="' + id + '" data-key="assign-' + id + '" aria-expanded="' + (pick && pick.kind === "assign") + '">Assign</button>' +
      '<button type="button" class="btn btn-dark btn-tick" data-action="mark-done" data-arg="' + id + '" data-key="done-' + id + '"><span class="tick" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3.2 3.2L13 4.8"/></svg></span>Mark done</button>' +
      '<button type="button" class="btn btn-light" data-action="open-snooze" data-arg="' + id + '" data-key="snooze-' + id + '" aria-expanded="' + (pick && pick.kind === "snooze") + '">Snooze</button>' +
      (WR.canReply(it) ? '<button type="button" class="btn btn-light" data-action="open-reply" data-arg="' + id + '" data-key="reply-' + id + '" aria-expanded="' + (WR.state.reply === it.id) + '">Reply</button>' : "") + "</div>";

    if (WR.canReply(it) && WR.state.reply === it.id) {
      h += '<div class="picker replybox" role="group" aria-label="Reply"><p class="label">Your reply</p>' +
        '<p class="picker-note">Suggested wording. Edit it, then copy it into ' + esc(it.source) + '. WorkRadar never sends anything.</p>' +
        '<textarea id="replyText" class="reply-text" rows="5" aria-label="Reply text">' + esc(WR.replyDraft(it)) + '</textarea>' +
        '<div class="dactions"><button type="button" class="btn btn-dark" data-action="reply-copy" data-arg="' + id + '" data-key="reply-copy">Copy reply</button>' +
        '<button type="button" class="btn btn-light" data-action="reply-save" data-arg="' + id + '" data-key="reply-save">Save to my log</button></div></div>';
    }

    if (pick && pick.kind === "assign") {
      h += '<div class="picker" role="group" aria-label="Who should take this?"><p class="label">Assign to</p>' +
        '<p class="picker-note">Currently ' + (it.owner ? esc(WR.personName(it.owner)) : "nobody") + ". Same skill first, then the lightest workload. You decide.</p>";
      // A blocked item stays blocked if you only move it: the fix is on the item it waits for
      var blk = it.status === "blocked" && it.blockedBy && it.blockedBy.type === "item" ? m.byId[it.blockedBy.id] : null;
      if (blk && blk.status !== "done") {
        var bo = blk.owner && m.people[blk.owner], leave = bo && bo.today === "on leave" ? " (on leave)" : "";
        h += '<div class="picker-warn" role="note"><p><strong>Heads up:</strong> ' + esc(it.id) + " is stuck because it waits for <strong>" + esc(blk.id) + "</strong>, owned by " + esc(bo ? bo.name : "nobody") + esc(leave) +
          ". Giving " + esc(it.id) + " to someone else will not unblock it. To free " + esc(it.owner ? WR.personName(it.owner) : "this person") + ", assign " + esc(blk.id) + " instead.</p>" +
          '<button type="button" class="btn btn-dark" data-action="assign-blocker" data-arg="' + esc(blk.id) + '" data-key="assign-blocker">Assign ' + esc(blk.id) + " instead</button></div>";
      }
      WR.candidatesFor(m, it.id).forEach(function (c) {
        var after = STATE_LIGHT[c.statusAfter] || "#4A4F5A", before = STATE_LIGHT[c.status] || "#4A4F5A";
        var askLeave = pick.confirm === c.id;
        h += '<div class="pick-row' + (c.available ? "" : " pick-off") + '">' +
          '<button type="button" class="pick-btn" data-action="pick-person" data-arg="' + id + "|" + esc(c.id) + '" data-key="pp-' + esc(c.id) + '" aria-label="Assign to ' + esc(c.name) + (c.available ? "" : ", on leave") + '">' +
          ui.avatar(c.id, 30) + '<span class="pick-text"><span class="pick-name">' + esc(c.name) + "</span>" +
          '<span class="pick-sub">' + (c.available
            ? (c.fit ? '<span class="fit">Same skill</span>' : esc(SKILL_NAMES[c.skill] || c.role)) + " \u00b7 " + c.count + " open"
            : "On leave today") + "</span></span>" +
          (c.available
            ? '<span class="pick-load"><span class="pick-state">' + (c.status === c.statusAfter ? '<span style="font-weight:500;color:#4A4F5A">stays</span> <span style="color:' + after + '">' + c.statusAfter + '</span>' : '<span style="color:' + before + '">' + c.status + '</span> \u2192 <span style="color:' + after + '">' + c.statusAfter + '</span>') + '</span><span class="pick-eta">ETA ' + esc(c.eta) + "</span></span>"
            : '<span class="pick-load"><span class="pick-state" style="color:#4A4F5A">AWAY</span></span>') + "</button>";
        if (askLeave) {
          h += '<div class="confirm"><p>' + esc(c.name) + ' is on leave today. Assign anyway? They will see it when they are back.</p>' +
            '<div class="dactions"><button type="button" class="btn btn-dark" data-action="assign-confirm" data-arg="' + id + "|" + esc(c.id) + '">Assign anyway</button>' +
            '<button type="button" class="btn btn-light" data-action="cancel-confirm" data-arg="">Cancel</button></div></div>';
        }
        h += "</div>";
      });
      h += "</div>";
    }
    if (pick && pick.kind === "snooze") {
      h += '<div class="picker" role="group" aria-label="Snooze until"><p class="label">Snooze until</p>' +
        '<p class="picker-note">It leaves your lists and comes back then, or earlier if it becomes urgent.</p>';
      snoozeOptions().forEach(function (o) {
        h += '<button type="button" class="pick-btn sopt" data-action="snooze-for" data-arg="' + id + "|" + o.key + '" data-key="sn-' + o.key + '"><span class="pick-text"><span class="pick-name">' + o.label + '</span><span class="pick-sub">' + esc(o.sub) + "</span></span></button>";
      });
      h += "</div>";
    }
    return h;
  }

  function timeline(it) {
    if (!it.timeline || !it.timeline.length) return "";
    var h = '<div class="dtl"><p class="label">Timeline</p><ol class="tl">';
    it.timeline.forEach(function (e) {
      h += '<li><span class="tl-dot" aria-hidden="true"></span><span class="tl-text"><span class="tl-who">' + esc(e.who) + "</span> " + esc(e.text) + '<span class="tl-when">' + esc(ui.when(e.time)) + "</span></span></li>";
    });
    return h + "</ol></div>";
  }

  function panel(m, ctx, listHref) {
    if (!ctx.itemId) {
      return '<aside class="detail detail-empty" aria-label="Item details"><p class="label">Item details</p><h2 class="card-title">Pick an item to see why it ranks here</h2>' +
        '<p class="dmuted">Click any row on the left. You will see its reason in words, its score and the full text.</p></aside>';
    }
    var it = m.byId[ctx.itemId];
    if (!it) {
      return '<aside class="detail" aria-label="Item details"><a class="dback" href="' + listHref + '">\u2190 Back to the list</a>' +
        '<h2 class="card-title">That item doesn\u2019t exist</h2><p class="dmuted">No item has the id ' + esc(ctx.itemId) + ".</p></aside>";
    }
    var r = m.rankById[it.id], c = chipFor(r, it, m);
    var sn = !r && it.status !== "done" ? WR.store.snoozed()[it.id] : null;
    if (sn) c = { text: "SNOOZED", key: "info" };
    var tone = ON_LIGHT[c.key];
    var h = '<aside class="detail" aria-label="Item details"><a class="dback" href="' + listHref + '">\u2190 Back to the list</a>' +
      '<div class="dtop"><span class="dsrc">' + ui.sourceIcon(it.source, 15, "#2A2D35") + '<span class="mono">' + esc(it.id) + "</span> \u00b7 " + esc(it.source) + "</span>" +
      '<span class="dchip" style="--tone:' + tone + '"><span class="dot" style="background:' + tone + '"></span>' + c.text + "</span></div>" +
      '<h2 class="dtitle">' + esc(it.title) + "</h2>" +
      '<div class="downer">' + (it.owner ? ui.avatar(it.owner, 28) + "<span><strong>" + esc(WR.personName(it.owner)) + "</strong>" +
        (it.owner !== "mohit" ? " \u00b7 " + esc(m.people[it.owner].role) : "") + "</span>" : '<span class="av" style="width:28px;height:28px;font-size:12px;background:#B4203F;color:#fff" aria-hidden="true">?</span><span><strong>No owner yet</strong></span>') + "</div>";
    if (it.status === "done") {
      h += '<div class="dwhy"><p class="label">Finished</p><p>' + (it.doneByMe ? "Marked done by you." : "Finished by " + esc(it.owner ? WR.personName(it.owner) : it.raisedBy) + " on " + esc(ui.when(it.doneAt)) + ".") + '</p></div>' +
        '<p class="dtext">' + esc(it.text) + '</p><div class="dactions"><button type="button" class="btn btn-dark" data-action="reopen" data-arg="' + esc(it.id) + '" data-key="undo-' + esc(it.id) + '">Undo, put it back</button><a class="btn btn-light" href="#/done">Open the Done list</a></div>' + timeline(it);
    } else if (sn) {
      h += '<div class="dwhy"><p class="label">Snoozed</p><p>Hidden from your lists until <strong>' + esc(ui.when(sn.until)) + '</strong>, or sooner if it becomes urgent.</p></div>' +
        '<p class="dtext">' + esc(it.text) + '</p><div class="dactions"><button type="button" class="btn btn-dark" data-action="wake" data-arg="' + esc(it.id) + '" data-key="wake-' + esc(it.id) + '">Bring it back now</button></div>' + timeline(it);
    } else {
      h += '<div class="dwhy"><p class="label">Why it ranks here</p><p class="dwhy-main">' + esc(r ? r.reason : "") + "</p>" +
        '<p class="dscore">Score <strong>' + (r ? r.score : 0) + "</strong>" + (r ? " \u00b7 #" + (m.ranked.indexOf(r) + 1) + " of " + m.ranked.length : "") + "</p></div>" +
        '<p class="dtext">' + esc(it.text) + "</p>";
      if (it.status === "blocked" && it.blockedBy) {
        var bp = m.people[WORKRADAR_PRIORITY.blockerPerson(it, m.wById)];
        h += '<p class="dline"><strong>Waiting on</strong> ' + esc((bp ? bp.name + (bp.today === "on leave" ? " (on leave)" : "") : it.blockedBy.id) + (it.blockedBy.type === "item" ? " \u00b7 " + it.blockedBy.id : "") + (WORKRADAR_PRIORITY.waitingForReturn(it, m.scenario) ? " \u00b7 restarts " + m.scenario.relief[it.id] : "")) + "</p>";
      }
      if (it.due) h += '<p class="dline"><strong>Due</strong> ' + esc(ui.when(it.due + "T12:00:00+05:30", true)) + "</p>";
      h += '<p class="dline"><strong>Raised by</strong> ' + esc(it.raisedBy) + "</p>";
      h += actions(it, m) + timeline(it);
    }
    return h + "</aside>";
  }

  // opts: { screen: "feed" | "needs", tabs: true | false, rows: ranked rows to list }
  WR.parts.listview = function (m, ctx, opts) {
    ctx.screen = opts.screen;
    var base = "#/" + opts.screen;
    var rows = opts.rows.filter(function (r) { return !ctx.src || r.item.source === ctx.src; });
    var tab = opts.tabs && TAB_KEYS[ctx.tab] ? ctx.tab : "all";
    var html = "";

    if (ctx.src) {
      html += '<div class="chiprow"><span class="chip chip-src">' + ui.sourceIcon(ctx.src, 14) + esc(ctx.src) +
        ' <a class="chip-x" href="' + base + (tab !== "all" ? "?tab=" + tab : "") + '" aria-label="Remove the ' + esc(ctx.src) + ' filter">&times;</a></span></div>';
    }
    if (opts.tabs) {
      html += '<div class="tabs" role="tablist" aria-label="Filter the list">';
      TABS.forEach(function (t) {
        var n = rows.filter(function (r) { return t.test(r, m); }).length;
        html += '<a class="tab" role="tab" href="' + base + keep({ src: ctx.src }, t.key) + '"' + (t.key === tab ? ' aria-selected="true"' : ' aria-selected="false"') + ">" + t.label + '<span class="tab-n">' + n + "</span></a>";
      });
      html += "</div>";
    }
    var shown = rows.filter(function (r) { return TABS.filter(function (t) { return t.key === tab; })[0].test(r, m); });
    if (opts.tabs && tab !== "all") {
      var tl = TABS.filter(function (t) { return t.key === tab; })[0].label;
      html += '<p class="showing">Showing <strong>' + shown.length + " " + esc(tl.toLowerCase()) + "</strong> of " + rows.length + ' open \u00b7 <a href="' + base + keep({ src: ctx.src }, "all") + '">Show all ' + rows.length + "</a></p>";
    }
    var max = m.ranked.length ? m.ranked[0].score : 1;

    var list;
    if (!shown.length) {
      list = opts.screen === "feed" && !ctx.src && tab === "all" && !opts.rows.length
        ? ui.placeholder("needs", "All clear. Nothing is open right now.", "Every item is done or snoozed.", "#/done", "Open the Done list")
        : opts.screen === "needs" && !ctx.src
        ? ui.placeholder("needs", "All clear. Nothing needs you right now.", "When something needs your answer, it shows up here.", "#/feed", "Open All work")
        : ui.placeholder("search", "Nothing here", ctx.src ? "No " + ctx.src + " items match this tab. Try another tab or remove the filter." : "No items match this tab. Try another one.", base, "Show everything");
    } else {
      list = '<div class="card lcard">' + shown.map(function (r) { return row(r, max, ctx, tab, r.item.id === ctx.itemId); }).join("") + "</div>";
    }
    var listHref = base + keep(ctx, tab);
    return html + '<div class="split' + (ctx.itemId ? " has-item" : "") + '"><div class="split-list">' + list + "</div>" + panel(m, ctx, listHref) + "</div>";
  };
})();
