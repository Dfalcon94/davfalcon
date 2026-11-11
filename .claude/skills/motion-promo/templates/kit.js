/* Kit: the small set of tools every film uses. Load it before the film's own script.
   A film is a page with one function, seek(seconds), that draws any moment from nothing:
   no timers, no CSS transitions, no state carried from one frame to the next. That is what
   lets render.js step through it frame by frame and get the same film every time. */
window.Kit = (function () {
  "use strict";
  var qs = new URLSearchParams(location.search);
  var W = +qs.get("w") || innerWidth, H = +qs.get("h") || innerHeight;
  // u: one design pixel. Lay out on a 1080-wide (portrait) or 1080-tall (landscape) board in rem.
  var u = Math.min(W, H) / 1080;
  document.documentElement.style.fontSize = u + "px";
  var LAND = W > H;
  if (LAND) document.body.classList.add("land");

  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  // progress of t between a and b, 0..1
  function seg(t, a, b) { return clamp((t - a) / (b - a)); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  var ease = {
    outCubic: function (x) { return 1 - Math.pow(1 - x, 3); },
    inCubic: function (x) { return x * x * x; },
    inOut: function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; },
    outExpo: function (x) { return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x); },   // arrivals
    outBack: function (x) { var c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
    spring: function (x) { return x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(11 * x); }
  };

  // Split a line into words that rise out of a mask. opts.dot adds a full stop in the accent colour.
  // Needs this CSS:  .w{display:inline-block;overflow:hidden;vertical-align:top;padding:.1em .05em .22em;margin:-.1em -.05em -.22em}
  //                  .w>i{display:inline-block;font-style:normal}   .dot{color:var(--accent)}
  function split(el, text, opts) {
    el.textContent = "";
    var list = text.split(" ");
    list.forEach(function (word, i) {
      var w = document.createElement("span"), inner = document.createElement("i");
      w.className = "w"; inner.textContent = word;
      if (opts && opts.dot && i === list.length - 1) { var d = document.createElement("span"); d.className = "dot"; d.textContent = "."; inner.appendChild(d); }
      w.appendChild(inner); el.appendChild(w);
      if (i < list.length - 1) el.appendChild(document.createTextNode(" "));
    });
    el._w = Array.prototype.slice.call(el.querySelectorAll(".w > i"));
  }
  // Words in from t0, one after another; out at t1 if given.
  function words(el, t, t0, stagger, dur, t1) {
    el._w.forEach(function (w, i) {
      var p = ease.outExpo(seg(t, t0 + i * stagger, t0 + i * stagger + dur));
      var q = t1 == null ? 0 : ease.inCubic(seg(t, t1 + i * .03, t1 + i * .03 + .35));
      w.style.transform = "translateY(" + ((1 - p) * 120 - q * 120) + "%)";
    });
  }
  // A block that fades in while rising dist design pixels.
  function fade(el, p, dist) { el.style.opacity = p; el.style.transform = "translateY(" + (1 - p) * (dist == null ? 36 : dist) * u + "px)"; }
  function show(el, on) { el.style.visibility = on ? "visible" : "hidden"; }
  // A line typed letter by letter from t0, the figure (if any) in its own span, a blinking caret after it.
  // Needs CSS for .fig and .caret.
  function typed(el, t, t0, fig, rest, perSecond) {
    var all = fig + rest, n = Math.round(seg(t, t0, t0 + all.length / (perSecond || 30)) * all.length);
    var on = n < all.length || Math.floor((t - t0) / .55) % 2 === 0;
    el.innerHTML = '<span class="fig">' + all.slice(0, Math.min(n, fig.length)) + "</span>" + (n > fig.length ? all.slice(fig.length, n) : "") + '<span class="caret" style="opacity:' + (on ? 1 : 0) + '"></span>';
  }
  // Register the film. fonts: CSS font shorthands to wait for, e.g. ['200 40px "Geist"'].
  // Opened by hand the film plays on a loop; with ?render in the address it waits for render.js.
  function film(duration, seek, fonts) {
    function at(t) { seek(Math.max(0, Math.min(duration, t))); }
    window.seek = at; window.DURATION = duration;
    var waits = (fonts || []).map(function (f) { return document.fonts.load(f); })
      .concat(Array.prototype.slice.call(document.images).map(function (im) { return im.decode().catch(function () {}); }));
    window.ready = Promise.all(waits).then(function () { at(0); });
    if (!qs.has("render")) window.ready.then(function () { var t0 = performance.now(); (function tick(now) { at(((now - t0) / 1000) % duration); requestAnimationFrame(tick); })(t0); });
  }
  return { qs: qs, W: W, H: H, u: u, LAND: LAND, clamp: clamp, seg: seg, lerp: lerp, ease: ease, split: split, words: words, fade: fade, show: show, typed: typed, film: film };
})();
