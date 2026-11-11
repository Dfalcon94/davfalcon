/* Kit: the tools every film uses, with the house rules of motion built in. Load it before the film's script.

   A film is a page with one function, seek(seconds), that draws any moment from nothing:
   no timers, no CSS transitions, no state carried from one frame to the next. That is what
   lets render.js step through it frame by frame, at any frame rate, and get the same film every time.

   The rules (reference/movimiento.md):
     1. Anything important stays on screen, settled, for HOLD seconds or longer.
     2. Nothing moves linearly. Things arrive in IN seconds with a slight overshoot and leave in OUT.
     3. A press always dips. A pointer never travels in a straight line.
     4. Nothing ever comes to a complete stop: once settled, an element keeps a small drift (alive). */
window.Kit = (function () {
  "use strict";
  var qs = new URLSearchParams(location.search);
  var W = +qs.get("w") || innerWidth, H = +qs.get("h") || innerHeight;
  // u: one design pixel. Lay out in rem on a board 1080 wide (portrait) or 1080 tall (landscape).
  var u = Math.min(W, H) / 1080;
  document.documentElement.style.fontSize = u + "px";
  var LAND = W > H;
  if (LAND) document.body.classList.add("land");

  var IN = .5, OUT = .3, HOLD = 1.5;
  var OVERSHOOT = 1;   // how far arrivals pass their mark: 0 none, 1 about 4% (the default), 1.7 about 10%

  var css = document.createElement("style");
  css.textContent =
    ".w{display:inline-block;overflow:hidden;vertical-align:top;padding:.12em .05em .24em;margin:-.12em -.05em -.24em}" +
    ".w>i{display:inline-block;font-style:normal;will-change:transform}.dot{color:var(--accent)}" +
    ".caret{display:inline-block;width:.06em;height:.9em;background:var(--accent);vertical-align:-.08em;margin-left:.05em}" +
    ".pointer{position:absolute;left:0;top:0;z-index:50;pointer-events:none;will-change:transform}" +
    ".pointer.touch{width:64rem;height:64rem;margin:-32rem 0 0 -32rem;border-radius:50%;background:rgba(255,255,255,.28);border:2rem solid rgba(255,255,255,.75);box-shadow:0 0 0 var(--ring,0) rgba(255,255,255,var(--ring-a,0))}" +
    ".pointer.cursor{width:44rem;height:44rem}.pointer.cursor svg{width:100%;height:100%;display:block;filter:drop-shadow(0 3rem 6rem rgba(0,0,0,.45))}";
  document.head.appendChild(css);

  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(t, a, b) { return clamp((t - a) / (b - a)); }   // progress of t between a and b, 0..1
  function lerp(a, b, p) { return a + (b - a) * p; }
  var ease = {
    // arrivals: fast, a little past the mark, back
    over: function (x) { var c = OVERSHOOT; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
    out: function (x) { return x * x * x; },                                  // departures: accelerate away
    inOut: function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; },   // camera moves, wipes
    soft: function (x) { return 1 - Math.pow(1 - x, 3); },                    // fades, where an overshoot means nothing
    spring: function (x) { return x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(11 * x); }
  };
  // 0..1 as something arrives at t0 (IN seconds, with overshoot), and 0..1 as it leaves at t1 (OUT seconds)
  function enter(t, t0, dur) { return ease.over(seg(t, t0, t0 + (dur || IN))); }
  function exit(t, t1, dur) { return t1 == null ? 0 : ease.out(seg(t, t1, t1 + (dur || OUT))); }

  // Rule 4. A small drift that never settles: two slow waves out of step, so speed is never zero on both.
  // amount in design pixels (3 for blocks and images, 1.5 for text you have to read). seed: any number, different per element.
  function alive(t, seed, amount) {
    var a = (amount == null ? 3 : amount) * u, s = seed || 0;
    return "translate(" + (Math.sin(t * .71 + s) * a).toFixed(2) + "px," + (Math.cos(t * .53 + s * 1.7) * a).toFixed(2) + "px) scale(" + (1 + Math.sin(t * .37 + s * .6) * .004).toFixed(4) + ")";
  }

  // Rule 1, checked. Every important element reports when it is settled and when it starts to leave.
  var CHECKS = [], seen = {};
  function check(label, settled, leaves, wordCount, typed) {
    if (seen[label]) return; seen[label] = 1;
    var need = typed ? HOLD : Math.max(HOLD, .3 * (wordCount || 0)), got = leaves - settled;
    if (got < need - .001) CHECKS.push(label + ": on screen " + got.toFixed(2) + " s settled, needs " + need.toFixed(2) + " s");
  }

  // Split a line into words that rise out of a mask. opts.dot adds a full stop in the accent colour.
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
  // A headline: words in from t0 one after another, alive while it stays, out at t1 (pass the film's
  // end if it stays to the last frame). label names it in the hold check.
  function words(el, t, t0, t1, label, opts) {
    var stagger = opts && opts.stagger != null ? opts.stagger : .05, n = el._w.length;
    el._w.forEach(function (w, i) {
      var p = enter(t, t0 + i * stagger), q = exit(t, t1 == null ? null : t1 + i * .015);
      w.style.transform = "translateY(" + ((1 - p) * 125 - q * 125).toFixed(2) + "%)";
    });
    el.style.transform = alive(t, el._w.length + t0, 1.5);
    el.style.visibility = t >= t0 && (t1 == null || t < t1 + OUT + .1) ? "visible" : "hidden";
    if (label && t1 != null) check(label, t0 + (n - 1) * stagger + IN, t1, n);
  }
  // A block (paragraph, button, logo): fades in rising dist design pixels with overshoot, alive, out at t1.
  function block(el, t, t0, t1, label, opts) {
    var p = enter(t, t0), q = exit(t, t1), dist = (opts && opts.dist != null ? opts.dist : 40) * u;
    el.style.opacity = clamp(seg(t, t0, t0 + IN * .6) * (1 - q));
    el.style.transform = "translateY(" + ((1 - p) * dist - q * dist).toFixed(2) + "px) " + alive(t, t0 * 3.1, opts && opts.drift != null ? opts.drift : 1.5);
    el.style.visibility = t >= t0 && (t1 == null || t < t1 + OUT) ? "visible" : "hidden";
    if (label && t1 != null) check(label, t0 + IN, t1, opts && opts.words);
  }
  function show(el, on) { el.style.visibility = on ? "visible" : "hidden"; }
  // A line typed letter by letter from t0, the figure (if any) in its own span, a blinking caret after it.
  // Returns the moment it is complete. Style .fig in the film.
  function typed(el, t, t0, fig, rest, t1, label, perSecond) {
    var all = fig + rest, done = t0 + all.length / (perSecond || 40), n = Math.round(seg(t, t0, done) * all.length);
    var on = n < all.length || Math.floor((t - t0) / .55) % 2 === 0;
    el.innerHTML = '<span class="fig">' + all.slice(0, Math.min(n, fig.length)) + "</span>" + (n > fig.length ? all.slice(fig.length, n) : "") + '<span class="caret" style="opacity:' + (on ? 1 : 0) + '"></span>';
    el.style.transform = alive(t, 9.3, 1.5);
    if (label && t1 != null) check(label, done, t1, 0, true);
    return done;
  }

  // Rule 3. How far something is pressed in at t for a press at t0: down fast, back with a small bounce.
  // Scale the pressed thing by (1 - .05 * press) and the pointer by (1 - .18 * press).
  function press(t, t0) {
    var x = t - t0;
    if (x <= 0 || x >= .42) return 0;
    return x < .09 ? ease.inOut(x / .09) : 1 - ease.over((x - .09) / .33);
  }
  // A pointer: "touch" (a finger dot, for phones and tablets) or "cursor" (an arrow, for web and desktop).
  function pointer(kind) {
    var el = document.createElement("div"); el.className = "pointer " + (kind === "cursor" ? "cursor" : "touch");
    if (kind === "cursor") el.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 2.5v17l4.6-4.2 3 6.6 2.6-1.2-3-6.5 6.3-.4z" fill="#fff" stroke="#000" stroke-width="1.3" stroke-linejoin="round"/></svg>';
    el._kind = kind; document.body.appendChild(el); return el;
  }
  /* Move a pointer through stops: [{ t, x, y, tap }], x and y in canvas pixels, t the moment it arrives.
     It appears just before its first move, travels each leg along a curve (never a straight line),
     dips on every tap, and keeps a small tremor while it waits. Returns { x, y, press }. */
  function point(el, t, stops) {
    var first = stops[0], last = stops[stops.length - 1], x = first.x, y = first.y, pr = 0;
    for (var i = 1; i < stops.length; i++) {
      var a = stops[i - 1], b = stops[i], dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy);
      var dur = Math.min(.9, Math.max(.45, dist / (1400 * u))), p = ease.inOut(seg(t, b.t - dur, b.t));
      if (t < b.t - dur) break;
      var bend = dist * .2 * (i % 2 ? 1 : -1), mx = (a.x + b.x) / 2 - dy / (dist || 1) * bend, my = (a.y + b.y) / 2 + dx / (dist || 1) * bend;
      x = (1 - p) * (1 - p) * a.x + 2 * (1 - p) * p * mx + p * p * b.x; y = (1 - p) * (1 - p) * a.y + 2 * (1 - p) * p * my + p * p * b.y;
    }
    var ring = 0;
    stops.forEach(function (s) { if (s.tap) { pr = Math.max(pr, press(t, s.t)); var r = seg(t, s.t, s.t + .5); if (r > 0 && r < 1) ring = r; } });
    x += Math.sin(t * 1.9) * 2 * u; y += Math.cos(t * 1.4) * 2 * u;
    var a0 = seg(t, first.t - .35, first.t - .05) * (1 - seg(t, last.t + .55, last.t + .85));
    el.style.opacity = a0; el.style.transform = "translate(" + x.toFixed(2) + "px," + y.toFixed(2) + "px) scale(" + (1 - .18 * pr).toFixed(3) + ")";
    el.style.setProperty("--ring", (ease.soft(ring) * 46 * u).toFixed(1) + "px"); el.style.setProperty("--ring-a", ring ? (.4 * (1 - ring)).toFixed(3) : 0);
    return { x: x, y: y, press: pr };
  }

  // Register the film. fonts: CSS font shorthands to wait for, e.g. ['200 40px "Brand"'].
  // Opened by hand the film plays on a loop; with ?render in the address it waits for render.js.
  function film(duration, seek, fonts) {
    function at(t) { seek(Math.max(0, Math.min(duration, t))); }
    window.seek = at; window.DURATION = duration; window.CHECKS = CHECKS;
    var waits = (fonts || []).map(function (f) { return document.fonts.load(f); })
      .concat(Array.prototype.slice.call(document.images).map(function (im) { return im.decode().catch(function () {}); }));
    window.ready = Promise.all(waits).then(function () { for (var s = 0; s <= duration; s += .25) at(s); at(0); if (CHECKS.length) console.warn("Hold rule:\n" + CHECKS.join("\n")); });
    if (!qs.has("render")) window.ready.then(function () { var t0 = performance.now(); (function tick(now) { at(((now - t0) / 1000) % duration); requestAnimationFrame(tick); })(t0); });
  }
  return { qs: qs, W: W, H: H, u: u, LAND: LAND, IN: IN, OUT: OUT, HOLD: HOLD, setOvershoot: function (c) { OVERSHOOT = c; },
    clamp: clamp, seg: seg, lerp: lerp, ease: ease, enter: enter, exit: exit, alive: alive, check: check,
    split: split, words: words, block: block, show: show, typed: typed, press: press, pointer: pointer, point: point, film: film };
})();
