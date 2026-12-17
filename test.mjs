import { readFile } from "node:fs/promises";
import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1" } });

try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [820, 1180],
    [320, 640],
    [1024, 768],
  ]) {
    const mobile = width < 1024;
    const context = await chromium.launchPersistentContext("", {
      channel: "chrome",
      viewport: { width, height },
      hasTouch: mobile,
      isMobile: mobile,
      reducedMotion: width === 1440 ? "no-preference" : "reduce",
    });
    try {
      const page = context.pages()[0];
      page.setDefaultTimeout(8500);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(server.resolvedUrls.local[0]);
      await page.waitForSelector(".card");
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(800);
      await page.screenshot({ path: "/tmp/site" + width + ".jpg" });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      const el = (s) => page.locator(s).first();
      const click = (s) => (mobile ? el(s).tap() : el(s).click());
      const snap = async (id) =>
        page.screenshot({ path: "/tmp/" + id + width + ".jpg", quality: 90 });
      if (mobile) await click('[aria-label="Navigation"]');
      await click(".frame-link");
      await el(".frame-editor canvas").waitFor();
      const upload = el(".frame-editor input[type=file]");
      await el(".save-ring:enabled").waitFor();
      assert.equal(
        await el(".shapes button").getAttribute("aria-pressed"),
        "true",
      );
      if (width === 1440) {
        const save = page.waitForEvent("download");
        await click(".save-ring");
        const overlay = await save;
        await overlay.saveAs("/tmp/ring-overlay.png");
        const png = await readFile(await overlay.path());
        assert.equal(png.readUInt32BE(16), 2160);
        assert.equal(png.readUInt32BE(20), 2160);
      }
      const pickStyle = async (style) => {
        await click('.shapes button:has-text("' + style + '")');
        await el('canvas[data-style="' + style + '"]').waitFor();
        await page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
        );
      };
      assert.equal(await page.locator(".shapes button").count(), 12);
      await pickStyle("Classic");
      assert.equal(await page.locator(".save-ring").count(), 0);
      await pickStyle("Ring");
      await upload.setInputFiles("public/cast/winter-soldier-1024.webp");
      await el(".frame-settings .primary:enabled").waitFor();
      await page.waitForTimeout(200);
      await snap("ring");
      const alpha = () =>
        el("canvas").evaluate((canvas) => {
          const ctx = canvas.getContext("2d");
          const at = (x, y) => ctx.getImageData(x, y, 1, 1).data[3];
          return [at(0, 0), at(canvas.width / 2, canvas.height / 2)];
        });
      assert.deepEqual(await alpha(), [0, 255]);
      for (const style of [
        "Armor",
        "Halo",
        "Laurel",
        "Surge",
        "Clockwork",
        "Crest",
        "Emerald",
        "Wings",
        "Crystal",
        "Classic",
        "Smoke",
        "Ring",
      ]) {
        await pickStyle(style);
        const [edge, center] = await alpha();
        assert.equal(center, 255);
        if (style === "Smoke" || style === "Classic") assert(edge > 200);
        else assert(edge < 8);
        if (width === 1440) {
          await el("canvas").screenshot({
            path: "/tmp/style-" + style + ".jpg",
            quality: 93,
          });
          if (style !== "Classic") {
            const save = page.waitForEvent("download");
            await click(".save-ring");
            const file = await save;
            const overlay = await readFile(await file.path());
            assert.equal(overlay.readUInt32BE(16), 2160);
            assert.equal(overlay.readUInt32BE(20), 2160);
            await file.saveAs("/tmp/doom/frames/" + file.suggestedFilename());
          }
        }
        if (style === "Armor") await snap("armor");
      }
      if (width === 1440) {
        const save = page.waitForEvent("download");
        await click(".frame-settings .primary");
        await (await save).saveAs("/tmp/ring-portrait.png");
      }
      await upload.setInputFiles({
        name: "invalid.jpg",
        mimeType: "image/jpeg",
        buffer: Buffer.from("invalid file"),
      });
      await el(".frame-editor .error").waitFor();
      await upload.setInputFiles("public/wallpapers/17-desktop.jpg");
      await el(".frame-settings .primary:enabled").waitFor();
      await el(".frame-settings input[type=text]").fill("Assemble");
      await click('button:has-text("Asgard")');
      await el(".frame-zoom input").press("End");
      assert.equal(await el(".frame-zoom input").inputValue(), "4");
      await click(".frame-zoom button");
      await el("canvas").press("ArrowLeft");
      await snap("frame");
      assert(
        await el(".frame-editor").evaluate(
          (i) => i.scrollWidth <= i.clientWidth,
        ),
      );
      if ([1440, 390].includes(width)) {
        for (const [style, w, h] of [
          ["Square", 2160, 2160],
          ["Phone", 2160, 3840],
          ["Desktop", 3840, 2160],
        ]) {
          await click('.frame-options button:has-text("' + style + '")');
          const save = page.waitForEvent("download");
          await click(".frame-settings .primary");
          const output = await save;
          const bytes = await readFile(await output.path());
          assert.deepEqual(
            [bytes.readUInt32BE(16), bytes.readUInt32BE(20)],
            [w, h],
          );
          assert(bytes.length > 150000);
          if (width === 1440)
            await output.saveAs("/tmp/export" + style + ".png");
        }
      }
      await click(".close");
      // Test state handoff without relying on the viewer's YouTube account.
      if (width === 1440) {
        await page.evaluate(() => {
          window.YT = {
            PlayerState: { PLAYING: 1, PAUSED: 2, BUFFERING: 3 },
            Player: class {
              state = 2;
              constructor(node, config) {
                node.dataset.id = config.videoId;
                window.music = this;
                queueMicrotask(() => config.events.onReady({ target: this }));
              }
              getPlayerState() {
                return this.state;
              }
              playVideo() {
                this.state = 1;
              }
              pauseVideo() {
                this.state = 2;
              }
              destroy() {
                this.state = -1;
              }
            },
          };
        });
        await click(".sound");
        await el('[data-id="tTbLAlkcwPI"]').waitFor({ state: "attached" });
        await page.waitForFunction(() => window.music.state === 1);
        await click(".primary");
        await page.waitForFunction(() => window.music.state === 2);
        await click(".close");
        await page.waitForFunction(() => window.music.state === 1);
        await page.evaluate(() => window.music.pauseVideo());
        await click(".primary");
        await click(".close");
        assert.equal(await page.evaluate(() => window.music.state), 2);
        await click('[aria-label="Stop music"]');
      }
      await click(".install");
      await el(".install-panel").waitFor();
      await click(".install-panel .chip");
      await el(".wall-preview img").evaluate((i) => i.decode());
      await snap("wall");
      for (const [index, dimensions] of [
        [1, [3840, 2160]],
        [2, [2160, 3840]],
      ]) {
        await click(".formats button:nth-child(" + index + ")");
        await el(".wall-preview img").evaluate((i) => i.decode());
        assert.deepEqual(
          await el(".wall-preview img").evaluate((i) => [
            i.naturalWidth,
            i.naturalHeight,
          ]),
          dimensions,
        );
        const file = page.waitForEvent("download");
        await click("a[download]");
        const result = await file;
        assert.equal(await result.failure(), null);
        assert.equal(
          (await readFile(await result.path())).readUInt16BE(),
          0xffd8,
        );
      }
      await click(".choices button:nth-child(2)");
      assert.match(await el(".wall-picker h2").innerText(), /doctor doom/i);
      await click(".close");
      await click('[aria-label="Next"]');
      await click(".primary");
      assert.match(await el("iframe").getAttribute("src"), /Wb8Tq_HD4E8/);
      await click(".close");
      if (mobile) {
        await click('[aria-label="Navigation"]');
        await click("nav button");
      } else await el("nav>div").hover();
      await click(".mega a:nth-child(3)");
      assert.equal(await page.locator(".card").count(), 3);
      await click(".filters button");
      await page.waitForTimeout(700);
      await page.evaluate(() =>
        document
          .querySelector("#Characters")
          .scrollIntoView({ behavior: "instant" }),
      );
      await page.waitForTimeout(400);
      await click("#Characters .chip");
      await page.waitForTimeout(600);
      await snap("faces");
      if (width === 1440)
        await page.locator(".roster").screenshot({ path: "/tmp/actors.jpg" });
      assert.equal(
        await el(".card .headshot").evaluate(
          (i) => getComputedStyle(i).opacity,
        ),
        "1",
      );
      await click("#Characters .chip");
      if (!mobile) {
        await page.locator("#Characters").scrollIntoViewIfNeeded();
        await page.evaluate(() =>
          document
            .querySelectorAll(".card img")
            .forEach((i) => (i.loading = "eager")),
        );
        await page.waitForTimeout(400);
        await page
          .locator("#Characters")
          .screenshot({ path: "/tmp/cards.jpg" });
      }
      if (!mobile) {
        await el(".card").hover();
        await page.waitForTimeout(700);
        await snap("hover");
        assert(
          await el(".headshot .face").evaluate(
            (i) => i.clientHeight / i.clientWidth > 1.4,
          ),
          "Keep the full portrait aspect ratio",
        );
        assert.equal(
          await el(".card .headshot").evaluate(
            (i) => getComputedStyle(i).opacity,
          ),
          "1",
        );
        await page.mouse.move(0, 0);
        await el(".filters button:last-child").focus();
        await page.keyboard.press("Tab");
        await page.waitForTimeout(600);
        assert.equal(
          await el(".card .headshot").evaluate(
            (i) => getComputedStyle(i).opacity,
          ),
          "1",
        );
        assert.equal(
          await el(".card .profile-action").evaluate(
            (i) => getComputedStyle(i).opacity,
          ),
          "1",
        );
        await page.keyboard.press("Enter");
      } else await click(".card");
      await el(".profile").waitFor();
      await click(".profile-photo button");
      await el(".profile .face").waitFor();
      await snap("profile");
      assert.match(await el(".profile .face").getAttribute("alt"), /Downey/);
      await page.keyboard.press("Escape");
      await click(".row");
      await el(".profile .face").waitFor();
      await click(".close");
      for (const i of [1, 2, 3]) {
        await click("#Trailers button:nth-child(" + i + ")");
        await el("iframe").waitFor();
        await click(".close");
      }
      await click("#Gallery .thumb");
      await click("dialog [aria-label=Next]");
      assert.match(await el("figcaption").innerText(), /2\/21/);
      await click(".close");
      await page.evaluate(async () => {
        await Promise.all(
          [...document.images].map((i) => {
            i.loading = "eager";
            return i.decode();
          }),
        );
      });
      if (width === 1440) {
        await page.setViewportSize({ width: 3840, height: 2160 });
        await page.waitForFunction(() =>
          document.querySelector(".scene").currentSrc.endsWith("-3840.webp"),
        );
        await el(".scene").evaluate((i) => i.decode());
        await page.evaluate(() =>
          navigator.serviceWorker.ready.then(() => true),
        );
        const client = await page.context().newCDPSession(page);
        await client.send("Page.enable");
        const { installabilityErrors } = await client.send(
          "Page.getInstallabilityErrors",
        );
        console.log("Chrome installability", installabilityErrors);
        assert.deepEqual(installabilityErrors, []);
        await page.context().setOffline(true);
        await page.reload({ waitUntil: "domcontentloaded" });
        await el(".card").waitFor();
        await page.context().setOffline(false);
      }
      assert.deepEqual(errors, []);
      console.log(width, "passed");
    } finally {
      await context.close();
    }
  }
} finally {
  await server.close();
}
