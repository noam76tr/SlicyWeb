/**
 * SlicyWeb
 * Network End-To-End Test
 *
 * Phase 16, subject 6 (lot 160, ADR-046; decision 167 of Noam, Q4 A): no
 * data leaves the PC; SlicyWeb contacts only GitHub, for the profiles and
 * the updates (raw.githubusercontent.com). During a start, Printer >
 * Refresh Profiles and Help > Check For Updates, every request is noted:
 * - the main process (fetch of Node.js): support/network-hook.cjs, loaded
 *   before SlicyWeb, notes each connection and closes it at once;
 * - Chromium (the window, and the browser process: dictionaries of the
 *   spell checker, for example): a proxy on the computer itself notes
 *   each request and refuses it.
 * Nothing goes out to the Internet.
 *
 * Based on:
 * - SECURITY_SPEC.md (Network Access)
 * - TEST_PLAN.md (Network Tests)
 */

import fs from "node:fs";
import http from "node:http";
import path from "node:path";

import { _electron as electron, type Page } from "@playwright/test";

import en from "../../public/locales/en.json";

import { closeApp, expect, LINUX_ARGS, MAIN, test } from "./fixtures";

const HOOK = path.resolve(__dirname, "support/network-hook.cjs");

/** The only host that SlicyWeb may contact (profiles, latest.json) */
const ALLOWED = "raw.githubusercontent.com";

/** A proxy that notes each request of Chromium and refuses it */
async function startProxy(requests: string[]): Promise<http.Server> {
  const server = http.createServer((request, response) => {
    requests.push(String(request.url));
    response.writeHead(403);
    response.end();
  });

  server.on("connect", (request, socket) => {
    requests.push(String(request.url));
    socket.end("HTTP/1.1 403 Forbidden\r\n\r\n");
  });

  await new Promise<void>((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve()),
  );

  return server;
}

async function menu(window: Page, title: string, item: string) {
  await window
    .getByRole("menubar")
    .getByRole("menuitem", { name: title })
    .click();
  await window.getByRole("menuitem", { name: item }).click();
  await expect(window.getByRole("menu")).toHaveCount(0);
}

test("contacts only raw.githubusercontent.com: start, profiles, updates", async ({
  userDataDir,
}, testInfo) => {
  const logFile = testInfo.outputPath("network.log");
  const chromium: string[] = [];
  const proxy = await startProxy(chromium);
  const address = proxy.address();
  const port = typeof address === "object" && address ? address.port : 0;

  fs.mkdirSync(path.dirname(logFile), { recursive: true });
  fs.writeFileSync(logFile, "");
  // The e2e start without the search at start (decision 172): this test
  // turns it on again, the hook and the proxy keep it off the real GitHub
  fs.writeFileSync(
    path.join(userDataDir, "settings.json"),
    JSON.stringify({ preferences: { updates: { autoCheck: true } } }),
  );

  const app = await electron.launch({
    args: [
      "-r",
      HOOK,
      MAIN,
      `--user-data-dir=${userDataDir}`,
      ...LINUX_ARGS,
      `--proxy-server=127.0.0.1:${port}`,
    ],
    env: { ...process.env, SLICYWEB_NET_LOG: logFile },
  });

  try {
    const window = await app.firstWindow();
    await window.getByRole("menubar").waitFor();

    // Profiles: the check ends with a message (no answer: unreachable)
    await menu(window, en["menu.printer"], en["printer.refreshProfiles"]);
    await expect(window.getByRole("status")).not.toHaveText(
      en["printer.profiles.checking"],
      { timeout: 40_000 },
    );

    // Updates: no answer
    await menu(window, en["menu.help"], en["help.checkUpdates"]);
    await expect(window.locator("[data-update-bar]")).toHaveAttribute(
      "data-update-bar",
      "unreachable",
      { timeout: 40_000 },
    );
  } finally {
    await closeApp(app);
    proxy.close();
  }

  const main = fs
    .readFileSync(logFile, "utf8")
    .split("\n")
    .filter((line) => line !== "");

  // The main process asked GitHub (the hook works), and only GitHub
  expect(main).toContain(ALLOWED);
  expect([...new Set(main)]).toEqual([ALLOWED]);
  // Chromium asked nothing outside the computer
  expect(chromium).toEqual([]);
});
