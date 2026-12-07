"use client";

import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface SliderProps extends SliderPrimitive.Root.Props {
  label?: ReactNode;
  /** Show the current value on the right of the label row. */
  showValue?: boolean;
  /** Muted helper text under the control. */
  description?: ReactNode;
}

/**
 * A value picker. Pass an array to `value`/`defaultValue` for a range — the
 * extra thumbs are rendered for you.
 *
 * ```tsx
 * <Slider label="Memory" defaultValue={128} min={64} max={512} step={64} showValue />
 * <Slider label="Price" defaultValue={[20, 80]} showValue />
 * ```
 */
export function Slider({
  className,
  label,
  showValue,
  description,
  defaultValue,
  value,
  ...props
}: SliderProps) {
  const current = value ?? defaultValue;
  const thumbCount = Array.isArray(current) ? current.length : 1;

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      value={value}
      defaultValue={defaultValue}
      className={cn(
        "flex w-full min-w-0 flex-col gap-2",
        // Disabled dims the whole control as one. A half-transparent thumb on
        // its own let the track show straight through it.
        "data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      {label || showValue ? (
        <div className="flex items-baseline justify-between gap-2">
          {label ? (
            <SliderPrimitive.Label className="text-sm font-medium text-heyo-default">
              {label}
            </SliderPrimitive.Label>
          ) : (
            <span />
          )}
          {showValue ? (
            <SliderPrimitive.Value className="text-xs tabular-nums text-heyo-subtle" />
          ) : null}
        </div>
      ) : null}

      <SliderPrimitive.Control className="flex h-4 w-full touch-none items-center select-none data-[disabled]:cursor-not-allowed">
        <SliderPrimitive.Track className="h-1.5 w-full rounded-full bg-heyo-fill">
          <SliderPrimitive.Indicator className="h-full rounded-full bg-heyo-brand" />
          {Array.from({ length: thumbCount }, (_, index) => (
            <SliderPrimitive.Thumb
              key={index}
              className={cn(
                // The raised-knob colour the switch uses: white on light, light grey on
                // dark — a dark knob on the white dark-mode track read as a hole.
                "size-4 rounded-full bg-heyo-thumb shadow-sm ring-1 ring-heyo-edge",
                "cursor-grab active:cursor-grabbing",
                // A soft halo while it's under the pointer or in hand — the
                // target reads bigger than its 16px, and the grab is felt.
                // Shadow and colour only: nothing here moves the thumb.
                "transition-[box-shadow] duration-150 ease-heyo",
                "hover:shadow-[0_0_0_4px_var(--color-heyo-brand-tint),var(--shadow-sm)]",
                "data-[dragging]:shadow-[0_0_0_5px_var(--color-heyo-brand-tint),var(--shadow-sm)]",
                "heyo-focus",
                "data-[disabled]:pointer-events-none",
              )}
            />
          ))}
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>

      {description ? (
        <p className="m-0 text-xs text-heyo-subtle">{description}</p>
      ) : null}
    </SliderPrimitive.Root>
  );
}
