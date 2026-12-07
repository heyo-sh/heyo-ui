"use client";

import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";

const sizes = {
  xs: "size-5 text-[10px]",
  sm: "size-6 text-[11px]",
  base: "size-8 text-xs",
  lg: "size-10 text-sm",
  xl: "size-12 text-base",
} as const;

export interface AvatarProps extends AvatarPrimitive.Root.Props {
  size?: keyof typeof sizes;
  src?: string;
  alt?: string;
  /** Shown while the image loads or if it fails. Defaults to initials of `name`. */
  fallback?: ReactNode;
  /** Used to derive initials when no explicit `fallback` is given. */
  name?: string;
}

const graphemes =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;

/**
 * Splits into user-perceived characters. `"👩🏽‍💻"[0]` is half a surrogate pair
 * and renders as `�`; a grapheme is the whole person.
 */
function splitGraphemes(text: string): string[] {
  if (graphemes)
    return [...graphemes.segment(text)].map((part) => part.segment);
  return Array.from(text);
}

/** Generational and academic suffixes — "… Montgomery III" is an M, not an I. */
const SUFFIXES = new Set(["jr", "sr", "ii", "iii", "iv", "phd", "md", "esq"]);

const LETTER = /[\p{L}\p{N}]/u;

/**
 * At most two initials: first and last word, skipping suffixes and anything
 * with no letters in it (a leading emoji, a stray dash). A name made only of
 * an emoji gets the emoji.
 */
function initialsOf(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(
      (word) =>
        LETTER.test(word) &&
        !SUFFIXES.has(word.replace(/[.,]/g, "").toLowerCase()),
    )
    .map((word) => splitGraphemes(word).filter((char) => LETTER.test(char)));

  if (words.length === 0) return splitGraphemes(name.trim())[0] ?? "";

  const initials =
    words.length === 1
      ? words[0]!.slice(0, 2).join("")
      : words[0]![0]! + words[words.length - 1]![0]!;
  return initials.toLocaleUpperCase();
}

export function Avatar({
  className,
  size = "base",
  src,
  alt,
  fallback,
  name,
  ...props
}: AvatarProps) {
  const resolvedFallback = fallback ?? (name ? initialsOf(name) : null);

  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden select-none",
        "bg-heyo-fill font-medium text-heyo-subtle",
        "ring-1 ring-heyo-hairline",
        // One radius, always. A circle reads as “social profile”; this system
        // is a console, where an avatar is just another dense identifier.
        "rounded-xs",
        sizes[size],
        className,
      )}
      {...props}
    >
      {src ? (
        <AvatarPrimitive.Image
          src={src}
          alt={alt ?? name ?? ""}
          className="size-full object-cover"
        />
      ) : null}
      <AvatarPrimitive.Fallback className="flex size-full items-center justify-center">
        {resolvedFallback}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}

export interface AvatarGroupProps extends ComponentProps<"div"> {
  /** Beyond this many, the rest collapse into a `+N` chip. */
  max?: number;
  /** Match it to the avatars: sizes the `+N` chip and the overlap. @default "base" */
  size?: keyof typeof sizes;
}

/** Same height as an avatar, but free to grow sideways for `+1.3K`. */
const chipSizes: Record<keyof typeof sizes, string> = {
  xs: "h-5 min-w-5 text-[10px]",
  sm: "h-6 min-w-6 text-[11px]",
  base: "h-8 min-w-8 text-xs",
  lg: "h-10 min-w-10 text-sm",
  xl: "h-12 min-w-12 text-base",
};

/**
 * How far each avatar tucks under the previous one: about a sixth of its
 * width. A fixed 6px was a quarter of a 24px avatar and covered the second
 * initial of every one in the stack.
 */
const overlap: Record<keyof typeof sizes, string> = {
  xs: "[&>*]:-ml-0.5",
  sm: "[&>*]:-ml-1",
  base: "[&>*]:-ml-1.5",
  lg: "[&>*]:-ml-2",
  xl: "[&>*]:-ml-2.5",
};

const compact = new Intl.NumberFormat(undefined, {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** Overlapping stack of avatars, newest first. */
export function AvatarGroup({
  className,
  max,
  size = "base",
  children,
  ...props
}: AvatarGroupProps) {
  const items = Array.isArray(children) ? children : [children];
  const visible = max ? items.slice(0, max) : items;
  const overflow = max ? items.length - visible.length : 0;

  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "flex items-center",
        // Ring in the page colour cuts a clean gap between overlapping avatars.
        overlap[size],
        "[&>*]:ring-2 [&>*]:ring-heyo-canvas [&>*:first-child]:ml-0",
        className,
      )}
      {...props}
    >
      {visible}
      {overflow > 0 ? (
        <span
          className={cn(
            "inline-flex shrink-0 items-center justify-center rounded-xs px-1",
            "bg-heyo-fill font-medium tabular-nums text-heyo-subtle select-none",
            chipSizes[size],
          )}
        >
          <span aria-hidden>+{compact.format(overflow)}</span>
          <span className="sr-only">{overflow} more</span>
        </span>
      ) : null}
    </div>
  );
}

Avatar.Group = AvatarGroup;
