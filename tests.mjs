import assert from "node:assert/strict";
import { price, clock, toSRT, toVTT, toTXT, overallScore } from "./src/lib.js";
import { simulate } from "./src/transcribe.js";
assert.equal(price(1, 10), 0.4);               // 10 min on Engine 1
assert.equal(price(3, 10), 0.2);
assert.equal(price(1, 10, true), 7.9);         // + human check
assert.equal(clock(65), "1:05");
const L = [{ start: 0, end: 4, text: "Hi", confidence: .9 }, { start: 4, end: 8, text: "Bye", confidence: .7 }];
assert.equal(toTXT(L), "Hi\nBye");
assert.match(toSRT(L), /1\n00:00:00,000 --> 00:00:04,000\nHi/);
assert.ok(toVTT(L).startsWith("WEBVTT"));
assert.ok(Math.abs(overallScore(L) - 0.8) < 1e-9);
assert.equal(simulate(12, .94).length, 4);
console.log("all tests passed");
