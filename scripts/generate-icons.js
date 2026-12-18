#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const {
  ROOT,
  resolveImageMagickCommand,
  runCapture,
  assertInsideRoot,
} = require("./lib/shared");

const OUTPUT_MODE = (process.argv[2] || "public").trim().toLowerCase();
if (OUTPUT_MODE !== "public" && OUTPUT_MODE !== "static") {
  console.error("ERROR: Output mode must be 'public' or 'static'.");
  process.exit(1);
}

const OUTPUT_ROOT =
  OUTPUT_MODE === "static"
    ? path.resolve(ROOT, "static")
    : path.resolve(ROOT, "public");
const ICON_DIR = path.join(OUTPUT_ROOT, "icons");
const SRC_SVG =
  OUTPUT_MODE === "static"
    ? path.resolve(ROOT, "static", "icons", "favicon.svg")
    : path.resolve(ROOT, "public", "icons", "favicon.svg");
const GEN_DIR = assertInsideRoot(
  path.join(ROOT, "scripts", ".tmp-icons"),
  "Temp icons directory",
);

const SQUIRCLE_RADIUS_PERCENT = Number.parseInt(
  process.env.SQUIRCLE_RADIUS_PERCENT || "11",
  10,
);
const BASE_GLYPH_COLOR = process.env.BASE_GLYPH_COLOR || "#000000";
const FAVICON_GLYPH_SCALE = Number.parseInt(
  process.env.FAVICON_GLYPH_SCALE || "84",
  10,
);
const TOUCH_GLYPH_SCALE = Number.parseInt(
  process.env.TOUCH_GLYPH_SCALE || "76",
  10,
);
const PWA_GLYPH_SCALE = Number.parseInt(
  process.env.PWA_GLYPH_SCALE || "74",
  10,
);
const PWA_MASKABLE_GLYPH_SCALE = Number.parseInt(
  process.env.PWA_MASKABLE_GLYPH_SCALE || "66",
  10,
);

const WHITE_BG = "#ffffff";
const BLACK_BG = "#000000";

function ensureExists(filePath, label) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`${label} not found: ${filePath}`);
  }
}

function radiusPx(size) {
  return Math.floor((size * SQUIRCLE_RADIUS_PERCENT) / 100);
}

const os = require("os");
const { spawn } = require("child_process");

const CONCURRENCY = Math.max(2, Math.min(16, os.cpus() ? os.cpus().length : 4));

async function runPool(items, concurrency, fn) {
  const executing = new Set();
  const results = [];
  for (const item of items) {
    const p = Promise.resolve().then(() => fn(item));
    results.push(p);
    executing.add(p);
    const clean = () => executing.delete(p);
    p.then(clean, clean);
    if (executing.size >= concurrency) {
      await Promise.race(executing);
    }
  }
  return Promise.all(results);
}

function resolveRsvgConvertCommand() {
  const result = runCapture("rsvg-convert", ["--version"]);
  return result.status === 0 ? "rsvg-convert" : "";
}

function prepareHighResSvg(srcSvgPath, genDir) {
  const raw = fs.readFileSync(srcSvgPath, "utf8");
  const viewBoxMatch = raw.match(
    /viewBox\s*=\s*["']\s*[\d.+-]+\s+[\d.+-]+\s+([\d.]+)\s+([\d.]+)\s*["']/i,
  );
  const vbWidth = viewBoxMatch ? Number.parseFloat(viewBoxMatch[1]) : 23;
  const vbHeight = viewBoxMatch ? Number.parseFloat(viewBoxMatch[2]) : 10;
  const targetWidth = 2048;
  const targetHeight = Math.max(1, Math.round((targetWidth * vbHeight) / vbWidth));

  let scaled = raw.replace(
    /<svg\b([^>]*)>/i,
    (_match, attrs) => {
      const cleaned = attrs
        .replace(/\s+width\s*=\s*["'][^"']*["']/gi, "")
        .replace(/\s+height\s*=\s*["'][^"']*["']/gi, "");
      return `<svg width="${targetWidth}" height="${targetHeight}"${cleaned}>`;
    },
  );
  if (scaled === raw) {
    scaled = raw;
  }

  const outPath = path.join(genDir, "source-hires.svg");
  fs.writeFileSync(outPath, scaled, "utf8");
  return outPath;
}

function runProcessAsync(command, args, timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: "ignore", shell: false });
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`${command} timed out after ${timeoutMs}ms`));
    }, timeoutMs);
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(`${command} failed with code ${code}`));
    });
    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

