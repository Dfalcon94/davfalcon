// Renders one Nornas reel (1080x1920, 30 fps) from index.html, frame by frame.
//   node render.js <episode> <out.mp4>           episode: home | calendar | split | plans | focus
//   node render.js <episode> <dir> 1.5 4 9.8     stills at those seconds
// Needs Playwright (with Chromium) and ffmpeg.
const { chromium } = require("playwright");
const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");

const [ep, out, ...at] = process.argv.slice(2);
const W = 1080, H = 1920, FPS = 30;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => { console.error(e); process.exit(1); });
  await page.goto("file://" + path.join(__dirname, "index.html") + `?render&ep=${ep}&w=${W}&h=${H}`);
  await page.evaluate(() => window.ready);
  const duration = await page.evaluate(() => window.DURATION);

  if (at.length) {
    fs.mkdirSync(out, { recursive: true });
    for (const t of at) {
      await page.evaluate((s) => window.seek(s), +t);
      await page.screenshot({ path: path.join(out, `${ep}-${(+t).toFixed(2).padStart(5, "0")}.png`) });
    }
    return browser.close();
  }

  const ff = spawn("ffmpeg", ["-v", "error", "-y",
    "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
    "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
    "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-pix_fmt", "yuv420p",
    "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
    "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
  const total = Math.round(duration * FPS);
  for (let f = 0; f < total; f++) {
    await page.evaluate((s) => window.seek(s), f / FPS);
    const shot = await page.screenshot({ type: "jpeg", quality: 97 });
    if (!ff.stdin.write(shot)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  await browser.close();
})();
