import type { ReactNode } from "react";
import {
  inlineText,
  parseReleaseNotes,
  type MdBlock,
  type MdInline,
} from "@/lib/release-notes-markdown";
import { cn } from "@/lib/utils";

/**
 * One release's notes, from the markdown GitHub stores, as React elements.
 * The parser in `lib/release-notes-markdown.ts` only knows the slice of
 * markdown the app's CHANGELOG uses, and nothing here sets HTML: a stray tag
 * in a release body shows up as text, never as markup.
 *
 * The CHANGELOG's `###` headings ("Added", "Changed", "Fixed") are set as
 * the timing-screen labels used across the AIO pages, each with its own colour
 * so the kind of change reads at a glance.
 */

/** Section colour by heading. Anything unexpected falls back to the plain label. */
const SECTION_TONE: Record<string, string> = {
  added: "text-success",
  new: "text-success",
  changed: "text-cyan",
  improved: "text-cyan",
  fixed: "text-flag-amber",
  removed: "text-subtle",
};

function Inline({ nodes }: { nodes: MdInline[] }): ReactNode {
  return nodes.map((node, i) => {
    switch (node.type) {
      case "text":
        return node.value;
      case "strong":
        return (
          <strong key={i} className="font-semibold text-ink">
            <Inline nodes={node.children} />
          </strong>
        );
      case "em":
        return (
          <em key={i}>
            <Inline nodes={node.children} />
          </em>
        );
      case "code":
        return (
          <code
            key={i}
            className="rounded-sm border border-line bg-surface/70 px-1 py-px font-mono text-[0.85em] text-ink"
          >
            {node.value}
          </code>
        );
      case "link":
        return (
          <a
            key={i}
            href={node.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan underline decoration-cyan/40 underline-offset-4 hover:decoration-cyan"
          >
            <Inline nodes={node.children} />
          </a>
        );
    }
  });
}

function Blocks({
  blocks,
  depth,
  leadFirst = false,
  headingLevel,
}: {
  blocks: MdBlock[];
  depth: number;
  leadFirst?: boolean;
  headingLevel: 3 | 4 | 5;
}) {
  return blocks.map((block, i) => {
    switch (block.type) {
      case "heading": {
        const label = inlineText(block.children);
        const Tag = `h${headingLevel}` as const;
        return (
          <Tag
            key={i}
            className={cn(
              "mb-4 mt-9 flex items-center gap-3 font-mono text-[11px] font-normal uppercase tracking-[0.24em] first:mt-0",
              SECTION_TONE[label.trim().toLowerCase()] ?? "text-subtle",
            )}
          >
            <span aria-hidden className="h-1.5 w-1.5 shrink-0 bg-current" />
            <Inline nodes={block.children} />
            <span aria-hidden className="h-px flex-1 bg-line" />
          </Tag>
        );
      }
      case "paragraph": {
        const lead = leadFirst && depth === 0 && i === 0;
        return (
          <p
            key={i}
            className={cn(
              lead
                ? "mb-8 text-lg leading-relaxed text-ink/90"
                : "mt-3 leading-relaxed text-muted first:mt-0",
            )}
          >
            <Inline nodes={block.children} />
          </p>
        );
      }
      case "list": {
        const ListTag = block.ordered ? "ol" : "ul";
        return (
          <ListTag
            key={i}
            className={cn(
              depth === 0 ? "space-y-4" : "mt-3 space-y-2.5 border-l border-line pl-4 text-[0.95em]",
            )}
          >
            {block.items.map((item, j) => (
              <li key={j} className={cn("relative", depth === 0 && "pl-5")}>
                {depth === 0 && (
                  <span aria-hidden className="absolute left-0 top-[0.8em] h-px w-2.5 bg-cyan/70" />
                )}
                <Blocks blocks={item} depth={depth + 1} headingLevel={headingLevel} />
              </li>
            ))}
          </ListTag>
        );
      }
    }
  });
}

/**
 * @param body - The release body, markdown.
 * @param headingLevel - The level for the body's own headings, so the page
 *   outline stays in order (the release's version is one level up).
 */
export function ReleaseNotes({
  body,
  headingLevel = 4,
  className,
}: {
  body: string;
  headingLevel?: 3 | 4 | 5;
  className?: string;
}) {
  const blocks = parseReleaseNotes(body);
  return (
    <div className={cn("max-w-3xl", className)}>
      <Blocks blocks={blocks} depth={0} leadFirst headingLevel={headingLevel} />
    </div>
  );
}

/**
 * A one-line idea of what a release is about: its intro paragraph, or if it
 * has none, the bold lead-in of its first bullet.
 */
export function releaseSummary(body: string): string {
  const blocks = parseReleaseNotes(body);
  const first = blocks[0];
  if (first?.type === "paragraph") return inlineText(first.children);
  const list = blocks.find((b): b is Extract<MdBlock, { type: "list" }> => b.type === "list");
  const firstItem = list?.items[0]?.[0];
  if (firstItem?.type === "paragraph") {
    const lead = firstItem.children[0];
    return lead?.type === "strong" ? inlineText(lead.children) : inlineText(firstItem.children);
  }
  return "";
}

/** How many top-level bullets sit under each heading, e.g. `[["Added", 3], ["Fixed", 2]]`. */
export function releaseCounts(body: string): [string, number][] {
  const counts: [string, number][] = [];
  let current: [string, number] | null = null;
  for (const block of parseReleaseNotes(body)) {
    if (block.type === "heading") {
      current = [inlineText(block.children).trim(), 0];
      counts.push(current);
    } else if (block.type === "list" && current) {
      current[1] += block.items.length;
    }
  }
  return counts.filter(([, n]) => n > 0);
}

/** The colour class for a section label, shared with the summary chips. */
export function sectionTone(label: string): string {
  return SECTION_TONE[label.trim().toLowerCase()] ?? "text-subtle";
}
