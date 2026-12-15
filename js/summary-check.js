/*
  Checks an AI summary before anyone sees it. Used twice: by the online helper (api/summary.js) and by the page.
  An answer passes only if it is the right shape and every item id it names is a real one that was sent.
    check(answer, allowedIds) -> { ok: true, lines: [{ text, ids }] }  or  { ok: false, reason: "..." }
*/
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.WR_SUMMARY_CHECK = factory();
})(typeof self !== "undefined" ? self : this, function () {
  var MAX_LINES = 5, MAX_TEXT = 240, MAX_IDS = 4;
  var ID_IN_TEXT = /\b[A-Z]{2,3}-\d+\b/g;

  function check(answer, allowedIds) {
    var allowed = {};
    (allowedIds || []).forEach(function (id) { allowed[id] = true; });
    if (!answer || typeof answer !== "object" || !Array.isArray(answer.lines)) return { ok: false, reason: "wrong shape" };
    if (answer.lines.length === 0) return { ok: false, reason: "no lines" };
    if (answer.lines.length > MAX_LINES) return { ok: false, reason: "more than 5 lines" };
    var out = [];
    for (var i = 0; i < answer.lines.length; i++) {
      var l = answer.lines[i];
      if (!l || typeof l.text !== "string" || !Array.isArray(l.ids)) return { ok: false, reason: "line " + (i + 1) + " has the wrong shape" };
      var text = l.text.replace(/\s+/g, " ").trim();
      if (!text) return { ok: false, reason: "line " + (i + 1) + " is empty" };
      if (text.length > MAX_TEXT) return { ok: false, reason: "line " + (i + 1) + " is too long" };
      if (/[<>]|https?:|www\./i.test(text)) return { ok: false, reason: "line " + (i + 1) + " has a link or markup" };
      if (l.ids.length < 1 || l.ids.length > MAX_IDS) return { ok: false, reason: "line " + (i + 1) + " must name 1 to 4 items" };
      var ids = [];
      for (var j = 0; j < l.ids.length; j++) {
        if (typeof l.ids[j] !== "string" || !allowed[l.ids[j]]) return { ok: false, reason: "line " + (i + 1) + " names an item that does not exist: " + String(l.ids[j]).slice(0, 20) };
        if (ids.indexOf(l.ids[j]) < 0) ids.push(l.ids[j]);
      }
      var inText = text.match(ID_IN_TEXT) || [];
      for (var k = 0; k < inText.length; k++) {
        if (!allowed[inText[k]]) return { ok: false, reason: "line " + (i + 1) + " mentions an item that does not exist: " + inText[k] };
      }
      out.push({ text: text, ids: ids });
    }
    return { ok: true, lines: out };
  }

  return { check: check, MAX_LINES: MAX_LINES };
});
