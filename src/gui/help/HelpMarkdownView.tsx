/**
 * SlicyWeb
 * Help Markdown View
 *
 * Draws a section of a help file read by HelpMarkdown (lot 157, decision
 * 165 Q6 A): headings, paragraphs, lists, bold, and links to another
 * section (onLink). Only React elements: no text is read as HTML
 * (SECURITY_SPEC.md, Help Menu). A bold text is isolated (bdi): a key
 * such as "Ctrl+," stays in its order in a Hebrew sentence.
 *
 * No business logic.
 *
 * Based on:
 * - GUI_SPEC.md (Help Menu)
 */

import type { HelpBlock, HelpInline } from "../../utils/HelpMarkdown";

function Inline({
  parts,
  onLink,
}: {
  parts: HelpInline[];
  onLink: (section: string) => void;
}): JSX.Element {
  return (
    <>
      {parts.map((part, index) =>
        part.type === "bold" ? (
          <strong key={index} className="font-semibold text-foreground">
            <bdi>{part.text}</bdi>
          </strong>
        ) : part.type === "link" ? (
          <button
            key={index}
            type="button"
            data-help-link={part.section}
            onClick={() => onLink(part.section)}
            className="text-primary underline underline-offset-2 hover:no-underline"
          >
            {part.text}
          </button>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </>
  );
}

export default function HelpMarkdownView({
  blocks,
  onLink,
}: {
  blocks: HelpBlock[];
  onLink: (section: string) => void;
}): JSX.Element {
  return (
    <div className="space-y-2 leading-relaxed">
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          return (
            <h4 key={index} className="pt-2 font-medium text-foreground">
              <Inline parts={block.content} onLink={onLink} />
            </h4>
          );
        }

        if (block.type === "paragraph") {
          return (
            <p key={index}>
              <Inline parts={block.content} onLink={onLink} />
            </p>
          );
        }

        const List = block.ordered ? "ol" : "ul";

        return (
          <List
            key={index}
            className={`space-y-1 ps-5 ${block.ordered ? "list-decimal" : "list-disc"}`}
          >
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>
                <Inline parts={item} onLink={onLink} />
              </li>
            ))}
          </List>
        );
      })}
    </div>
  );
}
