"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { createContext, useContext, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { popupMotion, zTooltip } from "../lib/surface";

export type TooltipSide = "top" | "right" | "bottom" | "left";
export type TooltipAlign = "start" | "center" | "end";

/**
 * The delays an app-level `<Tooltip.Provider>` asked for, or `null` when there
 * isn't one. Each tooltip passes them straight to its trigger, so a bare
 * `<Tooltip>` still works with no setup.
 *
 * It deliberately does *not* wrap every tooltip in a Provider of its own: that
 * gave each one a private delay group, which quietly broke the one thing a
 * Provider is for — once a tooltip in a toolbar is showing, its neighbours
 * open instantly instead of making you wait out the delay again.
 */
const DelayContext = createContext<{
  delay: number;
  closeDelay: number;
} | null>(null);

export interface TooltipProviderProps extends TooltipPrimitive.Provider.Props {}

/**
 * The hover delay before the *first* tooltip opens.
 *
 * Long enough that sweeping the pointer across a toolbar doesn't strobe a
 * tooltip under every button it passes; short enough that a deliberate hover
 * is answered before it feels like waiting. Once one is open, its neighbours
 * open instantly and without animation (Base UI's delay group plus
 * `data-instant`), so reading along a toolbar costs the delay once. Keyboard
 * focus never waits.
 */
const DEFAULT_DELAY = 400;

/** Optional. Sets shared open/close delays for every tooltip beneath it. */
function TooltipProvider({
  delay = DEFAULT_DELAY,
  closeDelay = 0,
  children,
  ...props
}: TooltipProviderProps) {
  return (
    <DelayContext.Provider value={{ delay, closeDelay }}>
      <TooltipPrimitive.Provider
        delay={delay}
        closeDelay={closeDelay}
        {...props}
      >
        {children}
      </TooltipPrimitive.Provider>
    </DelayContext.Provider>
  );
}

export interface TooltipProps extends TooltipPrimitive.Root.Props {
  /** The tooltip text. Keep it to one line where you can. */
  content: ReactNode;
  side?: TooltipSide;
  align?: TooltipAlign;
  sideOffset?: number;
  alignOffset?: number;
  /** Hover delay in ms before the first tooltip opens. @default 400 */
  delay?: number;
  closeDelay?: number;
  /** Little pointer aimed at the trigger. */
  arrow?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * A hover/focus hint. No provider required. Waits a beat on the first hover,
 * then opens instantly for its neighbours; keyboard focus opens it at once.
 *
 * ```tsx
 * <Tooltip content="Redeploy" side="right">
 *   <Button icon={IconRefresh} shape="square" aria-label="Redeploy" />
 * </Tooltip>
 * ```
 */
function TooltipRoot({
  content,
  side = "top",
  align = "center",
  sideOffset = 6,
  alignOffset,
  delay,
  closeDelay,
  arrow = true,
  className,
  children,
  ...props
}: TooltipProps) {
  const inherited = useContext(DelayContext);

  return (
    <TooltipPrimitive.Root {...props}>
      <TooltipPrimitive.Trigger
        delay={delay ?? inherited?.delay ?? DEFAULT_DELAY}
        closeDelay={closeDelay ?? inherited?.closeDelay ?? 0}
        render={children as never}
      />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner
          side={side}
          align={align}
          sideOffset={sideOffset}
          alignOffset={alignOffset}
          // On the positioner, and the highest layer there is: a tooltip
          // explains whatever is on top, so nothing may cover it — not a
          // dialog it was opened from, not the menu it is anchored inside.
          // (The popup below is inside the positioner's stacking context,
          // so a z-index there would only order it against its siblings.)
          className={zTooltip}
        >
          <TooltipPrimitive.Popup
            data-slot="tooltip"
            className={cn(
              "max-w-64 origin-(--transform-origin) rounded-md px-2 py-1",
              "bg-heyo-contrast text-xs leading-4 text-heyo-inverse",
              "shadow-md select-none",
              popupMotion,
              className,
            )}
          >
            {arrow ? (
              <TooltipPrimitive.Arrow className="data-[side=bottom]:-top-[7px] data-[side=bottom]:rotate-180 data-[side=left]:-right-[11px] data-[side=left]:-rotate-90 data-[side=right]:-left-[11px] data-[side=right]:rotate-90 data-[side=top]:-bottom-[7px]">
                <svg
                  width="10"
                  height="8"
                  viewBox="0 0 10 8"
                  aria-hidden
                  className="fill-heyo-contrast"
                >
                  <path d="M5 8 0 0h10L5 8Z" />
                </svg>
              </TooltipPrimitive.Arrow>
            ) : null}
            {content}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

export const Tooltip = Object.assign(TooltipRoot, {
  Provider: TooltipProvider,
});
