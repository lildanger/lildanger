#!/usr/bin/env node
/**
 * 静态回归检查：小头像 → 大图的马赛克动画必须保留。
 *
 * 需求方明确要求这个效果不能丢，所以对 PhotoDialog.tsx / App.tsx 做源码级断言：
 * 1. 点头像打开的 PhotoDialog 仍然以小头像 avatar.webp 作为马赛克起点；
 * 2. 入场期间渲染 Canvas，逐帧把图缩到小画布再关闭平滑放大，颗粒到峰值时换图；
 * 3. 正常动效模式下动画会自动播放（只有 prefers-reduced-motion 时才跳过）；
 * 4. 点击大图切换写真时同样走马赛克，而不是直接换 src：
 *    点击必须进入切换状态 → 旧图/新图都交给 runMosaic → 切换期间继续渲染 Canvas → 播完才更新 src。
 *
 * 这是防止重构把效果删掉的静态守卫，不能替代真实浏览器里的交互/视觉验收。
 * 如果确实要重构 PhotoDialog，请恢复效果并同步更新本脚本的断言。
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), ".."));
const read = (rel) => readFileSync(join(root, rel), "utf8");
const squash = (text) => text.replace(/\s+/g, " ").trim();

const dialogRel = "src/components/rack/PhotoDialog.tsx";
const appRel = "src/App.tsx";
const dialog = read(dialogRel);
const dialogFlat = squash(dialog);
const app = read(appRel);

const results = [];
const check = (name, ok) => results.push({ name, ok });

// --- 资源与入口 ---
check(
  "头像与 3 张写真资源存在",
  existsSync(join(root, "src/assets/avatar.webp")) &&
    ["photo-1.webp", "photo-2.webp", "photo-3.webp"].every((f) =>
      existsSync(join(root, "src/assets/photos", f)),
    ),
);
check(
  "PhotoDialog 导入小头像 avatar.webp",
  /import\s+avatarImg\s+from\s+["']@\/assets\/avatar\.webp["']/.test(dialog),
);
check(
  "App 用 avatarImg 的方形头像按钮打开 PhotoDialog",
  /import\s*\{\s*PhotoDialog\s*\}\s*from\s*["']@\/components\/rack\/PhotoDialog["']/.test(app) &&
    /setShowPhoto\(true\)/.test(app) &&
    /<PhotoDialog\b/.test(app) &&
    /src=\{avatarImg\}/.test(app),
);

// --- 入场马赛克：小头像 → 第 1 张写真 ---
check(
  "入场以头像为起点、写真为终点调用马赛克",
  /loadImage\(avatarImg\)/.test(dialog) &&
    /fromImg:\s*avatar\b/.test(dialogFlat) &&
    /toImg:\s*target\b/.test(dialogFlat),
);
check(
  "入场使用独立时长与起始颗粒",
  /duration:\s*INTRO_DURATION/.test(dialogFlat) &&
    /startPixel:\s*BASE_PIXEL/.test(dialogFlat) &&
    /INTRO_DURATION\s*=\s*[\d.]+/.test(dialog),
);
check(
  "马赛克引擎逐帧缩小画布再关闭平滑放大",
  /const small\s*=\s*document\.createElement\("canvas"\)/.test(dialog) &&
    /small\.width\s*=\s*sw/.test(dialog) &&
    /small\.height\s*=\s*sh/.test(dialog) &&
    /imageSmoothingEnabled\s*=\s*false/.test(dialog) &&
    /drawImage\(small/.test(dialog),
);
check(
  "颗粒达到峰值时换图",
  /PEAK_PIXEL/.test(dialog) &&
    /t\s*>=\s*PEAK_AT\s*\?\s*toImg\s*:\s*fromImg/.test(dialogFlat),
);
check(
  "正常动效模式会播放入场动画（仅减少动态效果时跳过）",
  /useState\(\(\)\s*=>\s*prefersReduced\(\)\)/.test(dialog) &&
    /matchMedia\("\(prefers-reduced-motion: reduce\)"\)/.test(dialog) &&
    /setRevealed\(true\)/.test(dialog),
);
const canvasAt = dialogFlat.indexOf("<canvas");
const canvasBefore = dialogFlat.slice(Math.max(0, canvasAt - 120), canvasAt);
check(
  "入场未揭示时渲染马赛克 Canvas",
  canvasAt !== -1 &&
    /ref=\{canvasRef\}/.test(dialogFlat.slice(canvasAt, canvasAt + 120)) &&
    canvasBefore.includes("!revealed"),
);

// --- 切换写真：同样走马赛克 ---
check(
  "点击切换写真走动画状态，而不是直接换图",
  dialogFlat.includes("const switching = pendingStep !== null") &&
    /if \(prefersReduced\(\)\) \{ setStep\(next\); return; \} setPendingStep\(next\);/.test(dialogFlat),
);
check(
  "切换把旧图与新图都交给马赛克引擎，并有独立时长",
  /loadImage\(PHOTOS\[pendingStep - 1\]\)/.test(dialogFlat) &&
    /loadImage\(PHOTOS\[pendingStep\]\)/.test(dialogFlat) &&
    /runMosaic\(\{ canvas, ctx, fromImg, toImg,/.test(dialogFlat) &&
    /duration:\s*SWITCH_DURATION/.test(dialogFlat) &&
    /startPixel:\s*1\b/.test(dialogFlat) &&
    /SWITCH_DURATION\s*=\s*0\.\d+/.test(dialog),
);
check(
  "切换期间继续渲染马赛克 Canvas",
  canvasAt !== -1 && canvasBefore.includes("switching"),
);
check(
  "切换动画播完才更新为下一张写真",
  /const finish = \(\) => \{ setStep\(pendingStep\); setPendingStep\(null\); \};/.test(dialogFlat) &&
    (dialogFlat.match(/runMosaic\(\{ canvas/g) || []).length >= 2,
);

for (const r of results) console.log(`${r.ok ? "✓" : "✗"} ${r.name}`);

const failed = results.filter((r) => !r.ok);
if (failed.length > 0) {
  console.error(`\n头像大图马赛克静态检查未通过：${failed.length}/${results.length} 项缺失。`);
  console.error(
    "小头像 → 大图的入场马赛克、以及三张写真切换时的马赛克都是必须保留的效果；如果重构了 PhotoDialog，请恢复两段动画并同步更新 scripts/check-photo-mosaic.mjs。",
  );
  process.exit(1);
}
console.log(`\n头像大图马赛克静态检查通过（${results.length} 项）。`);
