/**
 * A small markdown parser for Apex AIO release notes.
 *
 * The notes on `Lilybankai/apex-aio-releases` are written from the app's
 * CHANGELOG and only ever use a narrow slice of markdown: an intro paragraph,
 * `### Added` / `### Changed` / `### Fixed` headings, `-` bullets with a
 * **bold** lead-in, bullets nested two spaces deep, soft-wrapped lines,
 * *italic*, `code` and the odd [link](https://…). This parses exactly that into
 * a plain tree; `components/aio/changelog/ReleaseNotes.tsx` turns the tree into
 * React elements, so nothing in a release body ever reaches the page as HTML.
 * Raw HTML in a body is shown as text, and HTML comments (the app's
 * `<!-- internal -->` marker) are dropped.
 *
 * Deliberately dependency-free and pure, so it runs (and is tested) in plain
 * Node as well as in Next.js.
 *
 * @packageDocumentation
 */

export type MdInline =
  | { type: "text"; value: string }
  | { type: "strong"; children: MdInline[] }
  | { type: "em"; children: MdInline[] }
  | { type: "code"; value: string }
  | { type: "link"; href: string; children: MdInline[] };

export type MdBlock =
  | { type: "heading"; level: number; children: MdInline[] }
  | { type: "paragraph"; children: MdInline[] }
  | { type: "list"; ordered: boolean; items: MdBlock[][] };

const HEADING = /^ {0,3}(#{1,6})[ \t]+(.*?)(?:[ \t]+#+)?[ \t]*$/;
const LIST_ITEM = /^( *)([-*+]|\d{1,9}[.)])( {1,4}|$)(.*)$/;
const HR = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;

/** Leading spaces, with a tab counted as four. */
function indentOf(line: string): number {
  let n = 0;
  for (const ch of line) {
    if (ch === " ") n += 1;
    else if (ch === "\t") n += 4;
    else break;
  }
  return n;
}

/** Remove up to `n` columns of leading whitespace. */
function dedent(line: string, n: number): string {
  let i = 0;
  let cols = 0;
  while (i < line.length && cols < n) {
    if (line[i] === " ") cols += 1;
    else if (line[i] === "\t") cols += 4;
    else break;
    i += 1;
  }
  return line.slice(i);
}

const isBlank = (line: string) => line.trim() === "";

type ListMarker = { indent: number; ordered: boolean; contentIndent: number; text: string };

function matchListItem(line: string): ListMarker | null {
  if (HR.test(line)) return null;
  const m = LIST_ITEM.exec(line);
  if (!m) return null;
  const indent = m[1].length;
  const ordered = /\d/.test(m[2]);
  // A marker followed by five or more spaces starts indented code in real
  // markdown; here it is simply one space and the rest belongs to the text.
  const gap = m[3].length === 0 ? 1 : m[3].length;
  return { indent, ordered, contentIndent: indent + m[2].length + gap, text: m[4] };
}

/** Drop HTML comments that sit on their own lines, including multi-line ones. */
function stripCommentLines(lines: string[]): string[] {
  const out: string[] = [];
  let inComment = false;
  for (const line of lines) {
    if (inComment) {
      if (line.includes("-->")) {
        inComment = false;
        const rest = line.slice(line.indexOf("-->") + 3);
        if (!isBlank(rest)) out.push(rest);
      }
      continue;
    }
    const trimmed = line.trim();
    if (trimmed.startsWith("<!--")) {
      const end = trimmed.indexOf("-->", 4);
      if (end === -1) {
        inComment = true;
        continue;
      }
      const rest = trimmed.slice(end + 3);
      if (isBlank(rest)) continue;
    }
    out.push(line);
  }
  return out;
}

function parseLines(lines: string[]): MdBlock[] {
  const blocks: MdBlock[] = [];
  let paragraph: string[] = [];

  const flush = () => {
    if (paragraph.length > 0) {
      blocks.push({ type: "paragraph", children: parseInline(paragraph.join(" ")) });
      paragraph = [];
    }
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    if (isBlank(line)) {
      flush();
      i += 1;
      continue;
    }

    const heading = HEADING.exec(line);
    if (heading) {
      flush();
      blocks.push({ type: "heading", level: heading[1].length, children: parseInline(heading[2]) });
      i += 1;
      continue;
    }

    if (HR.test(line)) {
      flush();
      i += 1;
      continue;
    }

    const marker = matchListItem(line);
    if (marker && marker.indent <= 3) {
      flush();
      const { list, next } = parseList(lines, i, marker);
      blocks.push(list);
      i = next;
      continue;
    }

    paragraph.push(line.trim());
    i += 1;
  }
  flush();
  return blocks;
}

