/*
  WorkRadar priority rules.

  Fixed rules decide the order. The AI never does. Every open item gets points from the rules
  below, and every rule that fires adds a short reason in words, e.g.
  "High severity · Blocked 2 days · Nikhil is on leave".

  To change how important something is, change a number in WEIGHTS. Nothing else needs to change.

  Used like this:
    var ranked = WORKRADAR_PRIORITY.rankItems(WORKRADAR_DATA);
    ranked[0] -> { item, score, reasons: [...], reason: "Critical · Production alert" }
*/
(function () {
  var DAY = 24 * 60 * 60 * 1000;
  var HOUR = 60 * 60 * 1000;

  // ---- The numbers you can change ----
  var WEIGHTS = {
    severityCritical: 45,
    severityHigh: 20,
    severityMedium: 8,        // no label shown, just a small nudge
    productionAlert: 40,      // raised by monitoring: live customers may be affected
    blockedBase: 10,          // someone is stuck (was 25: a block that holds up nothing due today is not the top job)
    blockedPerDay: 5,         // for each full day stuck... (was 10)
    blockedMaxDays: 3,        // ...counted up to this many days
    blockedDueToday: 35,      // the stuck work is due today or overdue, or finishing this item frees work due today
    blockerOnLeave: 15,       // the person we wait on is on leave
    overdue: 35,
    dueToday: 25,
    dueTomorrow: 8,
    mentionsManager: 15,
    needsYourAnswer: 10,      // you own it and it mentions you
    reviewOver24h: 18,
    reviewOver48h: 25,
    unblocksSomeone: 15,      // finishing this frees another blocked item
    noOwner: 5,               // medium or high items nobody owns
    agePerDay: 1,             // small nudge for older items...
    ageMaxDays: 5,            // ...up to this many days (only if the item already scored)
    waitingForReturn: 10,     // what-if: blocked only until someone returns, so it is not urgent today
    topWorkScore: 45          // an item scoring this much or more counts as "Top work today"
  };

  function dayNumber(dateText) {
    // "2026-12-14" -> whole days, so two dates can be compared without clock problems
    var p = dateText.slice(0, 10).split("-");
    return Date.UTC(+p[0], +p[1] - 1, +p[2]) / DAY;
  }

  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }

  // Which items are being waited on by other open, blocked items? -> { "GH-94": [item JI-240] }
  function findBlockers(items) {
    var map = {};
    items.forEach(function (it) {
      if (it.status === "blocked" && it.blockedBy && it.blockedBy.type === "item") {
        (map[it.blockedBy.id] = map[it.blockedBy.id] || []).push(it);
      }
    });
    return map;
  }

  // What-if: is this blocked item only waiting for a known date? scenario = { relief: { "JI-231": "Wed" } }
  function waitingForReturn(item, scenario) {
    return !!(scenario && scenario.relief && item.status === "blocked" && scenario.relief[item.id]);
  }

  // Who is a blocked item really waiting on? A person, or whoever owns the item it waits on.
  function blockerPerson(item, byId) {
    if (!item.blockedBy) return null;
    if (item.blockedBy.type === "person") return item.blockedBy.id;
    var other = byId && byId[item.blockedBy.id];
    return other ? other.owner : null;
  }

  function blockedDays(item, now) {
    if (!item.blockedSince) return 0;
    return Math.max(Math.floor((now - new Date(item.blockedSince)) / DAY), 0);
  }

  function scoreItem(item, ctx) {
    var W = WEIGHTS, now = ctx.now, score = 0, reasons = [];
    function add(points, label) { score += points; if (label) reasons.push(label); }

    if (item.status === "done") return { score: 0, reasons: [], reason: "Done" };

    // Severity
    if (item.severity === "critical") add(W.severityCritical, "Critical");
    else if (item.severity === "high") add(W.severityHigh, "High severity");
    else if (item.severity === "medium") add(W.severityMedium, "");

    // Production alert
    if (item.raisedBy === "Monitoring") add(W.productionAlert, "Production alert");

    // Blocked, and for how long
    if (waitingForReturn(item, ctx.scenario)) {
      var by = ctx.scenario.by && ctx.scenario.by[item.id];
      add(W.waitingForReturn, by ? "Waiting for " + by + ", ready " + ctx.scenario.relief[item.id] : "Waiting till " + ctx.scenario.relief[item.id]);
    } else if (item.status === "blocked") {
      var days = blockedDays(item, now);
      add(W.blockedBase + W.blockedPerDay * Math.min(days, W.blockedMaxDays),
          days === 0 ? "Blocked today" : "Blocked " + plural(days, "day"));
      var who = ctx.people[blockerPerson(item, ctx.byId)];
      if (who && who.today === "on leave") add(W.blockerOnLeave, who.name + " is on leave");
      if (item.due && dayNumber(item.due) <= dayNumber(ctx.todayText)) add(W.blockedDueToday, "Stuck work is due today");
    }

    // Due date
    if (item.due) {
      var left = dayNumber(item.due) - dayNumber(ctx.todayText);
      if (left < 0) add(W.overdue, "Overdue");
      else if (left === 0) add(W.dueToday, "Due today");
      else if (left === 1) add(W.dueTomorrow, "Due tomorrow");
    }

    // The manager is involved
    if (item.mentionsManager) add(W.mentionsManager, "Mentions you");
    if (item.mentionsManager && item.owner === ctx.manager && item.status !== "blocked") {
      add(W.needsYourAnswer, "Needs your answer");
    }

    // Pull request waiting for review
    if (item.waitingForReviewSince) {
      var hours = Math.floor((now - new Date(item.waitingForReviewSince)) / HOUR);
      if (hours > 48) add(W.reviewOver48h, "Review waiting " + hours + "h");
      else if (hours > 24) add(W.reviewOver24h, "Review waiting " + hours + "h");
    }

    // Finishing this item frees someone else
    var frees = ctx.blockers[item.id];
    if (frees && frees.length) {
      var holdsToday = frees.some(function (b) { return b.due && dayNumber(b.due) <= dayNumber(ctx.todayText); });
      if (holdsToday) add(W.blockedDueToday, "Holds up work due today");
      add(W.unblocksSomeone, "Unblocks " + frees.map(function (b) {
        var o = ctx.people[b.owner];
        return (o ? o.name + " (" + b.id + ")" : b.id);
      }).join(", "));
    }

    // Nobody owns something that matters
    if (!item.owner && (item.severity === "critical" || item.severity === "high" || item.severity === "medium")) add(W.noOwner, "No owner");

    // Age: only a small nudge, and only if something else already made it matter
    if (score > 0) {
      var age = Math.floor((now - new Date(item.time)) / DAY);
      score += Math.min(Math.max(age, 0), W.ageMaxDays) * W.agePerDay;
    }

    return { score: score, reasons: reasons, reason: reasons.length ? reasons.join(" · ") : "Routine" };
  }

  // Rank every open item, highest score first. Ties: the newer item goes first.
  // scenario (optional) lets a screen ask "what if someone is back by Wednesday?"
  function rankItems(data, scenario) {
    var people = {};
    data.people.forEach(function (p) { people[p.id] = p; });
    var byId = {};
    data.items.forEach(function (it) { byId[it.id] = it; });
    var ctx = {
      now: new Date(data.now),
      todayText: data.now.slice(0, 10),   // the story's date, e.g. "2026-12-14"
      manager: data.manager,
      people: people,
      blockers: findBlockers(data.items),
      byId: byId,
      scenario: scenario || null
    };
    return data.items
      .filter(function (it) { return it.status !== "done"; })
      .map(function (it) {
        var r = scoreItem(it, ctx);
        // "short" is the version for list rows: the colour already says "High severity"
        var shortList = r.reasons.filter(function (x) { return x !== "High severity"; });
        return { item: it, score: r.score, reasons: r.reasons, reason: r.reason,
                 short: shortList.length ? shortList.join(" · ") : r.reason };
      })
      .sort(function (a, b) {
        return b.score - a.score || new Date(b.item.time) - new Date(a.item.time);
      });
  }

  // A snoozed item should come back early if it has become urgent.
  // todayText is a date like "2026-12-14".
  function shouldWakeEarly(item, todayText) {
    var overdue = !!item.due && !!todayText && dayNumber(item.due) < dayNumber(todayText);
    return item.status === "blocked" || item.severity === "critical" || overdue;
  }

  // Does this item need the manager personally? Either a critical item nobody owns,
  // or something the manager owns that also mentions them.
  function needsManager(item, manager) {
    if (item.status === "done") return false;
    if (item.severity === "critical" && !item.owner) return true;
    return item.owner === (manager || "mohit") && item.mentionsManager === true;
  }

  window.WORKRADAR_PRIORITY = {
    WEIGHTS: WEIGHTS,
    needsManager: needsManager,
    waitingForReturn: waitingForReturn,
    blockerPerson: blockerPerson,
    blockedDays: blockedDays,
    scoreItem: scoreItem,
    rankItems: rankItems,
    shouldWakeEarly: shouldWakeEarly
  };
})();
