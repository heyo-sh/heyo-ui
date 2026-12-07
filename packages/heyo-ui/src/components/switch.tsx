"use client";

import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface SwitchProps extends SwitchPrimitive.Root.Props {
  label?: ReactNode;
  description?: ReactNode;
  /** Put the control after the text — handy in settings rows. */
  align?: "start" | "end";
  wrapperClassName?: string;
}

/** A binary toggle. Use it for settings that apply immediately. */
export function Switch({
  className,
  wrapperClassName,
  label,
  description,
  align = "start",
  disabled,
  ...props
}: SwitchProps) {
  const toggle = (
    <SwitchPrimitive.Root
      data-slot="switch"
      disabled={disabled}
      className={cn(
        // A pill. The rounded track is what says "this slides" — the one
        // control whose shape *is* the affordance — so it doesn't borrow the
        // square radius of the boxes around it.
        "group/switch relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full p-0.5",
        "bg-heyo-fill ring-1 ring-inset ring-heyo-edge",
        "transition-[background-color,box-shadow] duration-150 ease-heyo",
        "heyo-focus",
        "data-[checked]:bg-heyo-brand data-[checked]:ring-transparent",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        "motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          // Lighter than the track when off (a handle, not a hole), and the
          // inverse of the brand when on, so it reads in both colour modes.
          "h-4 w-4 rounded-full bg-heyo-thumb shadow-sm ring-1 ring-black/5",
          "data-[checked]:bg-heyo-on-brand",
          "transition-[translate,width,background-color] duration-150 ease-heyo",
          "data-[checked]:translate-x-4",
          // Press feedback, the way a real switch gives under a thumb: the
          // knob stretches toward the side it's about to travel to. On, it
          // grows leftward, so it shifts to keep its right edge pinned.
          "group-active/switch:w-5 group-active/switch:data-[checked]:translate-x-3",
          "group-data-[disabled]/switch:w-4 group-data-[disabled]/switch:data-[checked]:translate-x-4",
          "motion-reduce:transition-none",
        )}
      />
    </SwitchPrimitive.Root>
  );

  if (!label && !description) return toggle;

  return (
    <label
      data-slot="switch-field"
      className={cn(
        "flex cursor-pointer items-start gap-2.5 select-none",
        align === "end" && "w-full justify-between",
        // The switch dims itself; the row only greys its text (below), so a
        // labelled switch isn't faded twice.
        disabled && "cursor-not-allowed",
        wrapperClassName,
      )}
    >
      {align === "start" ? (
        <span className="flex h-5 items-center">{toggle}</span>
      ) : null}
      <span className="flex min-w-0 flex-col gap-0.5">
        {label ? (
          <span
            className={cn(
              "text-sm leading-5 font-medium text-heyo-default",
              disabled && "text-heyo-inactive",
            )}
          >
            {label}
          </span>
        ) : null}
        {description ? (
          <span
            className={cn(
              "text-xs leading-4 text-heyo-subtle",
              disabled && "text-heyo-inactive",
            )}
          >
            {description}
          </span>
        ) : null}
      </span>
      {align === "end" ? (
        <span className="flex h-5 items-center">{toggle}</span>
      ) : null}
    </label>
  );
}
