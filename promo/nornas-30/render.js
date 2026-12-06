// Renders a film page to mp4, frame by frame, or to stills plus a contact sheet for checking.
//
//   node render.js <film.html> <out.mp4> [--size 1080x1920] [--fps 60] [--q "ep=home"] [--audio music.m4a]
//   node render.js <film.html> <dir>     --at 0.8,2.5,5,9.8 [--size ...] [--q ...]
//   node render.js <film.html> <part.mp4> --part 2/4     one slice of the film, silent; render the slices side by side
//                                                         for a slow film, then join them: ffmpeg -f concat -c copy
//
// --q is passed to the page's address (the film reads it to choose an episode, a length, a language...).
// --audio lays a sound file under the film (trimmed to its length, faded out at the end); without it the track is silent.
// The film reports any important element that is on screen for less time than the hold rule asks: fix those first.
// Needs Playwright with Chromium, and ffmpeg. The film must define window.seek, window.DURATION
// and window.ready (Kit.film does).
const { chromium } = require("playwright");
const { spawn, spawnSync } = require("child_process");
const path = require("path");
const fs = require("fs");

const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf("--" + name); return i < 0 ? fallback : args.splice(i, 2)[1]; };
const [W, H] = opt("size", "1080x1920").split("x").map(Number);
const FPS = +opt("fps", "60"), query = opt("q", ""), at = opt("at", ""), audio = opt("audio", ""), part = opt("part", "");
const [film, out] = args;
if (!film || !out) { console.error("usage: node render.js <film.html> <out.mp4 | dir> [--size WxH] [--fps 30] [--q a=b] [--at 1,2,3]"); process.exit(2); }

(async () => {
  // the flags give Chromium a software WebGL, for films drawn in 3D; they change nothing for the others
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => { console.error(e); process.exit(1); });
  page.setDefaultTimeout(180000);   // a 3D frame can take seconds when several slices render at once
  await page.goto("file://" + path.resolve(film) + `?render&w=${W}&h=${H}` + (query ? "&" + query : ""));
  await page.evaluate(() => window.ready);
  const duration = await page.evaluate(() => window.DURATION);
  const checks = await page.evaluate(() => window.CHECKS || []);
  if (checks.length) console.warn("HOLD RULE NOT MET:\n  " + checks.join("\n  "));

  if (at) {
    fs.mkdirSync(out, { recursive: true });
    const times = at.split(",").map(Number), files = [];
    for (const t of times) {
      await page.evaluate((s) => window.seek(s), t);
      const f = path.join(out, `${(query || "film").replace(/\W+/g, "-")}-${t.toFixed(2).padStart(6, "0")}.png`);
      await page.screenshot({ path: f }); files.push(f);
    }
    await browser.close();
    // one picture with every still side by side, in time order: look at this, not at each file
    const cols = Math.min(times.length, W > H ? 4 : 8), rows = Math.ceil(times.length / cols), sheet = path.join(out, "sheet.png");
    const inputs = files.flatMap((f) => ["-i", f]);
    const filter = files.map((_, i) => `[${i}]scale=${W > H ? 640 : 300}:-1[s${i}]`).join(";") + ";" + files.map((_, i) => `[s${i}]`).join("") + `concat=n=${files.length}:v=1,tile=${cols}x${rows}:padding=4:color=0x555555`;
    spawnSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", filter, "-frames:v", "1", sheet], { stdio: "inherit" });
    console.log(sheet);
    return;
  }

  const ff = spawn("ffmpeg", ["-v", "error", "-y",
    "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
    ...(audio ? ["-i", audio] : ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]),   // silent unless a track is given: some players reject video without audio
    ...(audio ? ["-af", `afade=t=out:st=${Math.max(0, duration - 1.2)}:d=1.2`, "-t", String(duration)] : []),
    "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-pix_fmt", "yuv420p",
    "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
    "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
  const total = Math.round(duration * FPS);
  const [pi, pn] = part ? part.split("/").map(Number) : [1, 1];
  const f0 = Math.round(total * (pi - 1) / pn), f1 = Math.round(total * pi / pn);
  for (let f = f0; f < f1; f++) {
    await page.evaluate((s) => window.seek(s), f / FPS);
    const shot = await page.screenshot({ type: "jpeg", quality: 96 });
    if (!ff.stdin.write(shot)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  await browser.close();
  console.log(out);
})();
