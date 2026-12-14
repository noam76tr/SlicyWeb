/**
 * SlicyWeb
 * Network Hook (end-to-end tests, lot 160)
 *
 * Loaded in the main process before SlicyWeb (electron -r), by
 * network.spec.ts only. Every connection that the main process opens
 * (fetch of Node.js, https, net) is written into the file
 * SLICYWEB_NET_LOG, then closed at once: nothing goes out to the
 * Internet. The connections of Playwright to the computer itself
 * (localhost, named pipes) are left alone.
 *
 * Based on:
 * - SECURITY_SPEC.md (Network Access, no data leaves the PC)
 * - TEST_PLAN.md (Network Tests, decision 167 Q4 A)
 */

/* global require, process */
/* eslint-disable @typescript-eslint/no-require-imports */

const fs = require("node:fs");
const net = require("node:net");

const log = process.env.SLICYWEB_NET_LOG;
const LOCAL = new Set(["localhost", "127.0.0.1", "::1"]);
const connect = net.Socket.prototype.connect;

/** Host of the arguments of socket.connect, or null for a named pipe */
function hostOf(args) {
  const first = Array.isArray(args[0]) ? args[0][0] : args[0];

  if (first && typeof first === "object") {
    return first.path ? null : String(first.host || "localhost");
  }

  if (typeof first === "string" && Number.isNaN(Number(first))) {
    return null;
  }

  return typeof args[1] === "string" ? args[1] : "localhost";
}

net.Socket.prototype.connect = function (...args) {
  const host = hostOf(args);

  if (host === null || LOCAL.has(host)) {
    return connect.apply(this, args);
  }

  if (log) {
    fs.appendFileSync(log, `${host}\n`);
  }

  process.nextTick(() =>
    this.destroy(new Error(`Connection to ${host} closed by the test.`)),
  );

  return this;
};
