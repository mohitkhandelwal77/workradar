/* Needs you (#/needs): the same list and panel as the feed, only the items that need the manager. */
(function () {
  var WR = window.WR;
  WR.screens.needs = {
    nav: "needs",
    crumb: "Needs you",
    title: function (m) { return m.needs.length ? { a: "What ", em: "needs you", b: " today" } : { a: "All ", em: "clear", b: "" }; },
    render: function (m, ctx) {
      return WR.parts.listview(m, ctx, { screen: "needs", tabs: false, rows: m.needs });
    }
  };
})();
