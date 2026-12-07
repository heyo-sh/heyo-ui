"use client";

import {
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import { renderIcon, type IconLike } from "../lib/icon-slot";
import { ChevronRightIcon } from "../lib/icons";

export interface TreeNode {
  id: string;
  label: ReactNode;
  icon?: IconLike;
  /** Right-aligned hint — a count, a status dot, a size. */
  meta?: ReactNode;
  disabled?: boolean;
  /**
   * Children. An empty array still renders a chevron (an empty folder); leave
   * it `undefined` for a leaf.
   */
  children?: TreeNode[];
}

export interface TreeProps extends Omit<ComponentProps<"div">, "onSelect"> {
  nodes: TreeNode[];
  /** Ids of the open branches. Uncontrolled unless you pass `onExpandedChange`. */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
  selected?: string | null;
  onSelect?: (node: TreeNode) => void;
  /** Icon for open branches, when it differs from `icon`. */
  openIcon?: IconLike;
}

/**
 * A collapsible hierarchy — file trees, resource explorers, nested config.
 *
 * Indentation is drawn as a guide line per level rather than as padding, so at
 * depth five you can still see which branch a row belongs to.
 *
 * The whole tree is one Tab stop (roving tabindex), and the keys are the ones
 * every file explorer uses: ↑/↓ move between visible rows, → opens a branch
 * and then steps into it, ← closes it and then steps out to the parent,
 * Home/End jump to the ends, and typing a few letters jumps to the next row
 * whose label starts with them. Enter and Space press the row.
 */
export function Tree({
  className,
  nodes,
  expanded,
  defaultExpanded = [],
  onExpandedChange,
  selected,
  onSelect,
  openIcon,
  onKeyDown,
  ...props
}: TreeProps) {
  const [uncontrolled, setUncontrolled] = useState<string[]>(defaultExpanded);
  const open = expanded ?? uncontrolled;
  const openSet = useMemo(() => new Set(open), [open]);

  /** Every row a user can currently see, in reading order. */
  const visible = useMemo(() => {
    const rows: VisibleRow[] = [];
    const walk = (list: TreeNode[], parent: string | null) => {
      for (const node of list) {
        rows.push({ node, parent });
        if (node.children && openSet.has(node.id)) walk(node.children, node.id);
      }
    };
    walk(nodes, null);
    return rows;
  }, [nodes, openSet]);

  const items = useRef(new Map<string, HTMLButtonElement>());
  const [active, setActive] = useState<string | null>(null);
  const typeahead = useRef({ text: "", timer: 0 });

  // The single Tab stop: wherever the user last was, else the selection, else
  // the first row. Falls back the same way when that row gets collapsed away.
  const enabled = visible.filter((row) => !row.node.disabled);
  const tabStop =
    enabled.find((row) => row.node.id === active)?.node.id ??
    enabled.find((row) => row.node.id === selected)?.node.id ??
    enabled[0]?.node.id ??
    null;

  function setOpen(id: string, next: boolean) {
    if (openSet.has(id) === next) return;
    const list = next ? [...open, id] : open.filter((item) => item !== id);
    if (expanded === undefined) setUncontrolled(list);
    onExpandedChange?.(list);
  }

  function toggle(id: string) {
    setOpen(id, !openSet.has(id));
  }

  function focus(id: string | undefined) {
    if (!id) return;
    setActive(id);
    items.current.get(id)?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.altKey || event.ctrlKey) return;

    const id = (event.target as HTMLElement)
      .closest<HTMLElement>("[data-tree-id]")
      ?.getAttribute("data-tree-id");
    const index = enabled.findIndex((row) => row.node.id === id);
    const row = enabled[index];
    if (!row) return;
    const { node } = row;
    const branch = node.children !== undefined;

    let handled = true;
    switch (event.key) {
      case "ArrowDown":
        focus(enabled[index + 1]?.node.id);
        break;
      case "ArrowUp":
        focus(enabled[index - 1]?.node.id);
        break;
      case "Home":
        focus(enabled[0]?.node.id);
        break;
      case "End":
        focus(enabled[enabled.length - 1]?.node.id);
        break;
      case "ArrowRight":
        if (!branch) break;
        if (!openSet.has(node.id)) setOpen(node.id, true);
        else focus(node.children!.find((child) => !child.disabled)?.id);
        break;
      case "ArrowLeft":
        if (branch && openSet.has(node.id)) setOpen(node.id, false);
        else focus(row.parent ?? undefined);
        break;
      default:
        handled = false;
    }

    // Type to jump. Printable keys only, and never with ⌘ held, so browser
    // shortcuts still work. The buffer resets after a short pause, the way
    // Finder and native listboxes do it. A Space that starts a search is still
    // a press; one in the middle of "my file" is part of the search.
    const state = typeahead.current;
    const printable = event.key.length === 1 && !event.metaKey;
    if (!handled && printable && (event.key !== " " || state.text)) {
      window.clearTimeout(state.timer);
      state.text += event.key.toLowerCase();
      state.timer = window.setTimeout(() => (state.text = ""), 500);

      // A repeated single letter cycles through matches instead of searching
      // for "aa".
      const cycling = [...state.text].every((char) => char === state.text[0]);
      const needle = cycling ? state.text[0]! : state.text;
      const start = cycling || state.text.length === 1 ? index + 1 : index;
      const ordered = [...enabled.slice(start), ...enabled.slice(0, start)];
      const match = ordered.find((candidate) =>
        items.current
          .get(candidate.node.id)
          ?.textContent?.trim()
          .toLowerCase()
          .startsWith(needle),
      );
      if (match) focus(match.node.id);
      handled = true;
    }

    if (handled) event.preventDefault();
  }

  return (
    <div
      role="tree"
      data-slot="tree"
      className={cn("flex min-w-0 flex-col", className)}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {nodes.map((node, index) => (
        <TreeBranch
          key={node.id}
          node={node}
          depth={0}
          position={index + 1}
          setSize={nodes.length}
          openSet={openSet}
          toggle={toggle}
          selectable={selected !== undefined || onSelect !== undefined}
          selected={selected}
          onSelect={onSelect}
          openIcon={openIcon}
          tabStop={tabStop}
          setActive={setActive}
          items={items.current}
        />
      ))}
    </div>
  );
}

