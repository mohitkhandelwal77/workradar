/*
  The ready-made ("backup") summary. Written by hand from the pretend data.
  Prompt 9 adds the real AI summary; this one shows whenever the AI is slow, fails, or names an item that doesn't exist.
  Every line names the items it is based on, and the page checks that those items are real.
*/
(function () {
  window.WR = window.WR || { screens: {} };
  WR.FALLBACK_SUMMARY = [
    { text: "A production alert has no owner. Payment callback failures are up 4% in the last hour.", ids: ["EM-3"] },
    { text: "Three people are blocked: Kavya (waiting on Nikhil, who is on leave), Rohan (no sandbox key) and Meghna (broken staging build).", ids: ["JI-231", "JI-238", "JI-240"] },
    { text: "Farhan is the bottleneck. His staging fix and the sandbox key would free two people.", ids: ["GH-94", "JI-238"] },
    { text: "You owe two answers: approve the launch checklist today and give Product a go / no-go by tomorrow.", ids: ["SL-3", "EM-4"] },
    { text: "Two pull requests have waited over 24 hours for review, including the AutoPay retry logic due tomorrow.", ids: ["GH-88", "GH-92"] }
  ];
})();
