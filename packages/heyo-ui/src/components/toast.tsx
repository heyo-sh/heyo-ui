"use client";

import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "../lib/cn";
import {
  DangerIcon,
  InfoIcon,
  SuccessIcon,
  WarningIcon,
  XIcon,
} from "../lib/icons";
import { zPopup } from "../lib/surface";

/**
 * A module-level manager, so toasts can be fired from anywhere — event
 * handlers, route loaders, plain async functions — without a hook or a context
 * in sight. `<Toaster />` renders whatever it holds.
 */
const manager = ToastPrimitive.createToastManager();

type ToastTone = "neutral" | "success" | "warning" | "danger" | "info";

export interface ToastOptions {
  description?: ReactNode;
  /** Milliseconds before auto-dismiss. `0` keeps it until closed. */
  timeout?: number;
  actionProps?: Record<string, unknown>;
}

function show(title: ReactNode, tone: ToastTone, options?: ToastOptions) {
  return manager.add({ title, type: tone, ...options });
}

/**
 * Fire a toast.
 *
 * ```tsx
 * toast("Saved");
 * toast.success("Deployed", { description: "acme-api is live" });
 * toast.error("Deploy failed", { timeout: 0 });
 * await toast.promise(deploy(), {
 *   loading: "Deploying…",
 *   success: "Deployed",
 *   error: "Deploy failed",
 * });
 * ```
 */
export const toast = Object.assign(
  (title: ReactNode, options?: ToastOptions) => show(title, "neutral", options),
  {
    success: (title: ReactNode, options?: ToastOptions) =>
      show(title, "success", options),
    error: (title: ReactNode, options?: ToastOptions) =>
      show(title, "danger", options),
    warning: (title: ReactNode, options?: ToastOptions) =>
      show(title, "warning", options),
    info: (title: ReactNode, options?: ToastOptions) =>
      show(title, "info", options),
    promise: manager.promise,
    close: manager.close,
    update: manager.update,
    /** The raw Base UI manager, for anything the shorthands don't cover. */
    manager,
  },
);

const toneIcon = {
  success: SuccessIcon,
  warning: WarningIcon,
  danger: DangerIcon,
  info: InfoIcon,
} as const;

const toneColor: Record<string, string> = {
  success: "text-heyo-success",
  warning: "text-heyo-warning",
  danger: "text-heyo-danger",
  info: "text-heyo-info",
};

type ToasterPosition =
  "bottom-right" | "bottom-left" | "top-right" | "top-left";

function ToastList({ position }: { position: ToasterPosition }) {
  const { toasts } = ToastPrimitive.useToastManager();
  const fromTop = position.startsWith("top");
  // Dismissed toward the edge it lives on, or the side it's pinned to — the
  // two directions that read as "away".
  const swipeDirection = [
    fromTop ? "up" : "down",
    position.endsWith("right") ? "right" : "left",
  ] as const;

  return toasts.map((item) => {
    const Icon = toneIcon[item.type as keyof typeof toneIcon];

    return (
      <ToastPrimitive.Root
        key={item.id}
        toast={item}
        swipeDirection={[...swipeDirection]}
        data-slot="toast"
        data-from={fromTop ? "top" : "bottom"}
        style={{ "--toast-dir": fromTop ? 1 : -1 } as CSSProperties}
        className={cn(
          // The stacking, swipe and enter/exit motion live in the
          // `heyo-toast` utility (theme.css) — too much logic for classes.
          "heyo-toast absolute inset-x-0 select-none",
          fromTop ? "top-0" : "bottom-0",
          "rounded-xl bg-heyo-base shadow-lg ring-1 ring-heyo-line",
          "touch-none",
        )}
      >
        <ToastPrimitive.Content
          className={cn(
            "flex h-full items-start gap-2.5 overflow-hidden p-3",
            // Only the front card has a face. The ones behind are edges of
            // paper; their text would only show through as noise.
            "transition-opacity duration-200 ease-heyo",
            "data-[behind]:opacity-0 data-[expanded]:opacity-100",
          )}
        >
          {Icon ? (
            <Icon
              className={cn("mt-0.5 size-4 shrink-0", toneColor[item.type!])}
            />
          ) : null}

          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <ToastPrimitive.Title className="m-0 text-sm font-medium text-heyo-strong" />
            <ToastPrimitive.Description className="m-0 text-xs text-heyo-subtle" />
          </div>

          <ToastPrimitive.Close
            aria-label="Dismiss"
            className={cn(
              "-mt-0.5 -mr-0.5 shrink-0 cursor-pointer rounded-sm p-1",
              "text-heyo-subtle transition-colors hover:bg-heyo-tint hover:text-heyo-default",
              "heyo-focus",
            )}
          >
            <XIcon className="size-3.5" />
          </ToastPrimitive.Close>
        </ToastPrimitive.Content>
      </ToastPrimitive.Root>
    );
  });
}

export interface ToasterProps {
  /** Corner the stack lives in. */
  position?: ToasterPosition;
  /** How many stay visible before the oldest is dropped. */
  limit?: number;
  /** Default auto-dismiss, in ms. */
  timeout?: number;
}

const positions = {
  "bottom-right": "bottom-4 right-4",
  "bottom-left": "bottom-4 left-4",
  "top-right": "top-4 right-4",
  "top-left": "top-4 left-4",
} as const;

/**
 * Mount once, near the root. Everything else goes through `toast()`.
 *
 * ```tsx
 * <Toaster />
 * ```
 */
export function Toaster({
  position = "bottom-right",
  limit = 3,
  timeout = 5000,
}: ToasterProps) {
  return (
    <ToastPrimitive.Provider
      toastManager={manager}
      limit={limit}
      timeout={timeout}
    >
      <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport
          data-slot="toaster"
          data-position={position}
          className={cn(
            // Above dialogs, not level with them: a toast is usually the
            // answer to something done inside one, and an answer hidden
            // behind the question is no answer at all.
            "fixed w-80 max-w-[calc(100vw-2rem)] outline-none",
            zPopup,
            positions[position],
          )}
        >
          <ToastList position={position} />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  );
}