interface VisibleRow {
  node: TreeNode;
  parent: string | null;
}

function TreeBranch({
  node,
  depth,
  position,
  setSize,
  openSet,
  toggle,
  selectable,
  selected,
  onSelect,
  openIcon,
  tabStop,
  setActive,
  items,
}: {
  node: TreeNode;
  depth: number;
  position: number;
  setSize: number;
  openSet: Set<string>;
  toggle: (id: string) => void;
  selectable: boolean;
  selected?: string | null;
  onSelect?: (node: TreeNode) => void;
  openIcon?: IconLike;
  tabStop: string | null;
  setActive: (id: string) => void;
  items: Map<string, HTMLButtonElement>;
}) {
  const branch = node.children !== undefined;
  const isOpen = branch && openSet.has(node.id);
  const isSelected = selected === node.id;
  const icon = isOpen ? (openIcon ?? node.icon) : node.icon;

  return (
    <div role="none" className="min-w-0">
      <button
        ref={(element) => {
          if (element) items.set(node.id, element);
          else items.delete(node.id);
        }}
        type="button"
        role="treeitem"
        tabIndex={node.id === tabStop ? 0 : -1}
        aria-expanded={branch ? isOpen : undefined}
        // Only a tree that has a selection says so; otherwise a screen reader
        // announces "not selected" on every row of a plain outline.
        aria-selected={selectable ? isSelected : undefined}
        aria-level={depth + 1}
        aria-posinset={position}
        aria-setsize={setSize}
        disabled={node.disabled}
        data-slot="tree-item"
        data-tree-id={node.id}
        data-selected={isSelected ? "" : undefined}
        onFocus={() => setActive(node.id)}
        onClick={() => {
          if (branch) toggle(node.id);
          onSelect?.(node);
        }}
        // The indent is padding on the row, not a wrapper, so the hover and
        // selection tints run the full width instead of stopping at the text.
        style={{ paddingLeft: `${depth * 0.875 + 0.375}rem` }}
        className={cn(
          "flex h-7 w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-md pr-2",
          "text-left text-sm text-heyo-default transition-colors duration-75",
          "hover:bg-heyo-tint heyo-focus",
          "data-selected:bg-heyo-brand-tint data-selected:font-medium data-selected:text-heyo-strong",
          "disabled:pointer-events-none disabled:text-heyo-inactive",
        )}
      >
        <span className="flex size-4 shrink-0 items-center justify-center">
          {branch ? (
            <ChevronRightIcon
              aria-hidden
              className={cn(
                "size-3.5 text-heyo-subtle",
                // `rotate`, not `transform`: Tailwind v4's rotate-90 sets the
                // standalone property, so transitioning `transform` does nothing.
                "transition-[rotate] duration-150 ease-heyo motion-reduce:transition-none",
                isOpen && "rotate-90",
              )}
            />
          ) : null}
        </span>

        {icon ? (
          <span className="size-3.5 shrink-0 text-heyo-subtle">
            {renderIcon(icon, "size-full")}
          </span>
        ) : null}

        <span className="min-w-0 flex-1 truncate">{node.label}</span>

        {node.meta ? (
          <span className="shrink-0 text-xs text-heyo-subtle">{node.meta}</span>
        ) : null}
      </button>

      {branch && isOpen ? (
        <div
          role="group"
          className="relative min-w-0"
          // The guide line sits under the chevron column of the parent row, so
          // it reads as "these belong to that".
          style={{ ["--tree-guide" as string]: `${depth * 0.875 + 0.8}rem` }}
        >
          <span
            aria-hidden
            className="absolute top-0 bottom-0 left-(--tree-guide) w-px bg-heyo-hairline"
          />
          {node.children!.map((child, index, siblings) => (
            <TreeBranch
              key={child.id}
              node={child}
              depth={depth + 1}
              position={index + 1}
              setSize={siblings.length}
              openSet={openSet}
              toggle={toggle}
              selectable={selectable}
              selected={selected}
              onSelect={onSelect}
              openIcon={openIcon}
              tabStop={tabStop}
              setActive={setActive}
              items={items}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
