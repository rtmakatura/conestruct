// #564 item 1: the small aerial's zoom in the states #557's walk left out.
// Local dev server of this worktree (WALK_SITE, default :3564), read-only,
// headless, DPR 1.  The pin and the frame readings are #557's
// (shots-557-tap.mjs, ../../missions/ux-spacing-round/issue-555/script/lib.mjs).
// States, each after one "Zoom in" so Reset shows:
//   noBar     the kind question (no tap bar), 100% text
//   tap       the tap question (kind "near an intersection", Next), 100% text
//   tap200    the same at 200% text (the columns check's emulation: every
//             px font-size and line-height in the stylesheets times 2)
//   noBar200  the kind question at 200% text
//   closed, closed200  the confirmed WHERE reopened with its "Change"
//             (the card closed: no bar, the 300 px frame, the zoom shown)
// Every pair of controls and lines on the frame is checked for overlap
// (whole px; touching edges don't count), and every zoom button for 44 px.
//   node walk-564.mjs [labels]
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
process.env.WALK_SITE ??= "http://localhost:3564";
const { open, pin, pinAndConfirm, SITE, oneLine } = await import("../../missions/ux-spacing-round/issue-555/script/lib.mjs");

const EV = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CROPS = path.join(EV, "crops");
const ONLY = process.argv[2];
// 768 and 600: one column over 480 px, the zoom row rule's range (#557 S11).
// 1440, 1198 and 390 for reference (the column, and the phone's left stack).
const SIZES = [["768", 768, 900], ["600", 600, 900], ["1440", 1440, 900], ["1198", 1198, 930], ["390", 390, 844]].filter(([l]) => !ONLY || ONLY.split(",").includes(l));
fs.mkdirSync(CROPS, { recursive: true });
const out = { site: SITE, sizes: {} };

// The columns check's text zoom (scripts/verify-columns-end-together.mjs).
function textZoomInPage(f) {
  if (f === 1) return 0;
  window.__tz ??= new WeakSet();
  const relative = /(?<![r\w])em\b|%|\bex\b|\bch\b|^(inherit|initial|unset|revert|smaller|larger)$/;
  let n = 0;
  const walk = (rules) => {
    for (const r of rules) {
      if (r.style) {
        for (const prop of ["font-size", "line-height"]) {
          const v = r.style.getPropertyValue(prop).trim();
          if (!v || v.startsWith(`calc(${f} *`)) continue;
          if (prop === "font-size" && relative.test(v)) continue;
          if (prop === "line-height" && !/px/.test(v)) continue;
          r.style.setProperty(prop, `calc(${f} * (${v}))`, r.style.getPropertyPriority(prop));
          n++;
        }
      }
      if (r.cssRules) walk(r.cssRules);
    }
  };
  for (const s of document.styleSheets) {
    if (window.__tz.has(s)) continue;
    try { walk(s.cssRules); window.__tz.add(s); } catch { /* another origin's sheet */ }
  }
  return n;
}

const aerial = (p) => p.evaluate(() => {
  const frame = document.querySelector("[data-testid=band-aerial-frame]");
  const root = frame?.closest(".a-aerial") ?? frame?.parentElement;
  if (!frame || !root) return null;
  const shown = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden" && getComputedStyle(e).display !== "none"; };
  const fr = frame.getBoundingClientRect();
  const name = (e) => e.getAttribute("data-testid") ?? e.getAttribute("aria-label") ?? String(e.className).split(" ")[0];
  const things = [...root.querySelectorAll(".a-aerial-zbtn, .a-aerial-edit, .a-aerial-bar, .a-aerial-bigmap, .a-aerial-toggle, .a-aerial-held, .a-aerial-legend, .a-aerial-note, [data-testid=band-aerial-logo], [data-testid=band-aerial-attribution]")].filter(shown);
  const box = (e) => { const r = e.getBoundingClientRect(); return { name: name(e), l: Math.round(r.left - fr.left), t: Math.round(r.top - fr.top), r: Math.round(r.right - fr.left), b: Math.round(r.bottom - fr.top), w: Math.round(r.width * 100) / 100, h: Math.round(r.height * 100) / 100 }; };
  const bs = things.map(box);
  const overlaps = [];
  for (let i = 0; i < bs.length; i += 1) for (let j = i + 1; j < bs.length; j += 1) {
    const a = bs[i], c = bs[j];
    if (things[i].contains(things[j]) || things[j].contains(things[i])) continue;
    if (a.l < c.r && c.l < a.r && a.t < c.b && c.t < a.b) overlaps.push(`${a.name} x ${c.name}`);
  }
  // Inside the frame: a box past the frame's edge is cut off by it.
  const outside = bs.filter((b) => b.l < 0 || b.t < 0 || b.r > Math.round(fr.width) || b.b > Math.round(fr.height)).map((b) => b.name);
  const zoom = root.querySelector(".a-aerial-zoom");
  const zdir = zoom ? getComputedStyle(zoom).flexDirection : null;
  const under44 = bs.filter((b) => /Zoom|Reset/i.test(b.name) && (b.w < 44 || b.h < 44)).map((b) => `${b.name} ${b.w}x${b.h}`);
  return { frame: { w: Math.round(fr.width * 100) / 100, h: Math.round(fr.height * 100) / 100 }, hasBar: frame.classList.contains("has-bar"), zoomDirection: zdir, bar: root.querySelector(".a-aerial-bar")?.textContent.trim().replace(/\s+/g, " ") ?? null, boxes: bs, overlaps, outside, under44 };
});

