/* Dashboard screen: puts the parts in js/screens/parts/ together and wires up their buttons. */
(function () {
  var WR = window.WR, P = WR.parts;

  WR.screens.dashboard = {
    nav: "dash",
    crumb: function () { return "Last synced 6 min ago"; },
    title: function (m) {
      if (m.blockedCount === 0 && !m.alertOpen) return { a: "Payments is ", em: "on track", b: ": nothing is blocked.", tone: "lime" };
      var stuck = m.blockedCount + (m.blockedCount === 1 ? " person is" : " people are") + " stuck.";
      if (m.scenarioOn && m.blockedCount < m.base.blockedCount) return { a: "Payments is ", em: "recovering", b: (m.alertOpen ? ": the alert still needs an owner, and " : ": ") + stuck, tone: "amber" };
      return { a: "Payments is ", em: m.risk.level === "Low" ? "on track" : "at risk", b: (m.alertOpen ? ": an alert has no owner and " : ": ") + stuck, tone: m.risk.level === "Low" ? "lime" : "red" };
    },
    render: function (m) {
      var C = WR.COLORS;
      var howto = '<details class="howto"' + (WR.state.howOpen ? " open" : "") + '><summary data-key="howto">How to read this screen</summary><ul>' +
        "<li>The top banner is today’s summary. Every line names the items it is based on; tap a chip to open it.</li>" +
        "<li>The four tiles count your work. Tap one to see exactly those items.</li>" +
        '<li><span class="dot" style="background:' + C.red + '"></span>Red = alert &nbsp;<span class="dot" style="background:' + C.amber + '"></span>Amber = blocked or waiting &nbsp;<span class="dot" style="background:' + C.lime + '"></span>Lime = needs you &nbsp;<span class="dot" style="background:' + C.blue + '"></span>Blue = everything else.</li>' +
        "<li>The order comes from fixed rules, and every item says why (for example “Blocked 2 days, due today”).</li>" +
        "<li>You decide: Assign, Mark done, Snooze. Each step is written in Activity, with Undo. The app never messages anyone.</li></ul></details>";
      return howto + P.summary(m) + P.kpis(m) + P.whatif(m) +
        '<div class="grid-board">' + P.board(m) + P.workload(m) + "</div>" +
        P.owner(m) + P.activityCard(m) +
        '<div class="grid-mid">' + P.needsPanel(m) + P.top5(m) + "</div>";
    }
  };

  // Remember if "How to read this screen" is open, so a redraw does not close it
  document.addEventListener("toggle", function (e) { if (e.target && e.target.classList && e.target.classList.contains("howto")) WR.state.howOpen = e.target.open; }, true);

  // ---- Buttons on this screen (app.js hands every data-action click to these) ----
  WR.actions.pick = function (personId) {
    WR.state.radarPick = personId;
    WR.refresh();
  };
  // What-if buttons. Clicking the picked preset again switches it off.
  WR.actions.preset = function (id) {
    var s = WR.state.scenario;
    WR.state.scenario = s.preset === id ? { preset: null, candidate: null } : { preset: id, candidate: id === "hand-over" ? s.candidate : null };
    WR.refresh();
  };
  WR.actions.candidate = function (personId) {
    var s = WR.state.scenario;
    WR.state.scenario = { preset: "hand-over", candidate: s.candidate === personId ? null : personId };
    WR.refresh();
  };
  WR.actions["reset-whatif"] = function () {
    WR.state.scenario = { preset: null, candidate: null };
    WR.refresh();
  };
  WR.actions.snooze = function (itemId) {
    var item = WR.byIdAll[itemId];
    if (!item) return;
    WR.store.snooze(item, 60 * 60 * 1000);
    WR.refresh();
    WR.ui.toast("Snoozed · " + itemId + " for 1 hour", function () {
      WR.store.unsnooze(itemId);
      WR.refresh();
    });
  };
})();
