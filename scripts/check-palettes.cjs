const assert = require("node:assert/strict");
const fs = require("node:fs");
const { stripTypeScriptTypes } = require("node:module");
const source = stripTypeScriptTypes(
  fs.readFileSync("src/shared/palette.ts", "utf8"),
).replace(/export /g, "");
const { palettes, migrateAppearance, paletteVariables, statusPalette } =
  new Function(
    source +
      ";return {palettes,migrateAppearance,paletteVariables,statusPalette};",
  )();
const rgb = (s) =>
  s.startsWith("rgb")
    ? s
        .match(/[\d.]+/g)
        .slice(0, 3)
        .map(Number)
    : [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const lum = (s) =>
  rgb(s)
    .map((x) => {
      x /= 255;
      return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    })
    .reduce((v, x, i) => v + x * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) =>
  (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
assert.deepEqual(Object.keys(palettes), [
  "forest",
  "lapis",
  "amethyst",
  "rose",
  "noir",
]);
for (const [id, p] of Object.entries(palettes))
  for (const mode of ["light", "dark"]) {
    const c = p[mode];
    assert.ok(c.canvas && c.accent);
    assert.ok(!Object.values(c).some((v) => v.includes("undefined")));
    for (const key of [
      "text",
      "textSecondary",
      "textMuted",
      "textSubtle",
      "accent",
      "success",
      "warning",
      "error",
      "neutral",
    ]) {
      for (const bg of ["canvas", "surface"])
        assert.ok(
          contrast(c[key], c[bg]) >= 4.5,
          `${id}/${mode} ${key} on ${bg}: ${contrast(c[key], c[bg])}`,
        );
    }
    assert.ok(
      contrast(c.accent, c.accentContrast) >= 4.5,
      `${id}/${mode} accent button`,
    );
    for (const [key, value] of Object.entries(statusPalette[mode]))
      assert.equal(c[key], value);
    assert.equal(paletteVariables(id, mode)["--nexspace-canvas"], c.canvas);
  }
assert.deepEqual(
  migrateAppearance({ palette: "midnight", paletteVersion: 2 }),
  { palette: "lapis", themeMode: "dark", paletteVersion: 3 },
);
assert.deepEqual(
  migrateAppearance({ palette: "lavender", paletteVersion: 2 }),
  { palette: "amethyst", themeMode: "dark", paletteVersion: 3 },
);
assert.deepEqual(migrateAppearance({ palette: "light", paletteVersion: 2 }), {
  palette: "amethyst",
  themeMode: "light",
  paletteVersion: 3,
});
assert.equal(
  migrateAppearance({ palette: "noir", paletteVersion: 3, themeMode: "light" })
    .palette,
  "noir",
);
assert.equal(
  migrateAppearance({ palette: "unknown", paletteVersion: 3 }).palette,
  "forest",
);
console.log(
  "Passed: 10 palette/mode combinations, semantic status identity, text/button contrast and preference migration.",
);