function runMagickAsync(command, args) {
  return runProcessAsync(command, args);
}

function rasterizeGlyphsAsync(rsvgCommand, srcSvg, widths, genDir) {
  const rasterMap = new Map();
  return runPool([...widths], CONCURRENCY, async (glyphWidth) => {
    const outPath = path.join(genDir, `glyph-${glyphWidth}.png`);
    await runProcessAsync(rsvgCommand, [
      "-w",
      String(glyphWidth),
      "--keep-aspect-ratio",
      srcSvg,
      "-o",
      outPath,
    ]);
    rasterMap.set(glyphWidth, outPath);
  }).then(() => rasterMap);
}

function buildGlyphLayerArgs(src, glyphWidth, glyphColor, preRasterizedPath) {
  if (preRasterizedPath) {
    return [
      "(",
      preRasterizedPath,
      "-alpha",
      "set",
      "-channel",
      "RGB",
      "-fill",
      glyphColor,
      "-colorize",
      "100",
      "+channel",
      ")",
    ];
  }
  return [
    "(",
    "-background",
    "none",
    src,
    "-resize",
    `${glyphWidth}x`,
    "-alpha",
    "set",
    "-channel",
    "RGB",
    "-fill",
    glyphColor,
    "-colorize",
    "100",
    "+channel",
    ")",
  ];
}

function renderIconAsync(
  command,
  src,
  size,
  bg,
  out,
  glyphPercent,
  glyphColor,
  shape = "squircle",
  rasterMap = null,
) {
  const glyphWidth = Math.floor((size * glyphPercent) / 100);
  const max = size - 1;
  const radius = radiusPx(size);
  const preRasterizedPath = rasterMap ? rasterMap.get(glyphWidth) : null;
  const glyphArgs = buildGlyphLayerArgs(
    src,
    glyphWidth,
    glyphColor,
    preRasterizedPath,
  );
  const outputArgs = [
    "-gravity",
    "center",
    "-compose",
    "over",
    "-composite",
    "-colorspace",
    "sRGB",
    "-depth",
    "8",
    "-type",
    "TrueColorMatte",
    "-define",
    "png:color-type=6",
    out,
  ];

  if (bg === "none") {
    return runMagickAsync(command, [
      "-size",
      `${size}x${size}`,
      "xc:none",
      ...glyphArgs,
      ...outputArgs,
    ]);
  }

  if (shape === "square") {
    return runMagickAsync(command, [
      "-size",
      `${size}x${size}`,
      `xc:${bg}`,
      ...glyphArgs,
      ...outputArgs,
    ]);
  }

  return runMagickAsync(command, [
    "-size",
    `${size}x${size}`,
    "xc:none",
    "-fill",
    bg,
    "-draw",
    `roundrectangle 0,0,${max},${max},${radius},${radius}`,
    ...glyphArgs,
    ...outputArgs,
  ]);
}

