/*
  WorkRadar app frame: side menu, header, and switching screens by the part of the address after "#".

    #/            Dashboard
    #/feed        All work         (#/feed?src=Slack filters by source)
    #/needs       Needs you
    #/done        Done since Friday
    #/team        Team
    #/search      Search                (Ctrl K opens it from anywhere)
    #/item/<id>   One item, shown on the feed

  Each screen lives in js/screens/ and registers itself on WR.screens.
*/
(function () {
  var WR = window.WR, ui = WR.ui, esc = ui.esc;
  WR.state = { scenario: { preset: null, candidate: null }, radarPick: null, pick: null, reply: null, replyText: {}, panel: null, reassign: null, fyiOpen: false, sumOpen: false };   // things that last only while the page is open
  WR.actions = WR.actions || {};                    // screens add their button actions here
  var sideEl = document.getElementById("side");
  var headEl = document.getElementById("pageHead");
  var screenEl = document.getElementById("screen");
  var sheetEl = document.getElementById("sheet");
  var aboutEl = document.getElementById("about");
  var pillsEl = document.getElementById("topPills");
  var firstRender = true;

  // ---- Address -> which screen ----
  function parseRoute() {
    var raw = location.hash.replace(/^#/, "") || "/";
    var parts = raw.split("?");
    var path = parts[0].replace(/\/+$/, "") || "/";
    var params = new URLSearchParams(parts[1] || "");
    var ctx = { path: path, src: params.get("src"), tab: params.get("tab"), from: params.get("from"), q: params.get("q"), itemId: null };
    var name = null;
    if (path === "/") name = "dashboard";
    else if (path === "/feed") name = "feed";
    else if (path === "/needs") name = "needs";
    else if (path === "/done") name = "done";
    else if (path === "/team") name = "team";
    else if (path === "/activity") name = "activity";
    else if (path === "/search") name = "search";
    else if (/^\/item\/[^/]+$/.test(path)) { name = ctx.from === "needs" ? "needs" : "feed"; ctx.itemId = decodeURIComponent(path.slice(6)); }
    if (ctx.src && WR.SOURCES.indexOf(ctx.src) < 0) ctx.src = null;
    return { name: name, ctx: ctx };
  }

  // ---- Side menu ----
  var NAV = [
    { id: "dash", label: "Dashboard", href: "#/", icon: "dash" },
    { id: "feed", label: "All work", href: "#/feed", icon: "feed" },
    { id: "needs", label: "Needs you", href: "#/needs", icon: "needs" },
    { id: "done", label: "Done", href: "#/done", icon: "done" },
    { id: "activity", label: "Activity", href: "#/activity", icon: "activity" },
    { id: "team", label: "Team", href: "#/team", icon: "team" },
    { id: "search", label: "Search", href: "#/search", icon: "search" }
  ];

  function renderSide(m, activeNav, ctx) {
    var counts = { feed: m.open.length, needs: m.needs.length, done: m.doneCount, team: m.team.length, activity: WR.activityToday().length };
    var html = '<a class="logo" href="#/" aria-label="WorkRadar home"><span class="logo-mark" aria-hidden="true"></span>' +
      '<span class="logo-text"><span class="logo-name">WorkRadar</span><span class="logo-sub">Payments team</span></span></a>';

    html += '<p class="label">Workspace</p><nav class="nav" aria-label="Screens">';
    NAV.forEach(function (n) {
      var badge = n.id === "search" ? '<span class="nav-count kbd">Ctrl K</span>'
        : counts[n.id] != null ? '<span class="nav-count">' + counts[n.id] + "</span>" : "";
      html += '<a class="nav-row" href="' + n.href + '"' + (n.id === activeNav ? ' aria-current="page"' : "") + ">" +
        ui.icon(n.icon) + '<span class="nav-text">' + n.label + "</span>" + badge + "</a>";
    });
    html += "</nav>";

    html += '<p class="label">Sources · demo data</p><nav class="nav" aria-label="Sources">';
    WR.SOURCES.forEach(function (s) {
      var on = activeNav === "feed" && ctx.src === s;
      html += '<a class="src-row" href="#/feed?src=' + s + '"' + (on ? ' aria-current="true"' : "") + ">" +
        ui.sourceIcon(s, 16) + '<span class="src-name">' + s +
        '</span><span class="src-n">' + m.bySource[s] + "</span></a>";
    });
    html += "</nav>";

    // Launch callout: counted from the data
    var L = m.launch, segs = "";
    for (var i = 0; i < L.total; i++) {
      var cls = i < L.done ? "done" : i < L.done + L.blocked ? "blocked" : "";
      segs += '<span class="seg ' + cls + '"></span>';
    }
    var avs = L.blockedOwners.map(function (id) { return ui.avatar(id, 24); }).join("");
    html += '<a class="launch" href="#/feed?tab=blocked">' +
      '<p class="launch-title">UPI AutoPay &middot; Thu 17 Dec</p>' +
      '<p class="launch-sub">' + L.done + " of " + L.total + " tasks done</p>" +
      '<div class="segs" aria-hidden="true">' + segs + "</div>" +
      '<div class="launch-foot">' + avs + (L.blocked ? '<span class="launch-note">' + L.blocked + " blocked</span>" : "") + "</div></a>";

    html += '<div class="side-spacer"></div>' +
      '<button class="built-by" type="button" id="aboutOpen">Built by <strong>Mohit Khandelwal</strong></button>';
    sideEl.innerHTML = html;
    document.getElementById("aboutOpen").addEventListener("click", openAbout);

    // Phone top bar: a swipeable row of menu pills
    pillsEl.innerHTML = NAV.map(function (n) {
      var c = counts[n.id] != null ? '<span class="pill-n">' + counts[n.id] + "</span>" : "";
      return '<a class="npill" href="' + n.href + '"' + (n.id === activeNav ? ' aria-current="page"' : "") + ">" + n.label + c + "</a>";
    }).join("");
    var cur = pillsEl.querySelector('[aria-current="page"]');
    if (cur && cur.scrollIntoView) { var left = cur.offsetLeft - 12; if (Math.abs(pillsEl.scrollLeft - left) > 40) pillsEl.scrollLeft = left; }
  }

  // ---- Header ----
  function renderHead(m, screen, ctx) {
    var t = screen.title(m, ctx);
    var crumb = 'Mon 14 Dec · 9:00 am<span class="cr-team"> · Payments team</span> · ' + esc(typeof screen.crumb === "function" ? screen.crumb(m) : screen.crumb);
    headEl.innerHTML =
      '<div class="page-head-text"><p class="label crumb">' + crumb + "</p>" +
      '<h1 class="page-title" id="pageTitle" tabindex="-1">' + esc(t.a) + '<em' + (t.tone ? ' class="tone-' + t.tone + '"' : "") + ">" + esc(t.em) + "</em>" + esc(t.b) + "</h1></div>" +
      '<button class="searchbox" type="button" id="headSearch" aria-label="Search work, shortcut Ctrl K">' + ui.icon("search", 18) +
      '<span class="searchbox-text">Search work…</span><span class="kbd">Ctrl K</span></button>';
    document.getElementById("headSearch").addEventListener("click", function () { location.hash = "#/search"; });
  }

  // ---- Draw the current screen ----
  // animate = true when we arrive on a screen; false when the same screen just updates (so nothing replays)
  function render(animate) {
    var route = parseRoute();
    var m = WR.model({ scenario: WR.state.scenario });
    var focusKey = !animate && document.activeElement ? document.activeElement.getAttribute("data-key") : null;
    var scrollTop = sheetEl.scrollTop;
    var screen = route.name && WR.screens[route.name];

    if (!screen) {
      screen = {
        nav: "dash", crumb: "Not found",
        title: function () { return { a: "We can't find ", em: "that page", b: "" }; },
        render: function () { return ui.placeholder("search", "That page doesn't exist", "The address may be mistyped. The dashboard is a good place to start.", "#/", "Back to the dashboard"); }
      };
    }

    renderSide(m, screen.nav, route.ctx);
    renderHead(m, screen, route.ctx);
    screenEl.innerHTML = screen.render(m, route.ctx);
    if (WR.renderPanel) WR.renderPanel(m);

    document.title = (typeof screen.crumb === "function" ? "Dashboard" : screen.crumb) + " · WorkRadar";

    if (animate) {
      // The first 5 blocks rise in one after another (switched off by "reduced motion" in the CSS)
      var kids = [headEl.firstElementChild].concat(Array.prototype.slice.call(screenEl.children)).slice(0, 5);
      kids.forEach(function (el, i) { if (el) { el.style.setProperty("--i", i); el.classList.add("rise"); } });
      ui.countUp(screenEl);
      sheetEl.scrollTop = 0;
      if (!firstRender) document.getElementById("pageTitle").focus({ preventScroll: true });
    } else {
      sheetEl.scrollTop = scrollTop;                       // stay where you were
      if (focusKey) { var again = document.querySelector('[data-key="' + focusKey + '"]'); if (again) again.focus({ preventScroll: true }); }
    }
    firstRender = false;
    if (screen.after && animate) screen.after(m, route.ctx);
    if (WR.scheduleWake) WR.scheduleWake();
  }

  // Redraw the current screen after something changed, without replaying the animations
  WR.refresh = function () { render(false); };

  // Every button with data-action="name" and data-arg="value" calls WR.actions.name(value)
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-action]");
    if (!el || !el.closest("#screen, #panelRoot") || !WR.actions[el.getAttribute("data-action")]) return;
    e.preventDefault();
    WR.actions[el.getAttribute("data-action")](el.getAttribute("data-arg"), el);
  });

  // ---- About panel ----
  function openAbout() { if (!aboutEl.open) aboutEl.showModal(); }
  function closeAbout() { if (aboutEl.open) aboutEl.close(); }
  document.getElementById("aboutClose").addEventListener("click", closeAbout);
  document.getElementById("aboutOpen2").addEventListener("click", openAbout);
  aboutEl.addEventListener("click", function (e) { if (e.target === aboutEl) closeAbout(); }); // click on the dim area

  // ---- Phone menu ----


  // ---- Ctrl K from anywhere ----
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      closeAbout();
      if (location.hash.replace(/\?.*/, "") === "#/search") { if (WR.focusSearch) WR.focusSearch(); } else location.hash = "#/search";
    }
  });

  window.addEventListener("hashchange", function () { WR.state.pick = null; WR.state.panel = null; WR.state.reassign = null; WR.state.reply = null; WR.state.resetAsk = false; render(true); });
  render(true);
})();
