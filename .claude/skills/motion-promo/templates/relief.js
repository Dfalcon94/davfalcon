/* Relief: drawings made of solids whose faces are the colour of the page, so only their
   edges show and whatever is behind stays hidden. Thin lines, no shading, one slow turn.

   A drawing is a list of prisms. A prism is a flat outline on the ground (points [x, z])
   raised from height y0 to y1, plus an order o in 0..1 that says when it rises.
   To add a drawing, add a function to SHAPES that returns { parts, yaw, zoom }:
     parts  the prisms, in any units (the drawing is centred and fitted for you)
     yaw    the angle it is first seen from, in radians (try ?yaw=1.2 in the address to look around)
     zoom   fine tuning of its size, 1 = fitted
   Keep to solids that do not pass through one another; they are painted far to near. */
window.Relief = (function () {
  "use strict";
  function prism(pts, y0, y1, o) { return { pts: pts, y0: y0, y1: y1, o: o == null ? 0 : o }; }
  function box(x0, x1, z0, z1, y0, y1, o) { return prism([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1, o); }
  // a regular outline with n sides, radius r, turned by a
  function ngon(n, r, a, cx, cz) { var p = []; for (var i = 0; i < n; i++) { var q = (a || 0) + i / n * 6.2832; p.push([(cx || 0) + Math.cos(q) * r, (cz || 0) + Math.sin(q) * r]); } return p; }

  var SHAPES = {
    // one curving flight of steps (progress, getting ahead)
    stair: function () {
      var a = [], N = 20, r1 = .45, r2 = 1.5, da = .15;
      for (var i = 0; i < N; i++) { var p = -.9 + i * da, q = p + da; a.push(prism([[Math.cos(p) * r1, Math.sin(p) * r1], [Math.cos(p) * r2, Math.sin(p) * r2], [Math.cos(q) * r2, Math.sin(q) * r2], [Math.cos(q) * r1, Math.sin(q) * r1]], i * .1 - .03, (i + 1) * .1, i / (N - 1))); }
      return { parts: a, yaw: 3.92, zoom: .74 };
    },
    // a month of days, some standing up (calendar, schedule, events)
    month: function () {
      var a = [], tall = { "0,4": .34, "0,5": .2, "0,6": .46, "1,0": .22, "1,1": .16, "1,2": .28, "1,3": .5, "1,4": .34, "2,0": .2, "2,4": .34, "3,4": .34 };
      for (var r = 0; r < 5; r++) for (var c = 0; c < 7; c++) { if (r === 4 && c > 1) continue; a.push(box(c * .4, c * .4 + .33, -r * .4, -r * .4 + .33, 0, tall[r + "," + c] || .035, (r * 7 + c) / 34)); }
      return { parts: a, yaw: -.42, zoom: 1.02 };
    },
    // one bar cut in four (a split, a budget, shares)
    split: function () {
      var a = [], w = [.14, .56, 1.05, 1.05], h = [.3, .5, .95, .7], x = 0;
      for (var i = 0; i < 4; i++) { a.push(box(x, x + w[i], 0, .62, 0, h[i], i / 3)); x += w[i] + .12; }
      return { parts: a, yaw: -.5, zoom: 1.05 };
    },
    // steps up to a flag (a goal, a plan, a launch)
    steps: function () {
      var a = [], N = 7, top = (N + 1) * .15;
      for (var i = 0; i < N; i++) a.push(box(i * .36, i * .36 + .36, 0, .9, 0, (i + 1) * .15, i / (N + 1)));
      a.push(box(N * .36, N * .36 + .8, 0, .9, 0, top, N / (N + 1)));
      a.push(box(N * .36 + .5, N * .36 + .53, .43, .46, top, top + .75, 1));
      a.push(box(N * .36 + .53, N * .36 + .8, .43, .46, top + .52, top + .75, 1));
      return { parts: a, yaw: -.55, zoom: .95 };
    },
    // twelve columns side by side (months, a chart, growth)
    bars: function () {
      var a = [], h = [.9, .78, .95, .74, .97, .8, 1.02, .78, .9, .93, .52, .05];
      for (var i = 0; i < 12; i++) a.push(box(i * .27, i * .27 + .18, 0, .18, 0, h[i], i / 11));
      return { parts: a, yaw: -.38, zoom: 1.05 };
    },
    // slabs stacked and turning as they climb (building, layers, a product taking shape)
    tower: function () {
      var a = [], N = 14;
      for (var i = 0; i < N; i++) a.push(prism(ngon(4, .7 - i * .018, i * .12), i * .16, i * .16 + .12, i / (N - 1)));
      return { parts: a, yaw: .5, zoom: .62 };
    },
    // a ring of standing stones (a circle of people, a community, a cycle)
    circle: function () {
      var a = [], N = 12;
      for (var i = 0; i < N; i++) { var q = i / N * 6.2832; a.push(prism(ngon(4, .16, q + .785, Math.cos(q) * 1.1, Math.sin(q) * 1.1), 0, .35 + .45 * Math.abs(Math.sin(q * 1.5 + .4)), i / (N - 1))); }
      a.push(prism(ngon(24, .42, 0), 0, .06, .5));
      return { parts: a, yaw: .3, zoom: .9 };
    }
  };

  // Build a drawing by name (or from your own function), centred on its footprint and height.
  function make(shape) {
    var d = (typeof shape === "function" ? shape : SHAPES[shape] || SHAPES.stair)();
    var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, top = 0;
    d.parts.forEach(function (p) { p.pts.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); }); top = Math.max(top, p.y1); });
    d.parts.forEach(function (p) { p.pts = p.pts.map(function (q) { return [q[0] - (x0 + x1) / 2, q[1] - (z0 + z1) / 2]; }); });
    d.mid = top / 2; d.extent = Math.max(x1 - x0, z1 - z0, top);
    var y = new URLSearchParams(location.search).get("yaw"); if (y) d.yaw = +y;
    return d;
  }

  function outExpo(x) { return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x); }
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  /* Draw it. o:
       cx, cy   where its centre sits, in canvas pixels
       size     about how wide it is, in canvas pixels
       build    0..1, the parts rise one after another as it goes up
       alpha    0..1
       face     the colour of the page behind it ("#000" on black, "#fff" on white)
       top, side  line colours for the top faces and the standing ones (top a little brighter)
       line     line width in canvas pixels (2 * u reads well at 1080 wide)
       turn     radians per second (default .06; never 0: nothing stops)
       chaos    0..1, how far the parts are knocked out of place: 1 scattered, tilted and sunk,
                0 in order. Animate it from 1 to 0 to show a mess being put right. */
  function draw(ctx, d, t, o) {
    var yaw = d.yaw + t * (o.turn == null ? .06 : o.turn), pitch = .5, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), D = 7, k0 = o.size * D / d.extent * d.zoom;
    function turn(x, y, z) { var X = x * cy - z * sy, Z = x * sy + z * cy; return [X, y * cp + Z * sp, -y * sp + Z * cp]; }
    function put(c) { var k = k0 / (D + c[2]); return [o.cx + c[0] * k, o.cy - c[1] * k]; }
    var list = [], chaos = o.chaos || 0;
    d.parts.forEach(function (p, index) {
      if (chaos > 0) { // each part gets its own fixed push, turn and sink, plus a shiver
        var h1 = Math.sin(index * 12.9898) * 43758.5453, h2 = Math.sin(index * 78.233) * 12345.678, h3 = Math.sin(index * 39.425) * 9876.543;
        h1 -= Math.floor(h1); h2 -= Math.floor(h2); h3 -= Math.floor(h3);
        var ox = (h1 - .5) * .5 * d.extent * chaos, oz = (h2 - .5) * .5 * d.extent * chaos, rot = (h3 - .5) * 1.6 * chaos + Math.sin(t * 2.3 + index) * .05 * chaos;
        var qx = 0, qz = 0; p.pts.forEach(function (q) { qx += q[0]; qz += q[1]; }); qx /= p.pts.length; qz /= p.pts.length;
        var cr = Math.cos(rot), sr = Math.sin(rot);
        p = { o: p.o, y0: p.y0 * (1 - chaos), y1: p.y0 * (1 - chaos) + (p.y1 - p.y0) * (1 - .55 * h1 * chaos),
          pts: p.pts.map(function (q) { var x = q[0] - qx, z = q[1] - qz; return [qx + ox + x * cr - z * sr, qz + oz + x * sr + z * cr]; }) };
      }
      var g = outExpo(clamp((o.build - p.o * .62) / .38));
      if (g <= 0) return;
      var mx = 0, mz = 0; p.pts.forEach(function (q) { mx += q[0]; mz += q[1]; }); mx /= p.pts.length; mz /= p.pts.length;
      list.push({ p: p, g: g, mx: mx, mz: mz, depth: turn(mx, p.y0 - d.mid, mz)[2] });
    });
    list.sort(function (a, b) { return b.depth - a.depth; });
    ctx.save(); ctx.lineJoin = "round"; ctx.lineWidth = o.line || 2; ctx.fillStyle = o.face;
    function face(corners, normal, stroke) {
      var c = [0, 0, 0]; corners.forEach(function (v) { c[0] += v[0]; c[1] += v[1]; c[2] += v[2]; });
      c[0] /= corners.length; c[1] /= corners.length; c[2] /= corners.length;
      if (normal[0] * c[0] + normal[1] * c[1] + normal[2] * (c[2] + D) >= 0) return; // turned away from the eye
      ctx.beginPath(); corners.forEach(function (v, i) { var s = put(v); if (i) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]); });
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = stroke; ctx.stroke();
    }
    list.forEach(function (it) {
      var p = it.p, n = p.pts.length, ya = p.y0 - d.mid, yb = p.y0 + (p.y1 - p.y0) * it.g - d.mid;
      ctx.globalAlpha = (o.alpha == null ? 1 : o.alpha) * clamp(it.g * 3);
      for (var i = 0; i < n; i++) {
        var a = p.pts[i], b = p.pts[(i + 1) % n], nx = b[1] - a[1], nz = -(b[0] - a[0]);
        if (nx * ((a[0] + b[0]) / 2 - it.mx) + nz * ((a[1] + b[1]) / 2 - it.mz) < 0) { nx = -nx; nz = -nz; }
        face([turn(a[0], ya, a[1]), turn(b[0], ya, b[1]), turn(b[0], yb, b[1]), turn(a[0], yb, a[1])], turn(nx, 0, nz), o.side);
      }
      face(p.pts.map(function (q) { return turn(q[0], yb, q[1]); }), turn(0, 1, 0), o.top);
    });
    ctx.restore();
  }
  return { SHAPES: SHAPES, prism: prism, box: box, ngon: ngon, make: make, draw: draw };
})();
