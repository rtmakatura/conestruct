// #559 walk: the weekday ruler's labels with Loveland's record (allowed to
// 7 am, 8:30 am to 4:30 pm, 5:30 pm on, on arterials and collectors).
// Loveland can't be reached in the app: no pin resolves to it and the list
// doesn't offer it (#205; tests/test_jurisdiction_reachability.py
// KNOWN_UNREACHABLE).  So the walk pins 1550 E Colfax Ave (an arterial),
// picks Lakewood in the list, and rewrites "lakewood" to "loveland" in the
// jurisdiction_key of the page's outgoing requests: every hours answer on
// screen is then the backend's own answer for Loveland's record.  Local dev
// server, read-only, headless.
//   node walk.mjs <before|after> [widths]
// Crops go to ../crops, measures to ../measures-<stage>.json.
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { open, pin, confirm, dates, times, lb, settled, D, MAIN, oneLine } from "./lib.mjs";

const EV = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const STAGE = process.argv[2] ?? "after";
const ONLY = process.argv[3];
const SIZES = [[1440, 900], [390, 844]].filter(([w]) => !ONLY || ONLY.split(",").includes(String(w)));
const KEY = /(jurisdiction_key\\*"\s*:\s*\\*")lakewood/g;
const out = {};
for (const [w, h] of SIZES) {
  const { b, p } = await open(w, h);
  const L = (out[w] = { errors: [], rewritten: 0 });
  await p.route("**/*", (route) => {
    const body = route.request().postData();
    if (body && new RegExp(KEY.source).test(body)) {
      L.rewritten += 1;
      return route.fallback({ postData: body.replace(KEY, "$1loveland") });
    }
    return route.fallback();
  });
  try {
    await pin(p);
    await confirm(p);
    await dates(p, "2026-12-07", "2026-12-11");
    await times(p, "9", "15");
    if (!(await p.locator("#what-jurisdiction").isVisible().catch(() => false))) await p.getByTestId("what-measured-toggle").click();
    await p.waitForTimeout(600);
    await lb(p, "what-jurisdiction", "lakewood");
    await settled(p);
    await p.waitForTimeout(1500);
    L.hoursRow = (await p.locator("#what-hours").innerText().catch(() => "none")).replace(/\s+/g, " ");
    if (!(await p.getByTestId("what-hours-all").count())) throw new Error("no hours link");
    await p.getByTestId("what-hours-all").click();
    await p.waitForSelector(D, { timeout: 10000 });
    await p.getByTestId("hours-view-day").click();
    await p.waitForTimeout(600);
    Object.assign(L, await p.evaluate(() => {
      const r2 = (n) => Math.round(n * 100) / 100;
      const body = document.querySelector(".whd-body");
      const bb = body.getBoundingClientRect();
      const lb = document.querySelector(".whd-labels").getBoundingClientRect();
      const caps = [...document.querySelectorAll(".whd-cap")].map((e) => {
        const r = e.getBoundingClientRect();
        return { text: e.textContent, cls: e.className, left: r2(r.left - bb.left), right: r2(r.right - bb.left), top: r2(r.top - lb.top) };
      });
      const hit = [];
      for (let i = 0; i < caps.length; i += 1)
        for (let j = i + 1; j < caps.length; j += 1) {
          const [x, y] = [caps[i], caps[j]];
          if (x.top === y.top) {
            const gap = r2(Math.max(x.left, y.left) - Math.min(x.right, y.right));
            hit.push(`${x.text} | ${y.text}: ${gap} px`);
          }
        }
      return {
        title: document.querySelector(".whd-title").textContent,
        labelsHeight: r2(lb.height),
        caps,
        sameLineGaps: hit,
        insideBody: caps.every((c) => c.left >= -0.5 && c.right <= bb.width + 0.5),
        sideScroll: body.scrollWidth - body.clientWidth,
      };
    }));
    await p.locator(D).screenshot({ path: path.join(EV, "crops", `559-${STAGE}-loveland-day-${w}.png`) });
  } catch (e) {
    L.errors.push(oneLine(e).slice(0, 400));
    fs.mkdirSync(path.join(MAIN, "validation-artifacts-extra/issue-559"), { recursive: true });
    await p.screenshot({ path: path.join(MAIN, "validation-artifacts-extra/issue-559", `error-${STAGE}-${w}.png`) }).catch(() => {});
  } finally {
    await b.close();
  }
  console.log(w, L.title ?? "", `labels ${L.labelsHeight} px;`, (L.sameLineGaps ?? []).join("; "), `; inside ${L.insideBody}; side scroll ${L.sideScroll}; errors: ${L.errors.join(" | ") || "none"}`);
}
fs.writeFileSync(path.join(EV, `measures-${STAGE}.json`), JSON.stringify(out, null, 1));
