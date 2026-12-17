import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { staffing } from "../src/model.ts";

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ reducedMotion: "reduce" });
page.setDefaultTimeout(4500);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const at = (selector) => page.locator(selector);
const click = (selector) => at(selector).click();
const txt = (selector) => at(selector).innerText();
await mkdir(".local-qa", { recursive: true });
try {
  await page.goto(process.argv[2] || pathToFileURL("dist/NovaSkill.html").href);
  await at("h1").waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await at("section").count(), 6);
  for (const [width, height] of [
    [1520, 832],
    [1440, 900],
    [1366, 768],
    [1280, 720],
    [1920, 1080],
    [1024, 768],
    [768, 1024],
    [740, 850],
    [430, 900],
    [390, 844],
    [360, 800],
    [320, 640],
  ]) {
    await page.setViewportSize({ width, height });
    const sizes = await page.evaluate(() => {
      const rect = (selector) =>
        document.querySelector(selector).getBoundingClientRect();
      const team = rect("#team");
      return {
        width: document.documentElement.scrollWidth,
        team: Math.round(team.height),
        equation: Math.ceil(rect(".equation").bottom - team.top),
        numbers: Math.ceil(rect(".dark .stats").bottom - team.top),
      };
    });
    console.log(width, height, sizes);
    if (sizes.width > width) errors.push("overflow " + width);
    if (sizes.equation > height) errors.push("hidden result " + width);
    if (width >= 1024 && sizes.team > height)
      errors.push("calculator too tall " + width);
    if (width >= 1024 && sizes.numbers > height)
      errors.push("hidden KPI " + width);
    if ([1440, 1366, 768, 360].includes(width)) {
      for (const sel of width === 1440 || width === 360
        ? [".cover", "#team", "#flow", ".service", "#funnel", "#decision"]
        : [".cover"]) {
        await at(sel).screenshot({
          path: ".local-qa/" + width + sel.slice(1) + ".png",
        });
      }
    }
  }
  for (const width of [360, 1366, 1520]) {
    await page.setViewportSize({ width, height: 800 });
    await click(".intro a");
    assert.match(page.url(), /#decision$/);
    await click(".decision a");
    assert.match(page.url(), /#team$/);
    const initial = await txt("#decision .stats");
    for (const [position, total] of [
      [1, "11"],
      [0, "12"],
    ]) {
      await at(".weekly button").nth(position).click();
      assert.equal(await txt(".equation div:last-child b"), total);
      assert.equal(await txt("#decision .stats"), initial);
      assert.ok(
        await at(".equation").evaluate(
          (el) => el.getBoundingClientRect().bottom <= innerHeight,
        ),
      );
    }
    await click("#flow .choice button:first-of-type");
    assert.deepEqual(await at(".reading b").allTextContents(), ["92", "9"]);
    await click(".plot:last-child .bars button:nth-of-type(2)");
    assert.deepEqual(await at(".reading b").allTextContents(), ["127", "14"]);
    await click("#flow .choice button:last-child");
    assert.deepEqual(await at(".reading b").allTextContents(), ["176", "18"]);
    await click(".service summary");
    assert.ok(await at(".service details dl").isVisible());
    assert.equal(
      await at(".service details").evaluate(
        (el) => el.getAnimations({ subtree: true }).length,
      ),
      0,
    );
    await click(".service summary");
    for (const state of [0, 1]) {
      await at("#funnel button").nth(state).click();
      assert.deepEqual(
        await at(".stepName b").allTextContents(),
        state ? ["100%", "82%", "61%", "43%"] : ["100%", "64%", "18%", "7%"],
      );
    }
    await click(".counter button:last-child");
    assert.equal(await txt(".counter b"), "8");
    await click(".counter button:first-child");
    await click(".actions summary");
    for (const shifts of [5, 6]) {
      await at(".weekly button")
        .nth(shifts - 5)
        .click();
      await at("input").press("Home");
      for (let n = 1; n <= 15; n++) {
        if (n > 1) await at("input").press("ArrowRight");
        const s = staffing(n, shifts);
        assert.equal(await txt(".status strong"), s.status);
        assert.deepEqual(await at(".dark dd").allTextContents(), [
          s.hours,
          s.load + "%",
          s.capacity + " ч",
        ]);
        assert.deepEqual(
          await at(".equation b").allTextContents(),
          [s.base, s.extra, s.total].map(String),
        );
        assert.ok(
          (await txt(".actions ol")).includes(n + " × 7 = " + s.weekly + "."),
        );
        assert.equal(await at(".shift .unit").count(), Math.max(7, n));
        const shown = await page.evaluate(() =>
          [".person", ".vacancy"].map(
            (sel) =>
              [...document.querySelectorAll(".shift " + sel)].filter(
                (el) => getComputedStyle(el).opacity === "1",
              ).length,
          ),
        );
        assert.deepEqual(shown, [n, Math.max(7 - n, 0)]);
        assert.ok(
          (await txt(".actions details p:first-of-type")).includes(
            `${s.base - 1} × ${shifts} = ${(s.base - 1) * shifts}`,
          ),
        );
      }
    }
    await click(".reset");
    assert.equal(await txt(".equation div:last-child b"), "12");
    assert.ok(await at(".reset").isDisabled());
    await click(".actions summary");
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(
    (process.argv[2] || pathToFileURL("dist/NovaSkill.html").href).split(
      "#",
    )[0],
  );
  await page.reload();
  await at(".intro").waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.ok(
    await page.evaluate(
      () =>
        document.querySelector(".logo img").naturalWidth > 0 &&
        [...document.fonts]
          .filter((f) => f.status === "loaded")
          .some((f) => f.family.includes("Manrope")) &&
        [...document.fonts]
          .filter((f) => f.status === "loaded")
          .some((f) => f.family.includes("Inter")),
    ),
  );
  await at(".target .unit").last().hover();
  assert.match(await txt(".tip"), /Резерв/);
  const bar = at(".plot:first-child .bars button").nth(1);
  await bar.hover();
  await bar.locator(".barTip").waitFor();
  assert.match(await bar.innerText(), /38% к июню/);
  await bar.click();
  await at(".plot:first-child .reels").waitFor({ state: "hidden" });
  assert.equal(await txt(".plot:first-child .reading b"), "127");
  assert.match(await at(".plot:first-child .reading").ariaSnapshot(), /127/);
  await bar.focus();
  await page.keyboard.press("Escape");
  assert.equal(await bar.locator(".barTip").count(), 0);
  await page.keyboard.press("Tab");
  assert.ok(
    await page.evaluate(
      () =>
        document.activeElement.matches(":focus-visible") &&
        getComputedStyle(document.activeElement).outlineWidth === "3px",
    ),
  );
  await at("#count").scrollIntoViewIfNeeded();
  const box = await at("#count").boundingBox();
  await page.mouse.move(box.x + (box.width * 6) / 14, box.y + 25);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width - 4, box.y + 25, { steps: 10 });
  await page.mouse.up();
  assert.equal(await txt(".counter b"), "15");
  await at("#count").press("Home");
  assert.equal(await txt(".counter b"), "1");
  await page.waitForFunction(
    () =>
      document.querySelector(".shift svg").getAttribute("viewBox") ===
        "82 0 670 378" &&
      [...document.querySelectorAll(".shift .person")].filter(
        (el) => getComputedStyle(el).opacity === "0",
      ).length === 14,
  );
  await click(".reset");
  await page.waitForFunction(() =>
    [...document.querySelectorAll(".vacancy")].every(
      (el) => getComputedStyle(el).opacity === "0",
    ),
  );
  await click(".weekly button:last-child");
  await at(".equation div:last-child .reels").waitFor({ state: "hidden" });
  assert.equal(await txt(".equation div:last-child b"), "11");
  assert.match(await at(".equation").ariaSnapshot(), /11/);
  await click(".reset");
  for (const width of [1366, 360]) {
    await page.setViewportSize({ width, height: 800 });
    const activity = at(".service details");
    const summary = at(".service summary");
    const height = () => activity.evaluate((el) => el.offsetHeight);
    const closed = await height();
    const toggle = () =>
      activity.evaluate(async (el) => {
        el.querySelector("summary").click();
        const heights = [];
        const start = performance.now();
        do {
          await new Promise(requestAnimationFrame);
          heights.push(el.offsetHeight);
        } while (performance.now() - start < 380);
        return heights;
      });
    const opening = await toggle();
    const expanded = await height();
    const closing = await toggle();
    for (const frames of [opening, closing]) {
      assert.ok(frames.some((h) => closed < h && h < expanded));
    }
    await summary.press("Enter");
    await summary.press("Space");
    await page.waitForFunction(
      (height) =>
        document.querySelector(".service details").offsetHeight === height,
      closed,
    );
    assert.equal(await height(), closed);
  }
  const mobile = await browser.newPage({
    viewport: { width: 360, height: 800 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  await mobile.goto(
    process.argv[2] || pathToFileURL("dist/NovaSkill.html").href,
  );
  await mobile.locator(".counter button:last-child").tap();
  assert.equal(await mobile.locator(".counter b").innerText(), "8");
  await mobile.locator(".reset").tap();
  assert.equal(await mobile.locator(".counter b").innerText(), "7");
  await mobile.close();
  assert.deepEqual(errors, []);
  console.log("Browser checks passed");
} finally {
  await browser.close();
}
