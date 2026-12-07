import {
  Button,
  Command,
  Input,
  Popover,
  Sidebar,
  Text,
  Toaster,
  Tooltip,
  type CommandItem,
} from "@heyo-sh/heyo-ui";
import { useEffect, useMemo, useRef, useState } from "react";
import { MoonIcon, SearchIcon, SunIcon } from "./icons";
import { sectionGroups, sections } from "./sections";

/**
 * The section the reader is on: the last one whose top has scrolled into the
 * upper third of the window. Plain scroll math rather than an
 * IntersectionObserver — a tall section (a data table) can cover the whole
 * viewport, and "the last heading above the reading line" is exactly the
 * question a table of contents asks.
 */
function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState(ids[0]!);

  useEffect(() => {
    let frame = 0;
    function update() {
      frame = 0;
      const offset = Math.min(window.innerHeight * 0.3, 280);
      let current = ids[0]!;
      for (const id of ids) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top - offset <= 0) {
          current = id;
        }
      }
      // At the very bottom the last short sections can never reach the top.
      const atEnd =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      setActive(atEnd ? ids[ids.length - 1]! : current);
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids]);

  return [active, setActive] as const;
}

export function App() {
  const [dark, setDark] = useState(false);
  const [query, setQuery] = useState("");
  const ids = useMemo(() => sections.map((section) => section.id), []);
  const [active, setActive] = useScrollSpy(ids);
  const nav = useRef<HTMLDivElement>(null);

  // Keep the current entry in view as the page scrolls past the fold of a
  // long sidebar — but only nudge it, never yank the list around.
  useEffect(() => {
    nav.current
      ?.querySelector<HTMLElement>(`[href="#${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return sectionGroups;
    return sectionGroups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) =>
          item.name.toLowerCase().includes(needle),
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [query]);

  function toggleMode() {
    const next = !dark;
    setDark(next);
    document.documentElement.setAttribute("data-mode", next ? "dark" : "light");
  }

  function jump(id: string) {
    setActive(id);
    document.getElementById(id)?.scrollIntoView();
  }

  /** The palette searches the same registry the sidebar renders. */
  const commands = useMemo<CommandItem[]>(
    () => [
      ...sectionGroups.flatMap((group) =>
        group.items.map((item) => ({
          value: item.id,
          label: item.name,
          group: group.label,
          icon: item.icon,
          onSelect: () => jump(item.id),
        })),
      ),
      {
        value: "toggle-mode",
        label: dark ? "Switch to light mode" : "Switch to dark mode",
        group: "Theme",
        icon: dark ? SunIcon : MoonIcon,
        onSelect: toggleMode,
      },
    ],
    [dark],
  );

  const current = sections.find((section) => section.id === active);
  const currentGroup = sectionGroups.find((group) =>
    group.items.some((item) => item.id === active),
  );

  return (
    <Tooltip.Provider>
      <Sidebar.Provider defaultOpen>
        <Sidebar>
          <Sidebar.Header className="gap-2.5 border-b-0 pb-1">
            <div className="flex items-center gap-2 px-1 pt-0.5">
              <div className="grid size-6 shrink-0 place-items-center rounded-md bg-heyo-contrast text-heyo-inverse shadow-xs">
                <span className="font-mono text-[11px] font-semibold">h</span>
              </div>
              <Sidebar.Label className="text-sm font-semibold text-heyo-strong">
                heyo-ui
              </Sidebar.Label>
              <Sidebar.Trigger className="ml-auto" />
            </div>
            <Input
              size="sm"
              icon={SearchIcon}
              placeholder="Filter components…"
              aria-label="Filter components"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="group-data-[state=collapsed]/sidebar:hidden"
            />
          </Sidebar.Header>

          <Sidebar.Content ref={nav} className="gap-3 pt-1">
            {matches.map((group) => (
              <Sidebar.Group key={group.label}>
                <Sidebar.GroupLabel>{group.label}</Sidebar.GroupLabel>
                <Sidebar.Menu>
                  {group.items.map((item) => (
                    <Sidebar.MenuButton
                      key={item.id}
                      icon={item.icon}
                      active={active === item.id}
                      aria-current={active === item.id ? "location" : undefined}
                      onClick={() => setActive(item.id)}
                      render={<a href={`#${item.id}`} />}
                      className="min-h-7"
                    >
                      {item.name}
                    </Sidebar.MenuButton>
                  ))}
                </Sidebar.Menu>
              </Sidebar.Group>
            ))}

            {matches.length === 0 ? (
              <div className="px-2.5 py-2">
                <Text size="sm" tone="subtle">
                  Nothing matches “{query}”.
                </Text>
              </div>
            ) : null}
          </Sidebar.Content>

          <Sidebar.Footer>
            {/* An app-wide measurement: here, a getting-started checklist. */}
            <Popover>
              <Popover.Trigger
                render={
                  <Sidebar.Meter
                    label="Getting started"
                    value={3}
                    max={5}
                    description="Next: Invite your team"
                  />
                }
              />
              <Popover.Content
                side="right"
                align="end"
                sideOffset={8}
                title="Getting started"
                description="3 of 5 done"
              >
                <ol className="m-0 flex list-decimal flex-col gap-1 pl-4 text-sm text-heyo-default">
                  <li className="text-heyo-subtle line-through">
                    Create a project
                  </li>
                  <li className="text-heyo-subtle line-through">
                    Connect a domain
                  </li>
                  <li className="text-heyo-subtle line-through">Deploy</li>
                  <li className="font-medium text-heyo-strong">
                    Invite your team
                  </li>
                  <li>Set up alerts</li>
                </ol>
              </Popover.Content>
            </Popover>
            <Sidebar.Menu>
              <Sidebar.MenuButton
                icon={dark ? SunIcon : MoonIcon}
                onClick={toggleMode}
                className="min-h-7"
              >
                {dark ? "Light mode" : "Dark mode"}
              </Sidebar.MenuButton>
            </Sidebar.Menu>
          </Sidebar.Footer>
          <Sidebar.Rail />
        </Sidebar>

        <Sidebar.Inset>
          {/* Translucent, so the page reads as passing *under* the bar rather
              than being cut off by it. */}
          <header className="sticky top-0 z-30 flex h-12 shrink-0 items-center gap-3 border-b border-heyo-hairline bg-heyo-canvas/80 px-5 backdrop-blur-md backdrop-saturate-150">
            {/* On a phone the sidebar is a drawer, and its own trigger lives
                inside it — so the bar needs one to open it. */}
            <Sidebar.Trigger className="-ml-1.5 md:hidden" />
            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 items-center gap-1.5 text-sm"
            >
              <span className="text-heyo-subtle">Components</span>
              {currentGroup ? (
                <>
                  <span aria-hidden className="text-heyo-inactive">
                    /
                  </span>
                  <span className="hidden text-heyo-subtle sm:inline">
                    {currentGroup.label}
                  </span>
                  <span
                    aria-hidden
                    className="hidden text-heyo-inactive sm:inline"
                  >
                    /
                  </span>
                </>
              ) : null}
              <span className="truncate font-medium text-heyo-strong">
                {current?.name}
              </span>
            </nav>
            <div className="ml-auto flex items-center gap-1.5">
              <Command
                items={commands}
                placeholder="Jump to a component…"
                trigger={
                  <Button
                    size="sm"
                    variant="outline"
                    icon={SearchIcon}
                    className="gap-2 text-heyo-subtle"
                  >
                    Search
                    <Command.Shortcut keys="mod+k" />
                  </Button>
                }
              />
              <Tooltip content={dark ? "Light mode" : "Dark mode"}>
                <Button
                  size="sm"
                  variant="ghost"
                  shape="square"
                  icon={dark ? SunIcon : MoonIcon}
                  aria-label={
                    dark ? "Switch to light mode" : "Switch to dark mode"
                  }
                  onClick={toggleMode}
                />
              </Tooltip>
            </div>
          </header>

          <main className="mx-auto flex w-full max-w-4xl flex-col gap-16 px-6 pt-10 pb-32">
            <div className="flex flex-col gap-2">
              <h1 className="m-0 text-3xl font-semibold text-balance text-heyo-strong">
                Components
              </h1>
              <Text tone="subtle" className="max-w-[60ch] text-pretty">
                {sections.length} components for dashboards and internal tools.
                Flat, dense, one set of classes for both colour modes, and every
                one of them on this page.
              </Text>
            </div>
            {sections.map(({ id, Component }) => (
              <Component key={id} />
            ))}
          </main>
        </Sidebar.Inset>
      </Sidebar.Provider>
      <Toaster />
    </Tooltip.Provider>
  );
}
