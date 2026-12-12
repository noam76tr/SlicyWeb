/**
 * SlicyWeb
 * Help Markdown Tests
 *
 * The small part of Markdown of the help files (lot 157, decision 165 of
 * Noam, Q6 A): title, sections with their id, headings, paragraphs,
 * lists, bold, links to a section; no HTML, no link to another address.
 *
 * Based on:
 * - DATA_SCHEMA.md (Help File)
 * - SECURITY_SPEC.md (Help Menu)
 * - TEST_PLAN.md
 */

import { describe, expect, it } from "vitest";

import {
  parseHelpMarkdown,
  parseInline,
} from "../../../src/utils/HelpMarkdown";

describe("Help Markdown", () => {
  it("reads the title, the sections and their ids", () => {
    const document = parseHelpMarkdown(
      "﻿# Manual\r\n\r\n## Install {#install}\r\nText.\r\n\r\n## Second\r\n\r\nMore.\r\n",
    );

    expect(document.title).toBe("Manual");
    expect(
      document.sections.map((section) => [section.id, section.title]),
    ).toEqual([
      ["install", "Install"],
      ["section-2", "Second"],
    ]);
    expect(document.sections[0].blocks).toEqual([
      { type: "paragraph", content: [{ type: "text", text: "Text." }] },
    ]);
  });

  it("joins the lines of a paragraph, reads headings and lists", () => {
    const [section] = parseHelpMarkdown(
      [
        "## A {#a}",
        "first line",
        "second line",
        "",
        "### Heading",
        "- one",
        "  continued",
        "* two",
        "1. first",
        "2. second",
        "after",
      ].join("\n"),
    ).sections;

    expect(section.blocks).toEqual([
      {
        type: "paragraph",
        content: [{ type: "text", text: "first line second line" }],
      },
      { type: "heading", content: [{ type: "text", text: "Heading" }] },
      {
        type: "list",
        ordered: false,
        items: [
          [{ type: "text", text: "one continued" }],
          [{ type: "text", text: "two" }],
        ],
      },
      {
        type: "list",
        ordered: true,
        items: [
          [{ type: "text", text: "first" }],
          [{ type: "text", text: "second" }],
        ],
      },
      { type: "paragraph", content: [{ type: "text", text: "after" }] },
    ]);
  });

  it("reads bold and links to a section", () => {
    expect(parseInline("Press **F1** or see [the export](#export).")).toEqual([
      { type: "text", text: "Press " },
      { type: "bold", text: "F1" },
      { type: "text", text: " or see " },
      { type: "link", text: "the export", section: "export" },
      { type: "text", text: "." },
    ]);
  });

  it("keeps HTML as text and never links to another address", () => {
    expect(
      parseInline(
        '<img src=x onerror="alert(1)"> [site](https://example.com) [x](javascript:alert(1))',
      ),
    ).toEqual([
      {
        type: "text",
        text: '<img src=x onerror="alert(1)"> site x)',
      },
    ]);
  });
});
