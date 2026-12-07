"use client";

import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import {
  controlChrome,
  controlSizeVariants,
  type ControlSize,
} from "../lib/control";
import { GripVerticalIcon, MinusIcon, PlusIcon } from "../lib/icons";
import { Field, type FieldOwnProps } from "./field";

/**
 * The stepper buttons: square, full height, one per side of a hairline.
 *
 * Side by side rather than stacked. Two stacked halves of a 32px control are
 * 15px-tall targets with 12px chevrons in them — fiddly with a mouse,
 * hopeless with a thumb. A − and a + at the control's own height are 32px
 * squares that say what they do, and the field stays exactly as tall as every
 * other control.
 */
const stepperClass = cn(
  "flex aspect-square h-full shrink-0 cursor-pointer items-center justify-center",
  "border-l border-heyo-hairline text-heyo-subtle select-none",
  "transition-colors duration-100 ease-heyo",
  "hover:bg-heyo-tint hover:text-heyo-default active:bg-heyo-fill",
  "data-disabled:cursor-not-allowed data-disabled:text-heyo-inactive data-disabled:hover:bg-transparent",
);

const stepperIconSize: Record<ControlSize, string> = {
  xs: "size-2.5",
  sm: "size-3",
  base: "size-3.5",
  lg: "size-4",
};

export interface NumberFieldProps
  extends Omit<NumberFieldPrimitive.Root.Props, "render">, FieldOwnProps {
  size?: ControlSize;
  placeholder?: string;
  /** Flush addon on the right edge — `req/s`, `GB`, `%`. */
  suffix?: ReactNode;
  /**
   * Adds a grip on the left edge that you drag sideways to sweep the value.
   * The only comfortable way to dial a number in while watching something else
   * update, and it costs one 20px handle.
   * @default false
   */
  scrubbable?: boolean;
  className?: string;
  fieldClassName?: string;
  "aria-label"?: string;
}

/**
 * A numeric input with a stepper.
 *
 * Use it wherever a `<input type="number">` would go and you care about the
 * result: it formats with `Intl.NumberFormat`, clamps to `min`/`max`, steps
 * with ↑/↓ (×10 with Shift, ÷10 with Alt) and never lets a stray scroll
 * silently change the value unless you ask for `allowWheelScrub`.
 */
export function NumberField({
  className,
  fieldClassName,
  size = "base",
  placeholder,
  suffix,
  scrubbable,
  label,
  description,
  error,
  optional,
  labelAside,
  disabled,
  "aria-label": ariaLabel,
  ...props
}: NumberFieldProps) {
  const hasField =
    label !== undefined || description !== undefined || error !== undefined;

  const control = (
    <NumberFieldPrimitive.Root
      data-slot="number-field"
      disabled={disabled}
      {...props}
    >
      <NumberFieldPrimitive.Group
        className={cn(
          controlChrome,
          controlSizeVariants({ size }),
          "flex items-stretch overflow-hidden p-0",
          "focus-within:ring-[1.5px] focus-within:ring-heyo-focus/45",
          "data-disabled:bg-heyo-recessed data-disabled:text-heyo-inactive",
          className,
        )}
      >
        {scrubbable ? (
          <NumberFieldPrimitive.ScrubArea
            className={cn(
              "flex shrink-0 cursor-ew-resize items-center border-r border-heyo-hairline",
              "bg-heyo-recessed px-1 text-heyo-subtle select-none",
              "transition-colors hover:text-heyo-default",
            )}
          >
            <GripVerticalIcon aria-hidden className="size-3.5" />
            <NumberFieldPrimitive.ScrubAreaCursor />
          </NumberFieldPrimitive.ScrubArea>
        ) : null}

        <NumberFieldPrimitive.Input
          aria-label={ariaLabel}
          placeholder={placeholder}
          className={cn(
            "h-full w-full min-w-0 border-0 bg-transparent px-2.5 text-inherit tabular-nums",
            "outline-none heyo-placeholder disabled:cursor-not-allowed",
          )}
        />

        {suffix ? (
          <span className="flex shrink-0 items-center border-l border-heyo-hairline bg-heyo-recessed px-2 text-xs text-heyo-subtle">
            {suffix}
          </span>
        ) : null}

        <NumberFieldPrimitive.Decrement
          aria-label="Decrease"
          className={stepperClass}
        >
          <MinusIcon className={stepperIconSize[size]} strokeWidth={2} />
        </NumberFieldPrimitive.Decrement>
        <NumberFieldPrimitive.Increment
          aria-label="Increase"
          className={stepperClass}
        >
          <PlusIcon className={stepperIconSize[size]} strokeWidth={2} />
        </NumberFieldPrimitive.Increment>
      </NumberFieldPrimitive.Group>
    </NumberFieldPrimitive.Root>
  );

  if (!hasField) return control;

  return (
    <Field
      className={fieldClassName}
      label={label}
      description={description}
      error={error}
      optional={optional}
      labelAside={labelAside}
      disabled={disabled}
    >
      {control}
    </Field>
  );
}
