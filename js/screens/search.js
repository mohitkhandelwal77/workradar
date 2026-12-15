/*
  Search (#/search, and Ctrl K from anywhere): one box over titles, full text, people and sources,
  with filters for source and status. Finds done and snoozed items too (they carry a tag).
  The box keeps your typing while results update, so it is drawn once and only the results change.
*/
(function () {
  var WR = window.WR, ui = WR.ui, esc = ui.esc;
  var S = { q: "", src: "", status: "all" };   // lasts while the page is open
  var STATUSES = [["all", "All"], ["blocked", "Blocked"], ["due", "Due today"], ["needs", "Needs you"], ["done", "Done"]];
  var TRY = ["Arjun", "PR", "alert", "Kavya", "launch"];

  function tokens(q) { return q.toLowerCase().split(/\s+/).filter(Boolean); }
  function reEsc(t) { return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  // Wrap matched words in <mark>, safely escaped
  function hl(text, toks) {
    if (!toks.length) return esc(text);
    var re = new RegExp("(?:^|[^a-z0-9])(" + toks.map(reEsc).join("|") + ")", "gi"), out = "", last = 0, mt;
    while ((mt = re.exec(text))) {
      var start = mt.index + mt[0].length - mt[1].length;
      out += esc(text.slice(last, start)) + "<mark>" + esc(mt[1]) + "</mark>";
      last = start + mt[1].length;
    }
    return out + esc(text.slice(last));
  }
  // A word starts with the typed text. One or two letters ("pr", "qa") must be a whole word, so "pr" does not match "profile".
  function wordStart(hay, t) { return new RegExp("(?:^|[^a-z0-9])" + reEsc(t) + (t.length <= 2 ? "(?![a-z0-9])" : ""), "i").test(hay); }

  function search(m) {
    var toks = tokens(S.q), needsIds = {}, snoozed = WR.store.snoozed();
    m.needs.forEach(function (r) { needsIds[r.item.id] = true; });
    var today = m.data.now.slice(0, 10), hits = [];
    Object.keys(m.byId).forEach(function (id) {
      var it = m.byId[id], r = m.rankById[id];
      var isDone = it.status === "done", isSnoozed = !r && !isDone && !!snoozed[id];
      if (S.src && it.source !== S.src) return;
      if (S.status === "blocked" && !(it.status === "blocked")) return;
      if (S.status === "due" && !(it.due === today && !isDone)) return;
      if (S.status === "needs" && !needsIds[id]) return;
      if (S.status === "done" && !isDone) return;
      var owner = it.owner ? WR.personName(it.owner) : "", titleHay = it.id + " " + it.title + (it.source === "GitHub" ? " pr pull request" : "");
      var otherHay = [it.text, it.source, owner, it.raisedBy, it.status.replace("_", " ")].join(" ");
      var rank = 0;
      for (var i = 0; i < toks.length; i++) {
        if (wordStart(titleHay, toks[i])) rank += 3; else if (wordStart(otherHay, toks[i])) rank += 1; else return;
      }
      var byHit = toks.some(function (t) { return wordStart(it.raisedBy || "", t) && !wordStart(titleHay + " " + owner + " " + it.text, t); });
      hits.push({ byHit: byHit, item: it, r: r, rank: rank, done: isDone, snoozed: isSnoozed, owner: owner, textHit: toks.length && !toks.every(function (t) { return wordStart(titleHay, t); }) });
    });
    hits.sort(function (a, b) {
      return (a.done - b.done) || (b.rank - a.rank) || ((b.r ? b.r.score : -1) - (a.r ? a.r.score : -1));
    });
    return { hits: hits, toks: toks };
  }

  function snippet(text, toks) {
    var low = text.toLowerCase(), at = -1;
    for (var i = 0; i < toks.length && at < 0; i++) { var mt = new RegExp("(?:^|[^a-z0-9])" + reEsc(toks[i]), "i").exec(text); if (mt) at = mt.index; }
    if (at < 0) return "";
    var from = Math.max(0, at - 40), to = Math.min(text.length, at + 90);
    return (from > 0 ? "\u2026" : "") + text.slice(from, to).trim() + (to < text.length ? "\u2026" : "");
  }

  function results(m) {
    var res = search(m), toks = res.toks, q = S.q.trim();
    if (!q && !S.src && S.status === "all") {
      return '<section class="card empty"><span class="empty-icon">' + ui.icon("search", 22) + '</span><h2 class="empty-title">Search titles, messages, people and sources</h2>' +
        '<p class="empty-line">Try a name, a word from a message, or an id.</p><div class="try">' +
        TRY.map(function (t) { return '<button type="button" class="chip try-chip" data-action="search-try" data-arg="' + esc(t) + '">' + esc(t) + "</button>"; }).join("") + "</div></section>";
    }
    if (!res.hits.length) {
      return '<section class="card empty"><span class="empty-icon">' + ui.icon("search", 22) + '</span><h2 class="empty-title">Nothing matches \u201c' + esc(q || "these filters") + '\u201d.</h2>' +
        '<p class="empty-line">Try a name or a source.</p><button type="button" class="btn" data-action="search-clear">Clear search</button></section>';
    }
    var html = '<p class="rcount" aria-live="polite">' + res.hits.length + (res.hits.length === 1 ? " result" : " results") + (q ? " for \u201c" + esc(q) + "\u201d" : "") + '</p><div class="card lcard">';
    res.hits.forEach(function (h) {
      var it = h.item, why = h.done ? (it.doneByMe ? "Marked done by you" : "Finished " + ui.when(it.doneAt)) : h.r ? h.r.short : "Snoozed";
      var tag = h.done ? '<span class="rtag rtag-done">DONE</span>' : h.snoozed ? '<span class="rtag">SNOOZED</span>' : "";
      var snip = h.textHit ? snippet(it.text, toks) : "";
      html += '<a class="frow srow" href="#/item/' + encodeURIComponent(it.id) + '">' +
        (it.owner ? ui.avatar(it.owner, 32) : '<span class="av" style="width:32px;height:32px;font-size:13px;background:' + (it.severity === "critical" ? WR.COLORS.red : "#CBD5E1") + '" aria-hidden="true">' + (it.severity === "critical" ? "!" : "?") + "</span>") +
        '<span class="frow-text"><span class="frow-title">' + hl(it.title, toks) + "</span>" +
        '<span class="frow-why srow-meta">' + hl(it.id, toks) + " \u00b7 " + hl(it.source, toks) + (h.owner ? " \u00b7 " + hl(h.owner, toks) : "") + (h.byHit ? " \u00b7 from " + hl(it.raisedBy, toks) : "") + " \u00b7 " + esc(why) + "</span>" +
        (snip ? '<span class="srow-snip">' + hl(snip, toks) + "</span>" : "") + "</span>" +
        tag + ui.sourceIcon(it.source, 14) + "</a>";
    });
    return html + "</div>";
  }

  function filters() {
    var h = '<div class="sfilters" role="group" aria-label="Filter results"><div class="fgroup"><span class="label">Source</span>' +
      '<button type="button" class="fbtn" data-action="search-src" data-arg="" data-key="fs-all" aria-pressed="' + !S.src + '">All</button>';
    WR.SOURCES.forEach(function (s) {
      h += '<button type="button" class="fbtn" data-action="search-src" data-arg="' + s + '" data-key="fs-' + s + '" aria-pressed="' + (S.src === s) + '">' + ui.sourceIcon(s, 14) + s + "</button>";
    });
    h += '</div><div class="fgroup"><span class="label">Status</span>';
    STATUSES.forEach(function (st) {
      h += '<button type="button" class="fbtn" data-action="search-status" data-arg="' + st[0] + '" data-key="ft-' + st[0] + '" aria-pressed="' + (S.status === st[0]) + '">' + st[1] + "</button>";
    });
    return h + "</div></div>";
  }

  WR.actions["search-src"] = function (v) { S.src = v; WR.refresh(); };
  WR.actions["search-status"] = function (v) { S.status = v; WR.refresh(); };
  WR.actions["search-try"] = function (v) { S.q = v; WR.refresh(); focusBox(); };
  WR.actions["search-clear"] = function () { S.q = ""; S.src = ""; S.status = "all"; WR.refresh(); focusBox(); };

  function focusBox() { var b = document.getElementById("searchBox"); if (b) { b.focus(); b.setSelectionRange(b.value.length, b.value.length); } }
  WR.focusSearch = focusBox;

  // Typing updates only the results, so the box never loses your cursor
  document.addEventListener("input", function (e) {
    if (!e.target || e.target.id !== "searchBox") return;
    S.q = e.target.value;
    document.getElementById("searchResults").innerHTML = results(WR.model({ scenario: WR.state.scenario }));
  });

  WR.screens.search = {
    nav: "search",
    crumb: "Search",
    title: function () { return { a: "Search ", em: "everything", b: " across 4 sources" }; },
    render: function (m, ctx) {
      if (ctx.q != null && ctx.q !== S.q) S.q = ctx.q;
      return '<div class="sbox">' + ui.icon("search", 18) +
        '<input id="searchBox" class="sinput" type="search" autocomplete="off" spellcheck="false" placeholder="Search titles, messages, people, sources\u2026" aria-label="Search work" value="' + esc(S.q) + '"></div>' +
        filters() + '<div id="searchResults">' + results(m) + "</div>";
    },
    after: function () { focusBox(); }
  };
})();
