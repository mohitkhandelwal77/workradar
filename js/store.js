/*
  WorkRadar store: the few things the manager changes, saved in THIS browser (localStorage).
  Snooze (Prompt 5), Undo on done items (Prompt 6), Assign and Mark done (Prompt 7).

  snoozed: { "EM-3": { until: <time in ms>, urgent: true|false } }
    "urgent" remembers whether the item was already urgent when it was snoozed,
    so it only wakes early if it BECOMES urgent afterwards (see shouldWakeEarly in priority.js).
  doneByMe: { "EM-3": <time in ms> }   items the manager marked done (the pretend data says they are open)
  assigned: { "JI-232": "arjun" }   items the manager gave to someone else (replaces the owner in the data)
  reopened: { "GH-85": true }          items the pretend data says are done, which the manager put back with Undo
*/
(function () {
  var WR = (window.WR = window.WR || { screens: {} });
  var KEY = "workradar.v1";
  var state = { snoozed: {}, doneByMe: {}, reopened: {}, assigned: {}, log: [] };

  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved && saved.snoozed) state.snoozed = saved.snoozed;
    if (saved && saved.doneByMe) state.doneByMe = saved.doneByMe;
    if (saved && saved.reopened) state.reopened = saved.reopened;
    if (saved && saved.assigned) state.assigned = saved.assigned;
    if (saved && saved.log && saved.log.length) state.log = saved.log;
  } catch (e) { /* storage blocked or empty: carry on without saving */ }

  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  WR.store = {
    // The activity log: what the manager did, newest last. log() returns a number so Undo can take the entry back out.
    // extra (optional) = what Undo needs later, e.g. { before: "nikhil" } for an assignment
    log: function (kind, id, text, extra) { var t = Date.now(); while (state.log.some(function (e) { return e.t === t; })) t++; var e = { t: t, kind: kind, id: id, text: text }; if (extra) Object.keys(extra).forEach(function (k) { e[k] = extra[k]; }); state.log.push(e); if (state.log.length > 200) state.log.shift(); save(); return t; },
    unlog: function (t) { state.log = state.log.filter(function (e) { return e.t !== t; }); save(); },
    logList: function () { return state.log.slice(); },
    // Start over: forget every change the manager made in this browser
    reset: function () { state.snoozed = {}; state.doneByMe = {}; state.reopened = {}; state.assigned = {}; state.log = []; save(); },
    snoozed: function () { return state.snoozed; },
    snooze: function (item, ms) {
      state.snoozed[item.id] = { until: Date.now() + ms, urgent: WORKRADAR_PRIORITY.shouldWakeEarly(item, WORKRADAR_DATA.now.slice(0, 10)) };
      save();
    },
    unsnooze: function (id) { delete state.snoozed[id]; save(); },
    assigned: function () { return state.assigned; },
    // Give an item to someone. personId = null puts it back with its original owner.
    assign: function (id, personId) { if (personId) state.assigned[id] = personId; else delete state.assigned[id]; save(); },
    doneByMe: function () { return state.doneByMe; },
    reopenedIds: function () { return state.reopened; },
    // Mark an item done (item = the original item from the data). Safe to call again after an Undo.
    markDone: function (item) {
      if (item.status === "done") delete state.reopened[item.id];
      else state.doneByMe[item.id] = Date.now();
      save();
    },
    // Undo a done: put the item back into the feed
    reopen: function (item) {
      if (item.status === "done") state.reopened[item.id] = true;
      else delete state.doneByMe[item.id];
      save();
    },
    // Is this item hidden right now because of a snooze?
    isHidden: function (item) {
      var s = state.snoozed[item.id];
      if (!s || s.until <= Date.now()) return false;
      var urgentNow = WORKRADAR_PRIORITY.shouldWakeEarly(item, WORKRADAR_DATA.now.slice(0, 10));
      return !(urgentNow && !s.urgent);   // wakes early only if it became urgent after the snooze
    }
  };
})();
