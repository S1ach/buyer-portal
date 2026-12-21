import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { summarize } from "../src/entities/order.ts";
import order from "../src/order.json" with { type: "json" };
test("nine offers, one pending", () =>
  assert.deepEqual(summarize(order.items), {
    matched: 9,
    total: 13178600,
    pending: 1,
  }));
test("pending has no price", () =>
  assert.deepEqual(summarize([order.items[9]]), {
    matched: 0,
    total: 0,
    pending: 1,
  }));
test("invalid sum", () =>
  assert.throws(() => summarize([{ ...order.items[0], quantity: 2 }])));
test("invoice", () =>
  assert.equal(
    readFileSync("public" + order.invoice.url)
      .subarray(0, 5)
      .toString(),
    "%PDF-",
  ));
