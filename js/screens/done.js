/* Done (#/done): items finished since Friday plus anything the manager marked done, newest first, each with Undo. */
(function () {
  var WR = window.WR, ui = WR.ui, esc = ui.esc;

  WR.actions.reopen = function (id) {
    var item = WORKRADAR_DATA.items.filter(function (i) { return i.id === id; })[0];
    if (!item) return;
    WR.store.reopen(item);
    var lt = WR.store.log("reopen", id, "Put back in the feed");
    WR.refresh();
    ui.toast("Back in the feed \u00b7 " + id, function () { WR.store.markDone(item); WR.store.unlog(lt); WR.refresh(); });
  };

  WR.screens.done = {
    nav: "done",
    crumb: "Done",
    title: function () { return { a: "Done ", em: "since Friday", b: "" }; },
    render: function (m) {
      if (!m.done.length) return ui.placeholder("done", "Nothing finished yet", "Items you mark done appear here, each with an Undo.", "#/feed", "Open All work");
      var html = '<section class="card lcard"><div class="card-head"><div><p class="label">Newest first</p></div><span class="label">' + m.done.length + " done</span></div>";
      m.done.forEach(function (it) {
        var who = it.doneByMe ? "Marked done by you" : "Finished by " + (it.owner ? WR.personName(it.owner) : it.raisedBy) + " \u00b7 " + ui.when(it.doneAt);
        html += '<div class="frow drow">' +
          (it.owner ? ui.avatar(it.owner, 32) : '<span class="av" style="width:32px;height:32px;font-size:13px;background:#CBD5E1" aria-hidden="true">?</span>') +
          '<a class="frow-text" href="#/item/' + encodeURIComponent(it.id) + '"><span class="frow-title">' + esc(it.title) + '</span><span class="frow-why drow-why">' +
          '<span class="mono">' + esc(it.id) + "</span> \u00b7 " + esc(who) + "</span></a>" +
          '<button type="button" class="btn btn-ghost" data-action="reopen" data-arg="' + esc(it.id) + '" data-key="undo-' + esc(it.id) + '">Undo</button></div>';
      });
      return html + "</section>";
    }
  };
})();
