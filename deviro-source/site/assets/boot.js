(function () {
  var d = document.documentElement;
  try { if (typeof window.IntersectionObserver === "function") d.className += " dv-io"; } catch (e) {}
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function panel(title, body) {
    var t = document.getElementById("dv-alert");
    if (!t) {
      t = document.createElement("div"); t.id = "dv-alert"; t.setAttribute("role", "alert");
      t.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483647;max-height:55vh;overflow:auto;-webkit-overflow-scrolling:touch;background:#13203B;color:#F7F5F0;border:1px solid #9E7B4F;border-radius:16px;padding:14px 16px;font:13px/1.5 -apple-system,system-ui,sans-serif;box-shadow:0 24px 48px rgba(0,0,0,.45)";
      (document.body || d).appendChild(t);
    }
    t.innerHTML = '<div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start"><strong style="font-size:14px">' + esc(title) + '</strong><button type="button" onclick="this.parentNode.parentNode.remove()" style="flex:none;border:0;background:none;color:#D2B07C;font:600 13px -apple-system,system-ui,sans-serif;padding:0;cursor:pointer">Dismiss</button></div>' + body;
  }
  // Static mode: if the app can't start, make the pre-rendered page fully visible.
  function staticMode() {
    if (window.__dvMounted) return;
    d.className = d.className.replace(/\bdv-io\b/g, "") + " dv-static";
  }
  window.__dvStaticMode = staticMode;
  window.__dvFatal = function (err, where, extra) {
    try {
      staticMode();
      var msg = (err && err.message) || String(err);
      var stack = (err && err.stack) || "";
      var started = !!window.__dvMounted;
      var title = started ? "Something went wrong" : "Interactive features couldn't start in this browser";
      var note = started ? "" : '<p style="margin:6px 0 0;color:#C3CBD8">You are seeing the static version of the site. Contact: info.deviro@gmail.com</p>';
      panel(title, note + '<p style="margin:10px 0 0;font-weight:600">' + esc(msg) + '</p><pre style="margin:8px 0 0;white-space:pre-wrap;word-break:break-word;font:11px/1.5 ui-monospace,Menlo,monospace;color:#C3CBD8">' + esc(stack) + (extra ? "\n\n" + esc(extra) : "") + "\n\n" + esc(where || "") + " · " + esc(navigator.userAgent) + "</pre>");
    } catch (e) {}
  };
  window.addEventListener("error", function (e) {
    if (!e || (e.message && /ResizeObserver loop/i.test(e.message))) return;
    if (e.target && e.target !== window && e.target.tagName) return; // resource load errors (images) are handled in-app
    window.__dvFatal(e.error || e.message, "window.onerror" + (e.filename ? " " + e.filename + ":" + e.lineno : ""));
  }, true);
  window.addEventListener("unhandledrejection", function (e) { window.__dvFatal(e && e.reason, "unhandled promise rejection"); });
  setTimeout(function () {
    if (!window.__dvMounted) staticMode();
    if (!window.__dvMounted && !document.getElementById("dv-alert")) {
      panel("Interactive features are taking long to start", '<p style="margin:6px 0 0;color:#C3CBD8">The static version is shown meanwhile. Reloading usually helps.</p>');
    }
  }, 15000);
})();