function verifyIconSharpness(command, iconPath) {
  const dimResult = runCapture(command, [iconPath, "-format", "%wx%h", "info:"]);
  if (dimResult.status !== 0 || (dimResult.stdout || "").trim() !== "512x512") {
    throw new Error(
      `Icon dimension check failed for ${iconPath}: got '${(dimResult.stdout || "").trim()}'`,
    );
  }

  const blurResult = runCapture(command, [
    iconPath,
    "-alpha",
    "off",
    "-colorspace",
    "Gray",
    "-fx",
    "(u>0.05 && u<0.95)?1:0",
    "-format",
    "%[fx:mean]",
    "info:",
  ]);
  if (blurResult.status !== 0) {
    throw new Error(
      `Icon sharpness check failed for ${iconPath}: ${(blurResult.stderr || "").trim()}`,
    );
  }
  const midtoneFrac = Number.parseFloat((blurResult.stdout || "").trim());
  if (!Number.isFinite(midtoneFrac) || midtoneFrac >= 0.01) {
    throw new Error(
      `Generated icon appears blurry (${iconPath}: midtone fraction=${midtoneFrac}, expected < 0.01). Check SVG rasterizer.`,
    );
  }
}

function copyAlias(src, dst) {
  fs.copyFileSync(src, dst);
}

