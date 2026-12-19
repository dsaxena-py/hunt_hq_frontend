/* eslint-disable @typescript-eslint/no-require-imports -- a plain Node script, not app code */
// Renders the email illustrations to PNG (emails can't use SVG).
// Run from the repo root: node email-art/render.js (needs Playwright and Python with Pillow).
// The backend's emails (internal/mail) load them from APP_URL/email/.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const dir = __dirname;
const out = path.join(dir, "..", "public", "email");
fs.mkdirSync(out, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".svg"))) {
    const svg = fs.readFileSync(path.join(dir, file), "utf8");
    const [, w, h] = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
    // Heroes at 2x, small icons at 3x for sharp retina rendering.
    const scale = Number(w) >= 200 ? 2 : 3;
    const page = await browser.newPage({ viewport: { width: Number(w), height: Number(h) }, deviceScaleFactor: scale });
    await page.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
    await page.locator("svg").screenshot({ path: path.join(out, file.replace(".svg", ".png")), omitBackground: true });
    await page.close();
  }
  await browser.close();
  // Quantize to 256 colors: the heroes go from ~330 KB to ~25 KB.
  require("child_process").execFileSync("python3", [path.join(dir, "compress.py"), out], { stdio: "inherit" });
})();
