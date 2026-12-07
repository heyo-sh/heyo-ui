import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Every `*-heyo-*` utility a component uses must name a token that exists in
 * the namespace that utility reads from. Tailwind silently generates nothing
 * for a class it can't resolve, so `bg-heyo-subtle` (a *text* token) shipped a
 * Meter whose default tone drew an empty bar, and nobody saw it fail.
 */
const root = join(import.meta.dir, "..", "src");
const theme = readFileSync(join(root, "styles", "theme.css"), "utf8");

const colors = new Set(
  [...theme.matchAll(/--color-heyo-([a-z0-9-]+):/g)].map((match) => match[1]),
);
const textColors = new Set(
  [...theme.matchAll(/--text-color-heyo-([a-z0-9-]+):/g)].map(
    (match) => match[1],
  ),
);

const sources = [
  ...readdirSync(join(root, "components")).map((file) =>
    join(root, "components", file),
  ),
  ...readdirSync(join(root, "lib")).map((file) => join(root, "lib", file)),
];

const COLOR_UTILITY =
  /(?<![\w-])(bg|text|ring|border(?:-[trblxyse])?|divide|outline|fill|stroke|from|via|to|decoration|accent|caret|shadow)-heyo-([a-z0-9]+(?:-[a-z0-9]+)*)(?![a-z0-9-])/g;

describe("design tokens", () => {
  for (const file of sources) {
    const name = file.slice(root.length + 1);
    test(`${name} only uses tokens that exist`, () => {
      const source = readFileSync(file, "utf8");
      const missing: string[] = [];
      for (const [whole, utility, token] of source.matchAll(COLOR_UTILITY)) {
        const ok =
          utility === "text"
            ? textColors.has(token!) || colors.has(token!)
            : colors.has(token!);
        if (!ok) missing.push(whole);
      }
      expect(missing).toEqual([]);
    });
  }
});