async function main() {
  if (!fs.existsSync(OUTPUT_ROOT) || !fs.statSync(OUTPUT_ROOT).isDirectory()) {
    throw new Error(
      `Output directory not found for mode '${OUTPUT_MODE}': ${OUTPUT_ROOT}`,
    );
  }

  ensureExists(SRC_SVG, "Source SVG");

  const command = resolveImageMagickCommand();
  if (!command) {
    console.log(
      "Icon generation skipped: ImageMagick is not installed (magick/convert not found).",
    );
    return;
  }

  fs.rmSync(GEN_DIR, { recursive: true, force: true });
  fs.mkdirSync(ICON_DIR, { recursive: true });
  fs.mkdirSync(GEN_DIR, { recursive: true });

  const tasks = [];

  for (const s of [16, 32, 48, 64, 96, 128]) {
    tasks.push({
      src: SRC_SVG,
      size: s,
      bg: "none",
      out: path.join(ICON_DIR, `favicon-${s}x${s}-transparent.png`),
      glyphPercent: FAVICON_GLYPH_SCALE,
      glyphColor: BASE_GLYPH_COLOR,
      shape: "squircle",
    });
    tasks.push({
      src: SRC_SVG,
      size: s,
      bg: WHITE_BG,
      out: path.join(ICON_DIR, `favicon-${s}x${s}.png`),
      glyphPercent: FAVICON_GLYPH_SCALE,
      glyphColor: BASE_GLYPH_COLOR,
      shape: "squircle",
    });
  }

  for (const s of [120, 152, 167, 180]) {
    tasks.push({
      src: SRC_SVG,
      size: s,
      bg: WHITE_BG,
      out: path.join(ICON_DIR, `apple-touch-icon-${s}x${s}.png`),
      glyphPercent: TOUCH_GLYPH_SCALE,
      glyphColor: BASE_GLYPH_COLOR,
      shape: "squircle",
    });
    tasks.push({
      src: SRC_SVG,
      size: s,
      bg: "none",
      out: path.join(ICON_DIR, `apple-touch-icon-${s}x${s}-transparent.png`),
      glyphPercent: TOUCH_GLYPH_SCALE,
      glyphColor: BASE_GLYPH_COLOR,
      shape: "squircle",
    });
  }

  tasks.push({
    src: SRC_SVG,
    size: 192,
    bg: "none",
    out: path.join(ICON_DIR, "icon-192x192-transparent.png"),
    glyphPercent: PWA_GLYPH_SCALE,
    glyphColor: BASE_GLYPH_COLOR,
    shape: "squircle",
  });
  tasks.push({
    src: SRC_SVG,
    size: 512,
    bg: "none",
    out: path.join(ICON_DIR, "icon-512x512-transparent.png"),
    glyphPercent: PWA_GLYPH_SCALE,
    glyphColor: BASE_GLYPH_COLOR,
    shape: "squircle",
  });

  tasks.push({
    src: SRC_SVG,
    size: 192,
    bg: WHITE_BG,
    out: path.join(ICON_DIR, "icon-192x192-maskable.png"),
    glyphPercent: PWA_MASKABLE_GLYPH_SCALE,
    glyphColor: BASE_GLYPH_COLOR,
    shape: "square",
  });
  tasks.push({
    src: SRC_SVG,
    size: 512,
    bg: WHITE_BG,
    out: path.join(ICON_DIR, "icon-512x512-maskable.png"),
    glyphPercent: PWA_MASKABLE_GLYPH_SCALE,
    glyphColor: BASE_GLYPH_COLOR,
    shape: "square",
  });

  tasks.push({
    src: SRC_SVG,
    size: 192,
    bg: "none",
    out: path.join(ICON_DIR, "icon-192x192-maskable-transparent.png"),
    glyphPercent: PWA_MASKABLE_GLYPH_SCALE,
    glyphColor: BASE_GLYPH_COLOR,
    shape: "square",
  });
  tasks.push({
    src: SRC_SVG,
    size: 512,
    bg: "none",
    out: path.join(ICON_DIR, "icon-512x512-maskable-transparent.png"),
    glyphPercent: PWA_MASKABLE_GLYPH_SCALE,
    glyphColor: BASE_GLYPH_COLOR,
    shape: "square",
  });
  tasks.push({
    src: SRC_SVG,
    size: 192,
    bg: BLACK_BG,
    out: path.join(ICON_DIR, "icon-192x192-dark.png"),
    glyphPercent: PWA_GLYPH_SCALE,
    glyphColor: WHITE_BG,
    shape: "squircle",
  });
  tasks.push({
    src: SRC_SVG,
    size: 512,
    bg: BLACK_BG,
    out: path.join(ICON_DIR, "icon-512x512-dark.png"),
    glyphPercent: PWA_GLYPH_SCALE,
    glyphColor: WHITE_BG,
    shape: "squircle",
  });
  tasks.push({
    src: SRC_SVG,
    size: 192,
    bg: BLACK_BG,
    out: path.join(ICON_DIR, "icon-192x192-maskable-dark.png"),
    glyphPercent: PWA_MASKABLE_GLYPH_SCALE,
    glyphColor: WHITE_BG,
    shape: "square",
  });
  tasks.push({
    src: SRC_SVG,
    size: 512,
    bg: BLACK_BG,
    out: path.join(ICON_DIR, "icon-512x512-maskable-dark.png"),
    glyphPercent: PWA_MASKABLE_GLYPH_SCALE,
    glyphColor: WHITE_BG,
    shape: "square",
  });

  const rsvgCommand = resolveRsvgConvertCommand();
  const uniqueGlyphWidths = new Set(
    tasks.map((t) => Math.floor((t.size * t.glyphPercent) / 100)),
  );
  const rasterMap = rsvgCommand
    ? await rasterizeGlyphsAsync(rsvgCommand, SRC_SVG, uniqueGlyphWidths, GEN_DIR)
    : null;
  const fallbackSvg = rasterMap ? SRC_SVG : prepareHighResSvg(SRC_SVG, GEN_DIR);

  await runPool(tasks, CONCURRENCY, (t) =>
    renderIconAsync(
      command,
      fallbackSvg,
      t.size,
      t.bg,
      t.out,
      t.glyphPercent,
      t.glyphColor,
      t.shape,
      rasterMap,
    ),
  );

  verifyIconSharpness(command, path.join(ICON_DIR, "icon-512x512-maskable.png"));

  copyAlias(
    path.join(ICON_DIR, "apple-touch-icon-180x180.png"),
    path.join(ICON_DIR, "apple-touch-icon.png"),
  );

  copyAlias(
    path.join(ICON_DIR, "icon-192x192-transparent.png"),
    path.join(ICON_DIR, "icon-192x192.png"),
  );
  copyAlias(
    path.join(ICON_DIR, "icon-512x512-transparent.png"),
    path.join(ICON_DIR, "icon-512x512.png"),
  );
  copyAlias(
    path.join(ICON_DIR, "icon-192x192-transparent.png"),
    path.join(ICON_DIR, "icon-192x192-monochrome.png"),
  );
  copyAlias(
    path.join(ICON_DIR, "icon-512x512-transparent.png"),
    path.join(ICON_DIR, "icon-512x512-monochrome.png"),
  );

  copyAlias(
    path.join(ICON_DIR, "icon-192x192-transparent.png"),
    path.join(ICON_DIR, "android-chrome-192x192.png"),
  );
  copyAlias(
    path.join(ICON_DIR, "icon-512x512-transparent.png"),
    path.join(ICON_DIR, "android-chrome-512x512.png"),
  );
  copyAlias(
    path.join(ICON_DIR, "icon-192x192-dark.png"),
    path.join(ICON_DIR, "android-chrome-192x192-dark.png"),
  );
  copyAlias(
    path.join(ICON_DIR, "icon-512x512-dark.png"),
    path.join(ICON_DIR, "android-chrome-512x512-dark.png"),
  );
  copyAlias(
    path.join(ICON_DIR, "icon-192x192-maskable.png"),
    path.join(ICON_DIR, "android-chrome-192x192-maskable.png"),
  );
  copyAlias(
    path.join(ICON_DIR, "icon-512x512-maskable.png"),
    path.join(ICON_DIR, "android-chrome-512x512-maskable.png"),
  );
  copyAlias(
    path.join(ICON_DIR, "icon-192x192-maskable-dark.png"),
    path.join(ICON_DIR, "android-chrome-192x192-maskable-dark.png"),
  );
  copyAlias(
    path.join(ICON_DIR, "icon-512x512-maskable-dark.png"),
    path.join(ICON_DIR, "android-chrome-512x512-maskable-dark.png"),
  );
  copyAlias(
    path.join(ICON_DIR, "icon-192x192-transparent.png"),
    path.join(ICON_DIR, "android-chrome-192x192-transparent.png"),
  );
  copyAlias(
    path.join(ICON_DIR, "icon-512x512-transparent.png"),
    path.join(ICON_DIR, "android-chrome-512x512-transparent.png"),
  );
  copyAlias(
    path.join(ICON_DIR, "icon-192x192-maskable-transparent.png"),
    path.join(ICON_DIR, "android-chrome-192x192-maskable-transparent.png"),
  );
  copyAlias(
    path.join(ICON_DIR, "icon-512x512-maskable-transparent.png"),
    path.join(ICON_DIR, "android-chrome-512x512-maskable-transparent.png"),
  );

  await Promise.all([
    runMagickAsync(command, [
      path.join(ICON_DIR, "favicon-16x16.png"),
      path.join(ICON_DIR, "favicon-32x32.png"),
      path.join(ICON_DIR, "favicon-48x48.png"),
      path.join(ICON_DIR, "favicon-64x64.png"),
      path.join(ICON_DIR, "favicon.ico"),
    ]),
    runMagickAsync(command, [
      path.join(ICON_DIR, "favicon-16x16-transparent.png"),
      path.join(ICON_DIR, "favicon-32x32-transparent.png"),
      path.join(ICON_DIR, "favicon-48x48-transparent.png"),
      path.join(ICON_DIR, "favicon-64x64-transparent.png"),
      path.join(ICON_DIR, "favicon-transparent.ico"),
    ]),
  ]);

  copyAlias(
    path.join(ICON_DIR, "favicon.ico"),
    path.join(OUTPUT_ROOT, "favicon.ico"),
  );
  copyAlias(SRC_SVG, path.join(OUTPUT_ROOT, "favicon.svg"));

  fs.rmSync(GEN_DIR, { recursive: true, force: true });

  console.log(`Icon generation complete in '${OUTPUT_MODE}' from: ${SRC_SVG}`);
}

main().catch((error) => {
  console.error(`ERROR: ${error.message}`);
  process.exit(1);
});
