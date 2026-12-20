/**
 * SlicyWeb
 * Zod Configuration Of The Window
 *
 * Imported first by the window (src/gui/main.tsx) and by the site of the
 * online version (src/web/main.ts), before any schema checks data
 * (lot 171 v2): Zod 4 tries new Function("") once, to compile its object
 * schemas; the Content Security Policy of the page refuses it (no
 * 'unsafe-eval') and the browser reports a blocked eval() in the console,
 * even though Zod catches it. jitless: the schemas are checked without
 * generated code, with the same results; nothing is tried.
 *
 * The main process of Electron has no such policy and keeps the default.
 *
 * Based on:
 * - SECURITY_SPEC.md (Renderer Content Security Policy)
 * - TECH_STACK.md (Zod)
 */

import { z } from "zod";

z.config({ jitless: true });
