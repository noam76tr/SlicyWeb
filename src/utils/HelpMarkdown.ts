/**
 * SlicyWeb
 * Help Markdown
 *
 * Reads the help files of SlicyWeb (public/help/<language>/manual.md and
 * release-notes.md; Phase 16, subject 5, lot 157, ADR-046; decision 165
 * of Noam, Q6 A): a small part of Markdown, written by the project only.
 *
 * Accepted (DATA_SCHEMA.md, Help File):
 * - "# Title": the title of the file (the first one only);
 * - "## Title {#id}": a section, shown alone, with its line in the table
 *   of contents; without {#id}, the id is "section-<n>";
 * - "### Title": a heading inside a section;
 * - paragraphs (lines that follow each other, joined by a space);
 * - lists: "- " or "* " (bullets), "1. " (numbers); a line indented by
 *   two spaces or more continues the item;
 * - inline: **bold**, and [text](#id), a link to a section.
 *
 * Nothing else: no HTML (a tag stays text, shown as typed), no image, no
 * table, no link to another address ([text](https://...) gives the text
 * alone). The result is plain data: the window draws it with React, which
 * never reads text as HTML (SECURITY_SPEC.md, Help Menu).
 *
 * No business logic. No rendering logic.
 *
 * Based on:
 * - DATA_SCHEMA.md (Help File)
 * - GUI_SPEC.md (Help Menu)
 */

/** A piece of a line */
export type HelpInline =
  | { type: "text"; text: string }
  | { type: "bold"; text: string }
  | { type: "link"; text: string; section: string };

/** A block of a section */
export type HelpBlock =
  | { type: "heading"; content: HelpInline[] }
  | { type: "paragraph"; content: HelpInline[] }
  | { type: "list"; ordered: boolean; items: HelpInline[][] };

export interface HelpSection {
  id: string;
  title: string;
  blocks: HelpBlock[];
}

export interface HelpDocument {
  title: string;
  sections: HelpSection[];
}

const SECTION_ID = /\s*\{#([A-Za-z0-9._-]+)\}\s*$/;

const BULLET = /^[-*]\s+(.*)$/;

const NUMBER = /^\d+\.\s+(.*)$/;

/** Bold or link, the first one of the text */
const INLINE = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

/** Pieces of a line: text, **bold** and [text](#id) */
export function parseInline(text: string): HelpInline[] {
  const parts: HelpInline[] = [];
  let last = 0;

  const push = (part: HelpInline): void => {
    const previous = parts[parts.length - 1];

    // Text after text is one piece
    if (part.type === "text" && previous?.type === "text") {
      previous.text += part.text;
    } else if (part.text !== "") {
      parts.push(part);
    }
  };

  for (const match of text.matchAll(INLINE)) {
    push({ type: "text", text: text.slice(last, match.index) });

    if (match[1] !== undefined) {
      push({ type: "bold", text: match[1] });
    } else if (match[3].startsWith("#") && match[3].length > 1) {
      push({ type: "link", text: match[2], section: match[3].slice(1) });
    } else {
      // Another address: the text alone, never a link
      push({ type: "text", text: match[2] });
    }

    last = match.index + match[0].length;
  }

  push({ type: "text", text: text.slice(last) });

  return parts;
}

/** The help file read into a title and its sections */
export function parseHelpMarkdown(source: string): HelpDocument {
  const document: HelpDocument = { title: "", sections: [] };
  let section: HelpSection | null = null;
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const blocks = (): HelpBlock[] => {
    if (!section) {
      // Text before the first section: a section without title
      section = { id: "section-0", title: "", blocks: [] };
      document.sections.push(section);
    }

    return section.blocks;
  };

  const flush = (): void => {
    if (paragraph.length > 0) {
      blocks().push({
        type: "paragraph",
        content: parseInline(paragraph.join(" ")),
      });
      paragraph = [];
    }

    if (list) {
      blocks().push({
        type: "list",
        ordered: list.ordered,
        items: list.items.map((item) => parseInline(item)),
      });
      list = null;
    }
  };

  // No byte order mark, Windows or Unix line ends
  const lines = source.replace(/^\uFEFF/, "").split(/\r?\n/);

  for (const raw of lines) {
    const line = raw.trim();

    if (line === "") {
      flush();
      continue;
    }

    if (raw.startsWith("## ")) {
      flush();
      const idMatch = SECTION_ID.exec(line);
      const title = line.slice(3).replace(SECTION_ID, "").trim();

      section = {
        id: idMatch?.[1] ?? `section-${document.sections.length + 1}`,
        title,
        blocks: [],
      };
      document.sections.push(section);
      continue;
    }

    if (raw.startsWith("# ")) {
      flush();

      if (document.title === "") {
        document.title = line.slice(2).trim();
      } else {
        blocks().push({
          type: "heading",
          content: parseInline(line.slice(2).trim()),
        });
      }
      continue;
    }

    if (raw.startsWith("### ")) {
      flush();
      blocks().push({
        type: "heading",
        content: parseInline(line.slice(4).trim()),
      });
      continue;
    }

    const bullet = BULLET.exec(line);
    const number = bullet ? null : NUMBER.exec(line);

    if ((bullet || number) && !/^\s{2,}/.test(raw)) {
      const ordered = number !== null;

      if (paragraph.length > 0 || (list && list.ordered !== ordered)) {
        flush();
      }

      list ??= { ordered, items: [] };
      list.items.push(((bullet ?? number) as RegExpExecArray)[1]);
      continue;
    }

    if (list && /^\s{2,}/.test(raw)) {
      // Continues the last item
      list.items[list.items.length - 1] += ` ${line}`;
      continue;
    }

    if (list) {
      flush();
    }

    paragraph.push(line);
  }

  flush();

  return document;
}