/**
 * Read one list starting at `start`. Each item's lines are collected with the
 * item's own indent removed and parsed again, which is what makes nesting work.
 */
function parseList(
  lines: string[],
  start: number,
  first: ListMarker,
): { list: MdBlock; next: number } {
  const items: MdBlock[][] = [];
  let i = start;
  let marker: ListMarker | null = first;

  while (marker) {
    const itemLines = [marker.text];
    const { contentIndent } = marker;
    i += 1;

    while (i < lines.length) {
      const line = lines[i];
      if (isBlank(line)) {
        // A blank line stays inside the item only if the item carries on after it.
        let j = i + 1;
        while (j < lines.length && isBlank(lines[j])) j += 1;
        if (j < lines.length && indentOf(lines[j]) >= contentIndent) {
          for (let k = i; k < j; k += 1) itemLines.push("");
          i = j;
          continue;
        }
        break;
      }
      if (indentOf(line) >= contentIndent) {
        itemLines.push(dedent(line, contentIndent));
        i += 1;
        continue;
      }
      // Under-indented text right after text is a lazy continuation of the
      // item's paragraph, unless it starts something of its own.
      const previous = itemLines[itemLines.length - 1];
      if (
        !isBlank(previous ?? "") &&
        !matchListItem(line) &&
        !HEADING.test(line) &&
        !HR.test(line)
      ) {
        itemLines.push(line.trim());
        i += 1;
        continue;
      }
      break;
    }

    items.push(parseLines(itemLines));

    // The list goes on if the next non-blank line is a sibling marker.
    let j = i;
    while (j < lines.length && isBlank(lines[j])) j += 1;
    const sibling = j < lines.length ? matchListItem(lines[j]) : null;
    if (sibling && sibling.ordered === first.ordered && sibling.indent < contentIndent && sibling.indent <= 3) {
      marker = sibling;
      i = j;
    } else {
      marker = null;
    }
  }

  return { list: { type: "list", ordered: first.ordered, items }, next: i };
}

/** Only web and mail links survive; anything else (`javascript:` and co.) becomes text. */
export function safeHref(raw: string): string | null {
  const href = raw.trim();
  if (/^https?:\/\/[^\s]+$/i.test(href) || /^mailto:[^\s]+$/i.test(href)) return href;
  return null;
}

const PUNCTUATION = /[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/;
const isSpace = (ch: string | undefined) => ch === undefined || /\s/.test(ch);
const isWordChar = (ch: string | undefined) => ch !== undefined && /[\p{L}\p{N}]/u.test(ch);

/** Index of the closing `**`, or -1. The closer must follow a non-space. */
function findStrongClose(src: string, from: number): number {
  let i = from;
  while (i < src.length) {
    if (src[i] === "\\") {
      i += 2;
      continue;
    }
    if (src[i] === "`") {
      const close = findCodeClose(src, i);
      if (close) {
        i = close.end;
        continue;
      }
    }
    if (src.startsWith("**", i) && !isSpace(src[i - 1]) && i > from) return i;
    i += 1;
  }
  return -1;
}

/** Index of a closing single `*` or `_` delimiter, or -1. */
function findEmClose(src: string, from: number, delim: "*" | "_"): number {
  let i = from;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "\\") {
      i += 2;
      continue;
    }
    if (ch === "`") {
      const close = findCodeClose(src, i);
      if (close) {
        i = close.end;
        continue;
      }
    }
    if (ch === delim) {
      if (delim === "*" && src[i + 1] === "*") {
        // Skip a whole `**…**` inside the emphasis.
        const strongEnd = findStrongClose(src, i + 2);
        if (strongEnd !== -1) {
          i = strongEnd + 2;
          continue;
        }
        i += 2;
        continue;
      }
      const leftOk = !isSpace(src[i - 1]) && i > from;
      const rightOk = delim === "*" || !isWordChar(src[i + 1]);
      if (leftOk && rightOk) return i;
    }
    i += 1;
  }
  return -1;
}

