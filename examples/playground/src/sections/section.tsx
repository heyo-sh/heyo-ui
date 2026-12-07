import { cn, Heading, renderIcon, Text } from "@heyo-sh/heyo-ui";
import type { ReactNode } from "react";
import { sectionIcons } from "./section-icons";

/** `"Button Group"` → `"button-group"`. Section titles double as anchor ids. */
export function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export interface SectionProps {
  /** The component's name, e.g. `"Checkbox"`. Also becomes the anchor id. */
  title: string;
  /** One line on what the component is for. */
  description?: ReactNode;
  children: ReactNode;
}

/**
 * One component, one section. The sidebar links to `#${slugify(title)}`, so
 * the title is the only place the name is written by hand.
 *
 * The demos sit in one framed panel, a hairline between each: the frame is
 * what makes "this is the component" and "this is the page about it" two
 * different things at a glance. No fill of its own — the components render on
 * the canvas they were designed for.
 */
export function Section({ title, description, children }: SectionProps) {
  const id = slugify(title);
  return (
    <section
      id={id}
      data-slot="playground-section"
      aria-labelledby={`${id}-title`}
      className="flex scroll-mt-20 flex-col gap-4"
    >
      <header className="flex flex-col gap-1.5">
        <div className="group/title flex items-center gap-2.5">
          {/* The glyph the sidebar and the palette use for this component. */}
          <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-heyo-base text-heyo-subtle shadow-xs ring-1 ring-heyo-hairline">
            {renderIcon(sectionIcons[title], "size-3.5")}
          </span>
          <Heading level={3} id={`${id}-title`}>
            {title}
          </Heading>
          <a
            href={`#${id}`}
            aria-label={`Link to ${title}`}
            className="rounded-sm px-0.5 text-sm text-heyo-inactive opacity-0 transition-opacity duration-100 group-hover/title:opacity-100 hover:text-heyo-subtle focus-visible:opacity-100 heyo-focus"
          >
            #
          </a>
        </div>
        {description ? (
          <Text size="sm" tone="subtle" className="max-w-[68ch] text-pretty">
            {description}
          </Text>
        ) : null}
      </header>
      <div className="flex min-w-0 flex-col divide-y divide-heyo-hairline rounded-xl ring-1 ring-heyo-hairline">
        {children}
      </div>
    </section>
  );
}

export interface ExampleProps {
  /** The prop or state on show, e.g. `variant` or `loading`. */
  label: string;
  /** Layout override for the demo area (it's a flex row by default). */
  className?: string;
  children: ReactNode;
}

/** A labelled row inside a section: one prop, every value it takes. */
export function Example({ label, className, children }: ExampleProps) {
  return (
    <div className="flex min-w-0 flex-col gap-3 px-5 py-4">
      <Text as="span" size="xs" tone="subtle" mono>
        {label}
      </Text>
      <div className={cn("flex flex-wrap items-center gap-2", className)}>
        {children}
      </div>
    </div>
  );
}

/** Demo area that stacks instead of flowing — for fields and settings rows. */
export function Stack({ label, className, children }: ExampleProps) {
  return (
    <Example
      label={label}
      // `flex-nowrap` is load-bearing: a *wrapping* column flex container sizes
      // its line from the content, so one wide child (a horizontal ScrollArea,
      // a table) would stretch the column past the page instead of being
      // clipped by it.
      className={cn("min-w-0 flex-col flex-nowrap items-stretch", className)}
    >
      {children}
    </Example>
  );
}
