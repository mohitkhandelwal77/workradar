/*
  WorkRadar model: turns the pretend data, the priority rules and the manager's own changes
  into the numbers the screens show. Every count in the app comes from here, so nothing is typed in by hand.

    WR.model({ scenario: { preset: "back-wed" } })   -> the same day, but as if the what-if were true
    WR.candidatesFor(m, "JI-232")                    -> who could take an item, ranked, with workload before and after
*/
(function () {
  var WR = (window.WR = window.WR || { screens: {} });
  var DAY = 24 * 60 * 60 * 1000, HOUR = 60 * 60 * 1000;

  // Fixed colours from design/DESIGN.md
  WR.PERSON_COLORS = {
    mohit: "#B5D84E", arjun: "#93C5FD", kavya: "#F9A8D4", rohan: "#6EE7B7", ishaan: "#C4B5FD",
    meghna: "#FDBA74", farhan: "#67E8F9", tara: "#FDE047", nikhil: "#CBD5E1"
  };
  WR.SOURCE_COLORS = { Slack: "#8AA2FF", Jira: "#2DD4BF", GitHub: "#FFB547", Email: "#F472B6" };
  WR.SOURCES = ["Slack", "Jira", "GitHub", "Email"];
  WR.COLORS = { red: "#FF5A7A", amber: "#FFB547", lime: "#B5D84E", blue: "#7AA2FF", green: "#10B981", muted: "#A3A7B1" };

  // The what-ifs on the dashboard. The manager picks one; the model re-runs the day as if it were true.
  WR.PRESETS = [
    { id: "back-wed", title: "Nikhil is back on Wednesday", hint: "Planned return" },
    { id: "cancel-leave", title: "Nikhil cancels his leave", hint: "Free to work today" },
    { id: "farhan-out", title: "Farhan is out sick today", hint: "Loses a person" },
    { id: "hand-over", title: "Hand Nikhil's change to someone", hint: "Pick who takes JI-232" },
    { id: "skip-phones", title: "Skip old-phone testing", hint: "Push SL-7 past launch" }
  ];
  WR.HANDOVER_ITEM = "JI-232";   // Nikhil's change that Kavya waits on

  // Workload words (design v9, approved by Mohit). Load points = sum of (priority score x effort in days) / 10.
  //   AWAY = on leave or out sick; STUCK = has a blocked item; OVERLOADED = 20+ points or 5+ open items;
  //   BUSY = 9+ points; otherwise FREE.
  WR.WORKLOAD = { overCount: 5, overLoad: 20, busyLoad: 9 };
  WR.STATUS_COLORS = { FREE: "#10B981", BUSY: "#7AA2FF", OVERLOADED: "#FFB547", STUCK: "#FF5A7A", AWAY: "#8B909B" };
  WR.STATUS_LIGHT = { FREE: "#05704F", BUSY: "#2A4BC4", OVERLOADED: "#8A5300", STUCK: "#B4203F", AWAY: "#4A4F5A" };
  WR.STAGES = [
    { key: "blocked", label: "Blocked", color: "#FF5A7A" },
    { key: "todo", label: "Not started", color: "#A3A7B1" },
    { key: "progress", label: "In progress", color: "#7AA2FF" },
    { key: "review", label: "In review", color: "#C4B5FD" },
    { key: "done", label: "Done", color: "#10B981" }
  ];
  function effortOf(it) { return it.effort == null ? 0.25 : it.effort; }
  function loadStatus(count, stuck, load, away) {
    if (away) return "AWAY";
    if (stuck) return "STUCK";
    if (count >= WR.WORKLOAD.overCount || load >= WR.WORKLOAD.overLoad) return "OVERLOADED";
    return load >= WR.WORKLOAD.busyLoad ? "BUSY" : "FREE";
  }
  function etaLabel(todayText, days) {
    var dt = new Date(Date.UTC(+todayText.slice(0, 4), +todayText.slice(5, 7) - 1, +todayText.slice(8, 10) + Math.max(1, Math.ceil(days))));
    return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][dt.getUTCDay()];
  }

  WR.personName = function (id) {
    return id === "mohit" ? "You" : (WORKRADAR_DATA.people.filter(function (p) { return p.id === id; })[0] || { name: id }).name;
  };
  WR.personByName = function (name) {
    return WORKRADAR_DATA.people.filter(function (p) { return p.name === name; })[0] || null;
  };

  // Launch risk, by one plain rule: 3+ people blocked = High, 1-2 = Medium, none = Low
  function riskFor(blockedPeople) {
    if (blockedPeople >= 3) return { level: "High", color: WR.COLORS.red };
    if (blockedPeople >= 1) return { level: "Medium", color: WR.COLORS.amber };
    return { level: "Low", color: WR.COLORS.green };
  }

  // What colour/meaning does a row carry? alert (red), blocked (amber), needs you (lime), other (blue)
  function toneOf(item, needsIds, scenario) {
    if (item.severity === "critical") return { key: "alert", color: WR.COLORS.red };
    if (item.status === "blocked" && !WORKRADAR_PRIORITY.waitingForReturn(item, scenario)) return { key: "blocked", color: WR.COLORS.amber };
    if (needsIds[item.id]) return { key: "needs", color: WR.COLORS.lime };
    return { key: "info", color: WR.COLORS.blue };
  }

  // Build the day. sel = { preset, candidate }. base = the same day without a what-if (for comparisons).
  function build(sel, base) {
    var D = WORKRADAR_DATA, P = WORKRADAR_PRIORITY;
    var now = new Date(D.now), todayText = D.now.slice(0, 10), preset = sel.preset || null;

    // A copy of the day that the what-if is allowed to change
    var people = {};
    D.people.forEach(function (p) { people[p.id] = Object.assign({}, p); });
    // The manager's own changes (saved in this browser): items marked done, and done items put back with Undo
    var doneMine = WR.store.doneByMe(), reopened = WR.store.reopenedIds(), assignedTo = WR.store.assigned();
    var world = D.items.map(function (it) {
      var c = Object.assign({}, it);
      if (assignedTo[c.id] && people[assignedTo[c.id]]) c.owner = assignedTo[c.id];
      if (reopened[c.id] && c.status === "done") { c.status = "open"; c.doneAt = null; }
      else if (doneMine[c.id] && c.status !== "done") { c.status = "done"; c.doneAt = new Date(doneMine[c.id]).toISOString(); c.doneByMe = true; }
      return c;
    });
    var wById = {};
    world.forEach(function (it) { wById[it.id] = it; });
    var relief = {}, reliefBy = {}, stalled = [], deferred = [], tradeoff = "";

    // The manager's own moves change who is really stuck (see docs/PRD.md, "Blockers"):
    //  - the item an item waits on is DONE -> the waiting person is free again (back to in progress)
    //  - the manager gave the blocking item to someone who is working -> the waiting person is not stuck,
    //    they restart when that person finishes (shown like "Waiting for Arjun, ready Tue")
    world.forEach(function (it) {
      if (it.status !== "blocked" || !it.blockedBy || it.blockedBy.type !== "item") return;
      var b = wById[it.blockedBy.id];
      if (!b) return;
      if (b.status === "done") { it.status = "in_progress"; it.unblockedBy = b.id; it.blockedBy = null; it.blockedSince = null; }
      else if (assignedTo[b.id] && b.owner && people[b.owner] && people[b.owner].today !== "on leave") {
        relief[it.id] = etaLabel(todayText, effortOf(b));
        reliefBy[it.id] = people[b.owner].name + " · " + b.id;
      }
    });

    if (preset === "farhan-out") { people.farhan.today = "on leave"; stalled.push("farhan"); }
    if (preset === "cancel-leave") people.nikhil.today = "working";
    if (preset === "hand-over" && sel.candidate && people[sel.candidate]) wById[WR.HANDOVER_ITEM].owner = sel.candidate;
    if (preset === "skip-phones") { deferred.push("SL-7"); tradeoff = wById["SL-7"].deferNote || ""; }

    world.forEach(function (it) {
      if (it.status !== "blocked") return;
      var bp = P.blockerPerson(it, wById);
      if (preset === "back-wed" && bp === "nikhil") relief[it.id] = "Wed";
      if (preset === "cancel-leave" && bp === "nikhil") relief[it.id] = etaLabel(todayText, it.blockedBy.type === "item" ? effortOf(wById[it.blockedBy.id]) : 1);
      if (preset === "hand-over" && sel.candidate && it.blockedBy && it.blockedBy.id === WR.HANDOVER_ITEM) {
        var busy = base && base.workload[sel.candidate] && base.workload[sel.candidate].status === "OVERLOADED";
        relief[it.id] = etaLabel(todayText, effortOf(wById[WR.HANDOVER_ITEM]) + (busy ? 1 : 0));
      }
    });
    var scenario = (preset || Object.keys(relief).length) ? { relief: relief, by: reliefBy } : null;

    // Hide what the manager has snoozed or the what-if pushes later, then rank the rest by the fixed rules
    var items = world.filter(function (it) { return !WR.store.isHidden(it) && deferred.indexOf(it.id) < 0; });
    var ranked = P.rankItems({ now: D.now, manager: D.manager, people: Object.keys(people).map(function (k) { return people[k]; }), items: items }, scenario);
    var open = ranked.map(function (r) { return r.item; });
    var needs = ranked.filter(function (r) { return P.needsManager(r.item, D.manager); });
    var needsIds = {};
    needs.forEach(function (r) { needsIds[r.item.id] = true; });

    var team = D.people.filter(function (p) { return !p.isManager; }).map(function (p) { return people[p.id]; });

    var byId = {}, rankById = {};
    world.forEach(function (it) { byId[it.id] = it; });
    ranked.forEach(function (r) { rankById[r.item.id] = r; r.tone = toneOf(r.item, needsIds, scenario); });

    var bySource = {};
    WR.SOURCES.forEach(function (s) { bySource[s] = 0; });
    open.forEach(function (it) { bySource[it.source] = (bySource[it.source] || 0) + 1; });

    // ---- Blocked people ----
    var blockedItems = open.filter(function (it) { return it.status === "blocked" && !P.waitingForReturn(it, scenario); });
    var blockedPeople = [];
    blockedItems.forEach(function (it) { if (it.owner && blockedPeople.indexOf(it.owner) < 0) blockedPeople.push(it.owner); });
    stalled.forEach(function (id) { if (blockedPeople.indexOf(id) < 0) blockedPeople.push(id); });  // someone out sick: their work stalls
    var longestBlocked = 0;
    blockedItems.forEach(function (it) { longestBlocked = Math.max(longestBlocked, P.blockedDays(it, now)); });
    var risk = riskFor(blockedPeople.length);

    function blockerLabel(it) {
      if (!it.blockedBy) return "";
      var bp = people[P.blockerPerson(it, wById)], leave = bp && bp.today === "on leave" ? " (on leave)" : "";
      if (it.blockedBy.type === "person") return bp ? bp.name + leave : it.blockedBy.id;
      return (bp ? bp.name + leave + " · " : "") + it.blockedBy.id;
    }

    // ---- Workload: who has room? ----
    var workload = {};
    team.forEach(function (p) {
      var mine = open.filter(function (it) { return it.owner === p.id; });
      var load = Math.round(mine.reduce(function (a, it) { return a + rankById[it.id].score * effortOf(it); }, 0) / 10);
      var stuck = mine.some(function (it) { return it.status === "blocked" && !P.waitingForReturn(it, scenario); });
      workload[p.id] = { count: mine.length, stuck: stuck, load: load, status: loadStatus(mine.length, stuck, load, p.today === "on leave") };
    });
    var overloaded = team.filter(function (p) { return workload[p.id].status === "OVERLOADED"; }).map(function (p) { return p.name; });

    // ---- Team progress board (v9): people x stages, from item status ----
    function stageOf(it) {
      if (it.status === "done") return "done";
      if (it.status === "blocked" && !P.waitingForReturn(it, scenario)) return "blocked";
      if (it.status === "in_progress") return "progress";
      if (it.status === "in_review") return "review";
      return "todo";   // open, or waiting for someone's return
    }
    var SEVERITY = { STUCK: 0, OVERLOADED: 1, BUSY: 2, FREE: 3, AWAY: 4 };
    var doneAll = world.filter(function (it) { return it.status === "done"; });
    var boardRows = team.map(function (p) {
      var cells = { blocked: [], todo: [], progress: [], review: [], done: [] };
      open.forEach(function (it) { if (it.owner === p.id) cells[stageOf(it)].push(it); });
      doneAll.forEach(function (it) { if (it.owner === p.id) cells.done.push(it); });
      var w = workload[p.id];
      return { id: p.id, name: p.name, role: p.role, skill: p.skill, cells: cells, status: w.status, points: w.load, count: w.count, away: p.today === "on leave", stuck: w.status === "STUCK" };
    }).sort(function (a, b) { return SEVERITY[a.status] - SEVERITY[b.status] || b.points - a.points; });
    var boardTotals = {};
    WR.STAGES.forEach(function (s) { boardTotals[s.key] = boardRows.reduce(function (n, r) { return n + r.cells[s.key].length; }, 0); });
    var workloadRows = boardRows.slice().sort(function (a, b) { return b.points - a.points; });

    // ---- Items nobody owns: real work (a critical alert or a Jira ticket) versus FYI messages ----
    var unowned = open.filter(function (it) { return !it.owner; });
    var noOwnerWork = unowned.filter(function (it) { return it.severity === "critical" || it.source === "Jira"; });
    var noOwnerFyi = unowned.filter(function (it) { return noOwnerWork.indexOf(it) < 0; });

    // ---- Team radar: one view per person ----
    var views = team.map(function (p) {
      var mine = open.filter(function (it) { return it.owner === p.id; });
      var ownBlocked = mine.filter(function (it) { return it.status === "blocked" && !P.waitingForReturn(it, scenario); });
      var ownWaiting = mine.filter(function (it) { return P.waitingForReturn(it, scenario); });
      var blocking = blockedItems.filter(function (it) { return P.blockerPerson(it, wById) === p.id; });
      var review = mine.filter(function (it) { return it.waitingForReviewSince && (now - new Date(it.waitingForReviewSince)) > 24 * HOUR; });
      var onLeave = p.today === "on leave";
      var topItem = mine[0] || null;   // already in score order

      var column = onLeave ? 2 : (ownBlocked.length || blocking.length) ? 0 : (ownWaiting.length || review.length) ? 1 : 2;
      var status, tone, short, note, chain = null;
      var waitsOn = function (it) { var b = people[P.blockerPerson(it, wById)]; return b ? b.name : it.blockedBy.id; };

      if (onLeave) {
        status = "ON LEAVE"; tone = WR.COLORS.muted;
        var restarting = open.filter(function (it) { return P.waitingForReturn(it, scenario) && P.blockerPerson(it, wById) === p.id; });
        short = restarting.length ? "Back " + relief[restarting[0].id] : "On leave today";
        note = blocking.length
          ? "On leave today. " + blocking.map(function (b) { return WR.personName(b.owner); }).join(" and ") + " waits on this change."
          : restarting.length ? "Back " + relief[restarting[0].id] + " (what-if). " + restarting.map(function (b) { return WR.personName(b.owner); }).join(" and ") + " can restart then."
          : "On leave today.";
        if (blocking.length) chain = { left: blocking.map(function (b) { return WR.personName(b.owner) + " · " + b.id; }).join(" + "), right: p.name + " (on leave)" };
      } else if (ownBlocked.length) {
        var it = ownBlocked[0], days = P.blockedDays(it, now);
        status = "BLOCKED"; tone = WR.COLORS.amber;
        short = "Blocked " + (days === 0 ? "today" : days + (days === 1 ? " day" : " days")) + " · waits on " + waitsOn(it);
        note = "Stuck " + (days === 0 ? "since today" : days + (days === 1 ? " day" : " days")) + " on " + it.id + ". Waiting on " + blockerLabel(it) + ".";
        chain = { left: p.name + " · " + it.id, right: blockerLabel(it) };
      } else if (blocking.length) {
        status = "BLOCKING " + blocking.length; tone = WR.COLORS.amber;
        short = blocking.length + " people wait on " + p.name;
        note = blocking.length + " people wait on " + p.name + ": " + blocking.map(function (b) { return WR.personName(b.owner) + " (" + b.id + ")"; }).join(" and ") + ".";
        chain = { left: blocking.map(function (b) { return WR.personName(b.owner); }).join(" + "), right: p.name };
      } else if (ownWaiting.length) {
        var w = ownWaiting[0];
        status = "RESTARTS " + relief[w.id].toUpperCase(); tone = WR.COLORS.blue;
        short = "Restarts " + relief[w.id] + " when " + waitsOn(w) + " is ready";
        note = w.id + " restarts " + relief[w.id] + ", when " + blockerLabel(w).replace(" (on leave)", "") + " is done.";
      } else {
        status = "WORKING"; tone = WR.COLORS.lime;
        if (review.length) { var h = Math.floor((now - new Date(review[0].waitingForReviewSince)) / HOUR); short = "PR waiting " + h + " h for review"; note = review[0].id + " has waited " + h + " hours for review."; }
        else if (topItem) { short = topItem.id + " · " + rankById[topItem.id].short; note = "On track. Next up: " + topItem.id + " (" + rankById[topItem.id].short + ")."; }
        else { short = "Nothing open"; note = "Nothing open."; }
      }
      return { id: p.id, name: p.name, role: p.role, skill: p.skill, column: column, status: status, tone: tone, short: short, note: note,
               chain: chain, items: mine.slice(0, 3), openCount: mine.length, blocking: blocking.length, onLeave: onLeave, work: workload[p.id] };
    });
    var columns = [
      { key: "today", label: "NEEDS YOU TODAY", color: WR.COLORS.red, people: [] },
      { key: "week", label: "THIS WEEK", color: WR.COLORS.amber, people: [] },
      { key: "track", label: "ON TRACK · AWAY", color: WR.COLORS.lime, people: [] }
    ];
    views.forEach(function (v) { columns[v.column].people.push(v); });

    // ---- Launch card ----
    var launchAll = world.filter(function (it) { return it.launch; });
    var launchDone = launchAll.filter(function (it) { return it.status === "done"; });
    var launchBlocked = launchAll.filter(function (it) { return it.status === "blocked" && !P.waitingForReturn(it, scenario); });
    var launchOwners = [];
    launchBlocked.forEach(function (it) { if (it.owner && launchOwners.indexOf(it.owner) < 0) launchOwners.push(it.owner); });

    // ---- Counts for the tiles ----
    var dueToday = open.filter(function (it) { return it.due === todayText; }).length;
    var topWork = ranked.filter(function (r) { return r.score >= P.WEIGHTS.topWorkScore; }).length;
    var alertOpen = open.some(function (it) { return it.severity === "critical" && !it.owner; });
    var doneItems = world.filter(function (it) { return it.status === "done"; }).sort(function (a, b) {
      return (b.doneByMe ? 1 : 0) - (a.doneByMe ? 1 : 0) || new Date(b.doneAt) - new Date(a.doneAt);
    });
    var doneCount = doneItems.length;

    // ---- This week: Mon 14 to Thu 17, filled from due dates ----
    var week = [];
    for (var d = 0; d < 4; d++) {
      var dt = new Date(Date.UTC(+todayText.slice(0, 4), +todayText.slice(5, 7) - 1, +todayText.slice(8, 10) + d));
      var iso = dt.toISOString().slice(0, 10);
      var dayItems = ranked.filter(function (r) { return r.item.due === iso; });
      week.push({
        iso: iso, label: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][dt.getUTCDay()] + " " + dt.getUTCDate(),
        today: d === 0, launchDay: d === 3, items: dayItems.slice(0, 3), more: Math.max(dayItems.length - 3, 0),
        yourAnswer: dayItems.some(function (r) { return needsIds[r.item.id]; })
      });
    }

    WR.byIdAll = byId;   // every item by id, so id chips can show the source dot
    return {
      data: D, now: now, preset: preset, scenarioOn: !!preset, candidate: sel.candidate || null, tradeoff: tradeoff,
      scenario: scenario, relief: relief, people: people, team: team, wById: wById,
      ranked: ranked, open: open, needs: needs, bySource: bySource, byId: byId, rankById: rankById,
      blockedCount: blockedPeople.length, blockedPeople: blockedPeople, longestBlocked: longestBlocked, risk: risk,
      alertOpen: alertOpen, dueToday: dueToday, topWork: topWork, doneCount: doneCount, done: doneItems,
      workload: workload, overloaded: overloaded,
      board: { rows: boardRows, totals: boardTotals }, workloadRows: workloadRows, noOwner: { work: noOwnerWork, fyi: noOwnerFyi }, friday: D.friday || {}, stageOf: stageOf,
      columns: columns, views: views, week: week,
      launch: { total: launchAll.length, done: launchDone.length, blocked: launchBlocked.length, blockedOwners: launchOwners }
    };
  }

  // Public entry. With a what-if, the plain day is built too so screens can show "was ... now ...".
  WR.model = function (opts) {
    var sel = (opts && opts.scenario) || { preset: null, candidate: null };
    var base = sel.preset ? build({ preset: null }, null) : null;
    var m = build(sel, base);
    m.base = base || m;
    return m;
  };

  // Who could take an item? Working people first, same skill first, then the lightest load.
  // Each row says how their workload changes if they took it.
  WR.candidatesFor = function (m, itemId) {
    var base = m.base, it = base.byId[itemId];
    if (!it) return [];
    var skill = it.skill || (base.people[it.owner] && base.people[it.owner].skill);
    var add = Math.round(((base.rankById[itemId] ? base.rankById[itemId].score : 0) * effortOf(it)) / 10);
    var rows = base.team.filter(function (p) { return p.id !== it.owner; }).map(function (p) {
      var w = base.workload[p.id], onLeave = p.today === "on leave";
      var after = loadStatus(w.count + 1, w.stuck, w.load + add, onLeave);
      var eta = etaLabel(base.data.now.slice(0, 10), effortOf(it) + (w.status === "OVERLOADED" ? 1 : 0));
      return { id: p.id, name: p.name, role: p.role, skill: p.skill, available: !onLeave, fit: p.skill === skill, count: w.count, load: w.load, loadAfter: w.load + add,
               status: w.status, statusAfter: after, eta: eta, tone: WR.STATUS_COLORS[after], toneLight: WR.STATUS_LIGHT[after], toneBefore: WR.STATUS_LIGHT[w.status] };
    });
    rows.sort(function (a, b) {
      return (b.available - a.available) || (b.fit - a.fit) || (a.load - b.load);
    });
    return rows;
  };
})();