async function zoomIn(p) {
  const zin = p.locator(".a-aerial-zbtn[aria-label='Zoom in']:visible");
  if (!(await zin.count())) return false;
  await zin.click();
  await p.waitForTimeout(2500);
  return (await p.locator(".a-aerial-reset:visible").count()) > 0;
}
async function crop(p, file) {
  await p.evaluate(() => document.querySelector("[data-testid=band-aerial-frame]").scrollIntoView({ block: "center" }));
  await p.waitForTimeout(500);
  await p.locator("[data-testid=band-aerial-frame]").screenshot({ path: path.join(CROPS, file) });
}

for (const [label, w, h] of SIZES) {
  const L = (out.sizes[label] = { viewport: [w, h], errors: [] });
  for (const zoom of [1, 2]) {
    const { b, p } = await open(w, h);
    const z = zoom === 2 ? "200" : "";
    try {
      await pin(p);
      if (zoom === 2) { L.zoomRules = await p.evaluate(textZoomInPage, 2); await p.waitForTimeout(1500); }
      L[`noBarReset${z}`] = await zoomIn(p);
      L[`noBar${z}`] = await aerial(p);
      await crop(p, `564-aerial-nobar-reset${z ? "-text200" : ""}-${label}.png`);
      await p.locator("label.nyq-answer:has([data-testid=kind-chip-near_intersection])").first().click();
      await p.waitForTimeout(1500);
      await p.locator("[data-testid=where-questions] .nyq-card .nyq-foot > button:last-child").click();
      await p.waitForSelector("[data-testid=band-aerial-bar]", { timeout: 30000 });
      await p.waitForTimeout(2500);
      if (zoom === 2) await p.evaluate(textZoomInPage, 2);
      L[`tapReset${z}`] = await zoomIn(p) || L[`noBarReset${z}`];
      L[`tap${z}`] = await aerial(p);
      await crop(p, `564-aerial-tap-reset${z ? "-text200" : ""}-${label}.png`);
    } catch (e) {
      L.errors.push(`${zoom}x: ${oneLine(e).slice(0, 300)}`);
    } finally {
      await b.close();
    }
  }
  // The no-bar state with the zoom shown: the open card's strip (150 px in
  // one column) hides the zoom (globals.css, data-card="open"), so it is
  // the confirmed WHERE with its card closed.  Confirm (Shoulder, a side),
  // read the collapsed row's "Change", then press it.
  for (const zoom of [1, 2]) {
    const { b, p } = await open(w, h);
    const z = zoom === 2 ? "200" : "";
    try {
      await pinAndConfirm(p);
      if (zoom === 2) { await p.evaluate(textZoomInPage, 2); await p.waitForTimeout(1500); }
      const change = p.locator(".workbench .a-fact .a-lk:visible").first();
      L[`change${z}`] = await change.evaluate((e) => { const r = e.getBoundingClientRect(); return { text: e.textContent.trim(), w: Math.round(r.width * 100) / 100, h: Math.round(r.height * 100) / 100 }; });
      await change.click();
      await p.waitForSelector("[data-testid=band-aerial-frame]", { timeout: 30000 });
      await p.waitForTimeout(2500);
      if (zoom === 2) await p.evaluate(textZoomInPage, 2);
      L[`closedCard${z}`] = await p.evaluate(() => document.querySelector(".wq-stack")?.getAttribute("data-card") ?? "closed");
      L[`closedReset${z}`] = await zoomIn(p);
      L[`closed${z}`] = await aerial(p);
      await crop(p, `564-aerial-closed-reset${z ? "-text200" : ""}-${label}.png`);
    } catch (e) {
      L.errors.push(`closed ${zoom}x: ${oneLine(e).slice(0, 300)}`);
    } finally {
      await b.close();
    }
  }
  const show = (x) => (x ? `frame ${x.frame.w}x${x.frame.h} bar ${x.hasBar} zoom ${x.zoomDirection} | overlaps ${x.overlaps.length ? x.overlaps.join("; ") : 0} | outside ${x.outside.length ? x.outside.join(", ") : 0} | under 44 ${x.under44.length ? x.under44.join(", ") : 0}` : "not measured");
  console.log(label, "errors:", L.errors.length ? L.errors.join(" | ") : "none");
  for (const k of ["noBar", "tap", "closed", "noBar200", "tap200", "closed200"]) console.log(`  ${k.padEnd(9)} Reset ${L[`${k.replace(/200$/, "")}Reset${k.endsWith("200") ? "200" : ""}`] ? "shown" : "NOT shown"}: ${show(L[k])}`);
  for (const z of ["", "200"]) if (L[`change${z}`]) console.log(`  Change link${z ? " @200" : ""}: "${L[`change${z}`].text}" ${L[`change${z}`].w}x${L[`change${z}`].h} | card after it: ${L[`closedCard${z}`]}`);
}
fs.writeFileSync(path.join(EV, "measures-564.json"), JSON.stringify(out, null, 1).replace(/[\u0080-￿]/g, (ch) => `\\u${ch.charCodeAt(0).toString(16).padStart(4, "0")}`));
