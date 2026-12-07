import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Avatar, AvatarGroup } from "../src/components/avatar";
import { CopyButton } from "../src/components/copy-button";
import { Meter } from "../src/components/meter";
import { Stat } from "../src/components/stat";
import { fitMiddle } from "../src/lib/middle-truncate";
import { Calendar } from "../src/components/calendar";
import { formatBytes } from "../src/components/file-upload";
import { Tree } from "../src/components/tree";

const count = (html: string, needle: string) => html.split(needle).length - 1;

describe("Tree", () => {
  const nodes = [
    { id: "src", label: "src", children: [{ id: "app", label: "app.tsx" }] },
    { id: "pkg", label: "package.json" },
    { id: "off", label: "secret", disabled: true },
  ];

  test("is a single Tab stop", () => {
    const html = renderToStaticMarkup(
      <Tree nodes={nodes} defaultExpanded={["src"]} />,
    );
    expect(count(html, 'tabindex="0"')).toBe(1);
    expect(count(html, 'tabindex="-1"')).toBe(3);
  });

  test("puts the Tab stop on the selection", () => {
    const html = renderToStaticMarkup(
      <Tree nodes={nodes} selected="pkg" onSelect={() => {}} />,
    );
    expect(html).toMatch(/tabindex="0"[^>]*data-tree-id="pkg"/);
  });

  test("only announces selection when the tree has one", () => {
    expect(renderToStaticMarkup(<Tree nodes={nodes} />)).not.toContain(
      "aria-selected",
    );
    expect(
      renderToStaticMarkup(<Tree nodes={nodes} selected={null} />),
    ).toContain('aria-selected="false"');
  });

  test("gives every row its position in its set", () => {
    const html = renderToStaticMarkup(<Tree nodes={nodes} />);
    expect(html).toContain('aria-posinset="2" aria-setsize="3"');
  });
});

describe("Calendar", () => {
  const value = new Date(2026, 2, 14);

  test("is a single Tab stop, on the selected day", () => {
    const html = renderToStaticMarkup(
      <Calendar value={value} locale="en-US" />,
    );
    expect(count(html, 'tabindex="0"')).toBe(1);
    expect(html).toMatch(/tabindex="0"[^>]*data-day="2026-3-14"/);
  });

  test("labels every day with the full date", () => {
    const html = renderToStaticMarkup(
      <Calendar value={value} locale="en-US" />,
    );
    expect(html).toContain('aria-label="Saturday, March 14, 2026"');
  });

  test("keeps unavailable days focusable instead of disabled", () => {
    const html = renderToStaticMarkup(
      <Calendar value={value} min={new Date(2026, 2, 10)} locale="en-US" />,
    );
    expect(html).not.toContain(" disabled=");
    expect(html).toMatch(/aria-disabled="true"[^>]*data-day="2026-3-9"/);
  });
});

describe("Avatar initials", () => {
  const initials = (name: string) =>
    renderToStaticMarkup(<Avatar name={name} />).match(
      /<span[^>]*>([^<]*)<\/span><\/span>$/,
    )?.[1];

  test.each([
    ["Aleksandra Wiśniewska-Kowalczyk", "AW"],
    ["Christopher Alexander Montgomery III", "CM"],
    ["🦊 Fox", "FO"],
    ["👩🏽‍💻 Priya Shah", "PS"],
    ["Ólafur Darri Ólafsson", "ÓÓ"],
    ["  Sam   Lee ", "SL"],
    ["dana", "DA"],
    ["J", "J"],
    ["🦊", "🦊"],
  ])("%s → %s", (name, expected) => {
    expect(initials(name)).toBe(expected);
  });

  test("the overflow chip compacts big counts and says what it means", () => {
    const html = renderToStaticMarkup(
      <AvatarGroup max={1}>
        {Array.from({ length: 1285 }, (_, index) => (
          <Avatar key={index} name="Jo" />
        ))}
      </AvatarGroup>,
    );
    expect(html).toContain("+1.3K");
    expect(html).toContain("1284 more");
  });
});

describe("formatBytes", () => {
  test.each([
    [0, "0 B"],
    [1023, "1023 B"],
    [1536, "1.5 kB"],
    [1_048_000, "1023 kB"],
    [1_048_500, "1.0 MB"],
    [5_000_000_000, "4.7 GB"],
    [Number.NaN, "—"],
    [-1, "—"],
  ])("%d → %s", (bytes, expected) => {
    expect(formatBytes(bytes)).toBe(expected);
  });
});

describe("fitMiddle", () => {
  // One unit per character: easy to reason about, same algorithm.
  const measure = (text: string) => text.length;

  test("leaves text that fits alone", () => {
    expect(fitMiddle("logo.svg", 20, measure)).toBe("logo.svg");
  });

  test("cuts the middle and keeps the extension", () => {
    const name = "Q3 Board Deck — FINAL (revised) v12 [approved by legal].pdf";
    const fitted = fitMiddle(name, 30, measure);
    expect(fitted.length).toBeLessThanOrEqual(30);
    expect(fitted).toContain("…");
    expect(fitted.endsWith(".pdf")).toBe(true);
    expect(fitted.startsWith("Q3 Board")).toBe(true);
  });

  test("tells two versions apart when the version is near the end", () => {
    const a = fitMiddle("deployment-report-final-v11.pdf", 20, measure);
    const b = fitMiddle("deployment-report-final-v12.pdf", 20, measure);
    expect(a).not.toBe(b);
  });
});

describe("Stat delta", () => {
  test("a flat delta is a plain 0, not minus zero", () => {
    const html = renderToStaticMarkup(
      <Stat label="Uptime" value="99.98" delta={0} />,
    );
    expect(html).not.toContain("–");
    expect(html).toContain("No change, ");
  });

  test("says the direction in words and formats the number", () => {
    const html = renderToStaticMarkup(
      <Stat label="Requests" value="1.2M" delta={0.1 + 0.2} />,
    );
    expect(html).toContain("Up ");
    expect(html).toContain("0.3%");
    expect(html).not.toContain("0.30000000000000004");
  });
});

describe("CopyButton", () => {
  test("reserves room for both labels so it never changes width", () => {
    const html = renderToStaticMarkup(
      <CopyButton value="x">Copy token</CopyButton>,
    );
    expect(html).toContain("Copy token");
    expect(html).toContain("Copied");
    expect(html).toMatch(/invisible[^>]*>Copied/);
  });
});

describe("Meter", () => {
  test("the default tone paints a real background", () => {
    const html = renderToStaticMarkup(<Meter value={40} />);
    expect(html).toContain("bg-(--text-color-heyo-subtle)");
  });
});
