/* All work (#/feed and #/item/<id>): every open item in score order, with tabs, a source filter and a detail panel. */
(function () {
  var WR = window.WR, ui = WR.ui;
  WR.screens.feed = {
    nav: "feed",
    crumb: "All work",
    title: function () { return { a: "All work, ", em: "ranked by rules", b: " and explained" }; },
    render: function (m, ctx) {
      return WR.parts.listview(m, ctx, { screen: "feed", tabs: true, rows: m.ranked });
    }
  };
})();
