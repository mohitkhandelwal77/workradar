/* Small helpers that build pieces of the page: text safety, avatars, icons, calm placeholder cards. */
(function () {
  var WR = (window.WR = window.WR || { screens: {} });
  WR.actions = WR.actions || {};   // button actions that screens register (see app.js)

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // A coloured circle with a near-black letter (never coloured text)
  function avatar(personId, size) {
    var letter = personId === "mohit" ? "Y" : WR.personName(personId).charAt(0).toUpperCase();
    var px = size || 28;
    return '<span class="av" style="width:' + px + "px;height:" + px + "px;font-size:" + Math.max(11, Math.round(px * 0.42)) +
      "px;background:" + (WR.PERSON_COLORS[personId] || "#CBD5E1") + '" aria-hidden="true">' + letter + "</span>";
  }

  var ICONS = {
    dash: "M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z",
    feed: "M3 5h14M3 10h10M3 15h6",
    needs: "M10 2.5a7.5 7.5 0 100 15 7.5 7.5 0 000-15zM10 6v5M10 13.5v.5",
    team: "M7 9a3 3 0 100-6 3 3 0 000 6zM2 17c0-3 2-5 5-5s5 2 5 5M14 8a2.5 2.5 0 100-5M15 12c2 .5 3 2.3 3 5",
    search: "M9 14.5a5.5 5.5 0 100-11 5.5 5.5 0 000 11zM13 13l4 4",
    done: "M4 10.5l4 4 8-9",
    activity: "M10 2.5a7.5 7.5 0 100 15 7.5 7.5 0 000-15zM10 5.5V10l3 2",
    info: "M10 2.5a7.5 7.5 0 100 15 7.5 7.5 0 000-15zM10 9v5M10 6v.5"
  };
  function icon(name, size) {
    var s = size || 20;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ICONS[name] + '"/></svg>';
  }

  // A calm card: icon, one line, one next step
  function placeholder(iconName, title, line, linkHref, linkText) {
    return '<section class="card empty">' +
      '<span class="empty-icon">' + icon(iconName, 22) + "</span>" +
      '<h2 class="empty-title">' + esc(title) + "</h2>" +
      '<p class="empty-line">' + esc(line) + "</p>" +
      (linkHref ? '<a class="btn" href="' + esc(linkHref) + '">' + esc(linkText) + "</a>" : "") +
      "</section>";
  }

  WR.ui = { esc: esc, avatar: avatar, icon: icon, placeholder: placeholder };
})();

/* More helpers: item chips, status chips, Undo toast, number count-up. */
(function () {
  var WR = window.WR, ui = WR.ui, esc = ui.esc;

  // Item id in a small clickable chip. Opens the item.
  ui.idChip = function (id) {
    var it = WR.byIdAll && WR.byIdAll[id];
    var dot = it ? ui.sourceIcon(it.source, 13) : "";
    return '<a class="id-chip" href="#/item/' + encodeURIComponent(id) + '">' + dot + '<span class="mono">' + esc(id) + "</span></a>";
  };

  // dot + tinted fill + border + CAPS text, always one line
  ui.statusChip = function (text, color) {
    return '<span class="status-chip" style="--tone:' + color + '"><span class="dot" style="background:' + color + '"></span>' + esc(text) + "</span>";
  };

  // A time in India time, e.g. "Sun 13 Dec, 4:30 pm" (dateOnly: "Tue 15 Dec")
  ui.when = function (iso, dateOnly) {
    if (!iso) return "";
    var d = new Date(iso), o = { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short" };
    var day = d.toLocaleDateString("en-GB", o).replace(",", "");
    if (dateOnly) return day;
    return day + ", " + d.toLocaleTimeString("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" }).toLowerCase();
  };

  ui.clock = function (ms) { return new Date(ms).toLocaleTimeString("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" }).toLowerCase(); };

  ui.reducedMotion = function () {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  };

  // Count a number up from 0 (shows the final number at once if "reduced motion" is on)
  ui.countUp = function (root) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-count]"), function (el) {
      var to = parseInt(el.getAttribute("data-count"), 10);
      if (ui.reducedMotion() || !to) { el.textContent = to; return; }
      var start = null, dur = 700;
      function step(t) {
        if (start === null) start = t;
        var k = Math.min((t - start) / dur, 1), eased = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(to * eased);
        if (k < 1) requestAnimationFrame(step); else el.textContent = to;
      }
      el.textContent = 0;
      requestAnimationFrame(step);
    });
  };

  // Dark pill at the bottom centre, with Undo. Stays for 5 seconds.
  var toastEl = null, toastTimer = null;
  ui.toast = function (message, undoFn, link) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    clearTimeout(toastTimer);
    toastEl.innerHTML = '<span class="toast-text">' + esc(message) + "</span>" +
      (link ? '<a class="toast-link" href="' + esc(link.href) + '">' + esc(link.label) + "</a>" : "") +
      (undoFn ? '<button type="button" class="toast-undo">Undo</button>' : "");
    toastEl.classList.remove("show"); void toastEl.offsetWidth; toastEl.classList.add("show");
    if (undoFn) {
      toastEl.querySelector(".toast-undo").addEventListener("click", function () {
        clearTimeout(toastTimer); toastEl.classList.remove("show"); undoFn();
      });
    }
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 5000);
  };
})();
