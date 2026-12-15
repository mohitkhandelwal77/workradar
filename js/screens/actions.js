/*
  The manager's three actions on an item: Assign, Mark done, Snooze. Each one is the manager's own tap;
  the app never messages anyone. Changes are saved in this browser (js/store.js) and each has an Undo toast.
*/
(function () {
  var WR = window.WR, ui = WR.ui, A = WR.actions;
  var IST = 5.5 * 60 * 60 * 1000, HOUR = 60 * 60 * 1000;

  function itemById(id) { return WORKRADAR_DATA.items.filter(function (i) { return i.id === id; })[0] || null; }
  function split(arg) { var p = String(arg).split("|"); return { id: p[0], second: p[1] }; }
  function settle() {   // redraw, then keep an open picker in view
    WR.refresh();
    var p = document.querySelector(".picker, .confirm");
    if (p && p.scrollIntoView) p.scrollIntoView({ block: "nearest" });
  }

  // ---- Snooze times (the real clock, so the item truly comes back; shown in India time like the rest of the app) ----
  WR.snoozeUntil = function (kind) {
    var now = Date.now();
    if (kind === "1h") return now + HOUR;
    var d = new Date(now + IST);   // read the date parts as India time
    var days = kind === "tomorrow" ? 1 : ((8 - d.getUTCDay()) % 7 || 7);   // next Monday (7 days if today is Monday)
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + days, 9, 0) - IST;
  };
  var SNOOZE_NAMES = { "1h": "1 hour", tomorrow: "tomorrow 9 am", monday: "next Monday 9 am" };

  // ---- Open and close the pickers ----
  A["open-assign"] = function (id) {
    var cur = WR.state.pick;
    WR.state.pick = cur && cur.id === id && cur.kind === "assign" ? null : { id: id, kind: "assign", confirm: null };
    settle();
  };
  A["open-snooze"] = function (id) {
    var cur = WR.state.pick;
    WR.state.pick = cur && cur.id === id && cur.kind === "snooze" ? null : { id: id, kind: "snooze" };
    settle();
  };
  // From the "Heads up" note: jump to the blocking item and open its Assign picker
  A["assign-blocker"] = function (id) {
    var go = function () { window.removeEventListener("hashchange", go); setTimeout(function () { WR.state.pick = null; A["open-assign"](id); }, 0); };
    window.addEventListener("hashchange", go);
    location.hash = "#/item/" + encodeURIComponent(id);
  };
  A["cancel-confirm"] = function () { if (WR.state.pick) WR.state.pick.confirm = null; WR.refresh(); };

  // ---- Assign ----
  // Items that are blocked waiting on this one (so we can say who it frees)
  function waitingOn(id) {
    return Object.keys(WR.byIdAll || {}).map(function (k) { return WR.byIdAll[k]; }).filter(function (it) {
      return it.status === "blocked" && it.blockedBy && it.blockedBy.type === "item" && it.blockedBy.id === id && it.owner;
    });
  }
  function whoList(items) { return items.map(function (it) { return WR.personName(it.owner) + "\u2019s " + it.id; }).join(" and "); }

  function doAssign(id, personId) {
    var before = WR.store.assigned()[id] || null, prev = WR.byIdAll[id] && WR.byIdAll[id].owner, deps = waitingOn(id);
    WR.store.assign(id, personId);
    var lt = WR.store.log("assign", id, "Assigned to " + WR.personName(personId) + (prev && prev !== personId ? " (was " + WR.personName(prev) + ")" : ""), { before: before });
    WR.state.pick = null;
    WR.state.reassign = null;
    WR.refresh();
    // If this was a blocker, say who is no longer stuck, and when they can restart
    var freed = deps.filter(function (it) { var n = WR.byIdAll[it.id]; return n && n.status === "blocked" && WORKRADAR_DATA.people.some(function (p) { return p.id === personId && p.today !== "on leave"; }); });
    var extra = freed.length ? ". " + whoList(freed) + " is no longer stuck: it restarts when " + WR.personName(personId) + " finishes." : "";
    ui.toast("Assigned to " + WR.personName(personId) + " \u00b7 " + id + extra, function () { WR.store.assign(id, before); WR.store.unlog(lt); WR.refresh(); }, { href: "#/team", label: "See on Team \u2192" });
  }
  WR.assignItem = doAssign;   // also used by the Dashboard's Needs an owner card and the person panel
  A["pick-person"] = function (arg) {
    var a = split(arg), person = WORKRADAR_DATA.people.filter(function (p) { return p.id === a.second; })[0];
    if (!person) return;
    if (person.today === "on leave") { WR.state.pick = { id: a.id, kind: "assign", confirm: person.id }; settle(); return; }   // needs a confirm
    doAssign(a.id, person.id);
  };
  A["assign-confirm"] = function (arg) { var a = split(arg); doAssign(a.id, a.second); };

  // ---- Mark done: the tick draws, then the item moves to Done ----
  A["mark-done"] = function (id, btn) {
    var item = itemById(id);
    if (!item) return;
    function finish() {
      var deps = waitingOn(id), freedText = deps.length ? " " + whoList(deps) + " is unblocked." : "";
      WR.store.markDone(item);
      var lt = WR.store.log("done", id, "Marked done." + freedText);
      WR.state.pick = null;
      WR.refresh();
      ui.toast("Marked done \u00b7 " + id + "." + freedText, function () { WR.store.reopen(item); WR.store.unlog(lt); WR.refresh(); }, { href: "#/done", label: "See in Done \u2192" });
    }
    if (btn && !ui.reducedMotion()) { btn.classList.add("ticking"); btn.disabled = true; setTimeout(finish, 470); } else finish();
  };

  // ---- Undo from the Activity list: takes back the NEWEST step on an item (older ones unlock one by one) ----
  WR.undoable = function (e, list) {
    if (e.kind !== "assign" && e.kind !== "done" && e.kind !== "snooze") return false;
    if (e.kind === "assign" && !("before" in e)) return false;   // saved by an older version: nothing to restore from
    return !list.some(function (o) { return o.id === e.id && o.t > e.t && (o.kind === "assign" || o.kind === "done" || o.kind === "snooze"); });
  };
  A["undo-log"] = function (arg) {
    var e = WR.store.logList().filter(function (x) { return String(x.t) === String(arg); })[0];
    if (!e || !WR.undoable(e, WR.store.logList())) return;
    var item = itemById(e.id);
    if (e.kind === "assign") WR.store.assign(e.id, e.before);
    else if (e.kind === "done" && item) WR.store.reopen(item);
    else if (e.kind === "snooze") WR.store.unsnooze(e.id);
    WR.store.unlog(e.t);
    WR.refresh();
    ui.toast("Undone · " + e.id + ": " + e.text.replace(/\.\s.*$/, ""));
  };

  // ---- Reset my changes (two taps: ask, then confirm) ----
  A["reset-ask"] = function () { WR.state.resetAsk = true; WR.refresh(); };
  A["reset-cancel"] = function () { WR.state.resetAsk = false; WR.refresh(); };
  A["reset-confirm"] = function () {
    WR.store.reset(); WR.state.resetAsk = false; WR.state.pick = null; WR.state.panel = null;
    WR.refresh(); ui.toast("Reset. Back to Monday 9 am, nothing assigned, done or snoozed.");
  };

  // ---- Reply: a suggested wording the manager edits and copies. Nothing is ever sent. ----
  WR.canReply = function (it) {
    return (it.source === "Slack" || it.source === "Email") && it.status !== "done" && (it.owner === WORKRADAR_DATA.manager || it.mentionsManager === true);
  };
  WR.replyDraft = function (it) {
    var saved = WR.state.replyText && WR.state.replyText[it.id];
    if (saved != null) return saved;
    var first = String(it.raisedBy || "there").split(" ")[0];
    var when = it.due === WORKRADAR_DATA.now.slice(0, 10) ? "I will come back to you before the end of the day." : "I will look at it and come back to you soon.";
    return "Hi " + first + ", thanks for sending this: \u201c" + it.title + "\u201d. " + when + "\n\nMohit";
  };
  document.addEventListener("input", function (e) {
    if (e.target && e.target.id === "replyText") { WR.state.replyText = WR.state.replyText || {}; WR.state.replyText[WR.state.reply] = e.target.value; }
  });
  A["open-reply"] = function (id) { WR.state.reply = WR.state.reply === id ? null : id; settle(); var t = document.getElementById("replyText"); if (t) t.focus({ preventScroll: true }); };
  function replyLog(id, how) {
    var it = WR.byIdAll[id], txt = (document.getElementById("replyText") || {}).value || WR.replyDraft(it);
    WR.state.replyText = WR.state.replyText || {}; WR.state.replyText[id] = txt;
    var short = txt.replace(/\s+/g, " ").slice(0, 90) + (txt.length > 90 ? "\u2026" : "");
    var lt = WR.store.log("reply", id, how + " (not sent): \u201c" + short + "\u201d");
    ui.toast(how + " \u00b7 " + id + ". Nothing was sent.", function () { WR.store.unlog(lt); WR.refresh(); }, { href: "#/activity", label: "See Activity \u2192" });
    WR.state.reply = null; WR.refresh();
  }
  A["reply-copy"] = function (id) {
    var t = document.getElementById("replyText"), txt = t ? t.value : WR.replyDraft(WR.byIdAll[id]);
    function done() { replyLog(id, "Reply copied"); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { if (t) { t.select(); try { document.execCommand("copy"); } catch (e) {} } done(); });
    else { if (t) { t.select(); try { document.execCommand("copy"); } catch (e) {} } done(); }
  };
  A["reply-save"] = function (id) { replyLog(id, "Reply saved"); };

  // ---- Snooze ----
  A["snooze-for"] = function (arg) {
    var a = split(arg), item = WR.byIdAll[a.id];
    if (!item || !SNOOZE_NAMES[a.second]) return;
    var until = WR.snoozeUntil(a.second);
    WR.store.snooze(item, until - Date.now());
    var lt = WR.store.log("snooze", a.id, "Snoozed until " + SNOOZE_NAMES[a.second], { undoable: true });
    WR.state.pick = null;
    WR.refresh();
    ui.toast("Snoozed until " + SNOOZE_NAMES[a.second] + " \u00b7 " + a.id, function () { WR.store.unsnooze(a.id); WR.store.unlog(lt); WR.refresh(); });
  };
  A.wake = function (id) { WR.store.unsnooze(id); WR.store.log("wake", id, "Brought back from snooze"); WR.refresh(); ui.toast("Back in the feed \u00b7 " + id); };

  // ---- A snoozed item comes back when its time arrives ----
  var wakeTimer = null;
  WR.scheduleWake = function () {
    clearTimeout(wakeTimer);
    var now = Date.now(), next = Infinity, s = WR.store.snoozed();
    Object.keys(s).forEach(function (id) { if (s[id].until > now) next = Math.min(next, s[id].until); });
    if (next === Infinity) return;
    wakeTimer = setTimeout(function () {
      var due = [], t = Date.now(), snz = WR.store.snoozed();
      Object.keys(snz).forEach(function (id) { if (snz[id].until <= t) due.push(id); });
      due.forEach(function (id) { WR.store.unsnooze(id); });
      WR.refresh();
      if (due.length) ui.toast("Back in the feed \u00b7 " + due.join(", "));
    }, Math.min(next - now + 300, 2147000000));
  };
})();
