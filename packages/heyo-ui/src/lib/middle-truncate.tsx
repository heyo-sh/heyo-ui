"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "./cn";

const ELLIPSIS = "…";

let canvas: HTMLCanvasElement | null = null;

/** Measures `text` in the element's own font, letter-spacing included. */
function measurer(element: HTMLElement) {
  canvas ??= document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return null;
  const style = getComputedStyle(element);
  context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  if ("letterSpacing" in context) {
    (context as { letterSpacing: string }).letterSpacing = style.letterSpacing;
  }
  return (text: string) => context.measureText(text).width;
}

/**
 * The longest `head…tail` that fits `width`. The tail always keeps the file
 * extension (when there is one) plus a little in front of it, and the split
 * leans toward the end, because names that differ tend to differ there —
 * `v11` / `v12`, `.pdf` / `.docx`.
 */
export function fitMiddle(
  text: string,
  width: number,
  measure: (text: string) => number,
): string {
  if (measure(text) <= width) return text;

  const dot = text.lastIndexOf(".");
  const extension = dot > 0 && text.length - dot <= 8 ? text.length - dot : 0;
  const minTail = Math.min(text.length, extension + 3);

  const build = (keep: number) => {
    const tail = Math.max(minTail, Math.ceil(keep * 0.55));
    const head = Math.max(0, keep - tail);
    return (
      text.slice(0, head).trimEnd() + ELLIPSIS + text.slice(-tail).trimStart()
    );
  };

  let low = 0;
  let high = text.length - 1;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (measure(build(mid)) <= width) low = mid;
    else high = mid - 1;
  }
  return build(low);
}

/**
 * Single-line text that, when it doesn't fit, gives up its middle instead of
 * its end — for file names, paths, hashes and emails, which tell themselves
 * apart at the end. The full value stays in `title`.
 *
 * Before hydration (and without layout) it falls back to a plain end ellipsis.
 */
export function MiddleTruncate({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(text);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = measurer(element);
    if (!measure) return;

    const fit = () => {
      // A hair of slack: canvas and layout round sub-pixels differently.
      setShown(fitMiddle(text, element.clientWidth - 1, measure));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    // Web fonts arriving late change every width.
    document.fonts?.ready.then(fit).catch(() => {});
    return () => observer.disconnect();
  }, [text]);

  return (
    <span
      ref={ref}
      title={shown === text ? undefined : text}
      className={cn(
        "block min-w-0 overflow-hidden text-ellipsis whitespace-nowrap",
        className,
      )}
    >
      {/* Read the whole value, show the shortened one. */}
      <span aria-hidden>{shown}</span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