function findCodeClose(src: string, start: number): { content: string; end: number } | null {
  let run = 0;
  while (src[start + run] === "`") run += 1;
  let i = start + run;
  while (i < src.length) {
    if (src[i] === "`") {
      let closeRun = 0;
      while (src[i + closeRun] === "`") closeRun += 1;
      if (closeRun === run) {
        let content = src.slice(start + run, i);
        if (content.length > 1 && content.startsWith(" ") && content.endsWith(" ") && content.trim() !== "") {
          content = content.slice(1, -1);
        }
        return { content, end: i + closeRun };
      }
      i += closeRun;
      continue;
    }
    i += 1;
  }
  return null;
}

/** Parse one paragraph's (or heading's) inline markdown. */
export function parseInline(src: string): MdInline[] {
  const out: MdInline[] = [];
  let text = "";

  const pushText = (value: string) => {
    text += value;
  };
  const flushText = () => {
    if (text) out.push({ type: "text", value: text });
    text = "";
  };
  const push = (node: MdInline) => {
    flushText();
    out.push(node);
  };

  let i = 0;
  while (i < src.length) {
    const ch = src[i];

    // Backslash escape.
    if (ch === "\\" && i + 1 < src.length && PUNCTUATION.test(src[i + 1])) {
      pushText(src[i + 1]);
      i += 2;
      continue;
    }

    // An HTML comment mid-line: dropped, never shown.
    if (src.startsWith("<!--", i)) {
      const end = src.indexOf("-->", i + 4);
      if (end !== -1) {
        i = end + 3;
        continue;
      }
    }

    if (ch === "`") {
      const close = findCodeClose(src, i);
      if (close) {
        push({ type: "code", value: close.content });
        i = close.end;
        continue;
      }
      let run = 0;
      while (src[i + run] === "`") run += 1;
      pushText(src.slice(i, i + run));
      i += run;
      continue;
    }

    if (src.startsWith("**", i) && !isSpace(src[i + 2])) {
      const close = findStrongClose(src, i + 2);
      if (close !== -1) {
        push({ type: "strong", children: parseInline(src.slice(i + 2, close)) });
        i = close + 2;
        continue;
      }
      pushText("**");
      i += 2;
      continue;
    }

    if ((ch === "*" || ch === "_") && !isSpace(src[i + 1]) && src[i + 1] !== ch) {
      const opensOk = ch === "*" || !isWordChar(src[i - 1]);
      if (opensOk) {
        const close = findEmClose(src, i + 1, ch);
        if (close !== -1) {
          push({ type: "em", children: parseInline(src.slice(i + 1, close)) });
          i = close + 1;
          continue;
        }
      }
    }

    if (ch === "[") {
      const link = /^\[([^\]\n]+)\]\(\s*<?([^\s)>]+)>?(?:\s+"[^"]*")?\s*\)/.exec(src.slice(i));
      if (link) {
        const href = safeHref(link[2]);
        const children = parseInline(link[1]);
        if (href) push({ type: "link", href, children });
        else {
          flushText();
          out.push(...children);
        }
        i += link[0].length;
        continue;
      }
    }

    if (ch === "<") {
      const auto = /^<(https?:\/\/[^\s<>]+)>/i.exec(src.slice(i));
      if (auto) {
        push({ type: "link", href: auto[1], children: [{ type: "text", value: auto[1] }] });
        i += auto[0].length;
        continue;
      }
    }

    // A bare web address, as GitHub links them.
    if ((ch === "h" || ch === "H") && !isWordChar(src[i - 1])) {
      const bare = /^https?:\/\/[^\s<>()]+/i.exec(src.slice(i));
      if (bare) {
        const url = bare[0].replace(/[.,;:!?'"]+$/, "");
        push({ type: "link", href: url, children: [{ type: "text", value: url }] });
        i += url.length;
        continue;
      }
    }

    pushText(ch);
    i += 1;
  }
  flushText();
  return out;
}

/** Parse a whole release body. CRLF-safe; HTML comments are removed. */
export function parseReleaseNotes(markdown: string): MdBlock[] {
  const lines = stripCommentLines(markdown.replace(/\r\n?/g, "\n").split("\n"));
  return parseLines(lines);
}

/** The words of an inline run, markup removed. */
export function inlineText(nodes: MdInline[]): string {
  return nodes
    .map((node) => (node.type === "text" || node.type === "code" ? node.value : inlineText(node.children)))
    .join("");
}
