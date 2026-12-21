import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  DEFAULT_STAGE_ID,
  buildOrderSnapshot,
  filterOrderItems,
  formatEta,
  formatMoney,
  getShippingSummary,
  parseStageFromSearch,
  splitEta,
  stages,
  summarize,
  validateOrder,
} from "../src/entities/order.ts";
import order from "../src/order.json" with { type: "json" };

test("default order has nine matched offers and one pending item", () => {
  const summary = validateOrder(order);
  assert.deepEqual(summary, {
    matched: 9,
    total: 13178600,
    pending: 1,
  });
});

test("tenth pending item has no price and is excluded from total", () => {
  const pendingItem = order.items[9];
  assert.equal(pendingItem.status, "pending");
  assert.equal(pendingItem.unitPriceKopecks, null);
  assert.equal(pendingItem.lineTotalKopecks, null);
  assert.deepEqual(summarize([pendingItem]), {
    matched: 0,
    total: 0,
    pending: 1,
  });
});

test("pending item with non-null price is rejected", () => {
  assert.throws(() =>
    summarize([{ ...order.items[9], unitPriceKopecks: 10000 }]),
  );
});

test("invalid line sum throws validation error", () => {
  assert.throws(() => summarize([{ ...order.items[0], quantity: 2 }]));
});

test("URL stage parser defaults to matching and resolves all four stages", () => {
  assert.equal(parseStageFromSearch(""), "matching");
  assert.equal(parseStageFromSearch("?stage=received"), "received");
  assert.equal(parseStageFromSearch("?stage=matching"), "matching");
  assert.equal(parseStageFromSearch("?stage=approval"), "approval");
  assert.equal(parseStageFromSearch("?stage=ready"), "ready");
  assert.equal(parseStageFromSearch("?stage=APPROVAL"), "approval");
  assert.equal(parseStageFromSearch("?stage=unknown"), "matching");
});

test("all four stages are consistent, separate payment, and contain no demo chrome copy", () => {
  assert.equal(DEFAULT_STAGE_ID, "matching");
  assert.equal(stages.length, 4);

  for (const stage of stages) {
    const combined = [
      stage.label,
      stage.title,
      stage.description,
      stage.nextStep,
      stage.actionBadge,
      stage.ownerLabel,
      stage.paymentHint,
      stage.totalChangeNote,
    ].join(" ");
    assert.doesNotMatch(combined, /демо/i);
  }

  const received = buildOrderSnapshot(order, "received");
  assert.deepEqual(received.summary, { matched: 0, total: 0, pending: 10 });
  assert.equal(received.stage.invoiceAvailable, false);
  assert.equal(received.stage.paymentStatus, "not_issued");
  assert.equal(received.stage.actionRequired, false);
  assert.equal(received.shippingSummary, null);

  const matching = buildOrderSnapshot(order, "matching");
  assert.deepEqual(matching.summary, {
    matched: 9,
    total: 13178600,
    pending: 1,
  });
  assert.equal(matching.stage.invoiceAvailable, true);
  assert.equal(matching.stage.paymentStatus, "unpaid");
  assert.equal(matching.stage.actionRequired, false);
  assert.equal(
    matching.shippingSummary,
    "2\u2060–\u20603 и 5\u2060–\u20607 раб.\u00A0дн. после оплаты",
  );

  const approval = buildOrderSnapshot(order, "approval");
  assert.deepEqual(approval.summary, matching.summary);
  assert.equal(approval.stage.paymentStatus, "unpaid");
  assert.equal(approval.stage.actionRequired, true);

  const ready = buildOrderSnapshot(order, "ready");
  assert.deepEqual(ready.summary, matching.summary);
  assert.equal(ready.stage.paymentStatus, "unpaid");
  assert.equal(ready.stage.actionRequired, false);
});

test("filters narrow list by status, request, offer and SKU without mutating total", () => {
  const snapshot = buildOrderSnapshot(order, "matching");

  const pendingOnly = filterOrderItems(snapshot.items, {
    query: "",
    status: "pending",
  });
  assert.equal(pendingOnly.length, 1);
  assert.equal(pendingOnly[0].id, 10);

  const matchedOnly = filterOrderItems(snapshot.items, {
    query: "",
    status: "matched",
  });
  assert.equal(matchedOnly.length, 9);

  const bySku = filterOrderItems(snapshot.items, {
    query: "DEMO-008",
    status: "all",
  });
  assert.equal(bySku.length, 1);
  assert.equal(bySku[0].id, 8);

  const bySupplier = filterOrderItems(snapshot.items, {
    query: "sinikon",
    status: "all",
  });
  assert.equal(bySupplier.length, 1);
  assert.equal(bySupplier[0].id, 1);

  assert.equal(snapshot.summary.total, 13178600);
});

test("formatting helpers handle null values, ranges, and ETA split", () => {
  assert.equal(formatMoney(null), "—");
  assert.match(formatMoney(13178600), /131\s786\s₽/);
  assert.equal(formatEta(null), "Уточняется");
  assert.equal(
    formatEta("2-3 рабочих дня после оплаты"),
    "2–3 рабочих дня после оплаты",
  );
  assert.deepEqual(splitEta("2-3 рабочих дня после оплаты"), {
    window: "2–3 рабочих дня",
    condition: "после оплаты",
  });
  assert.equal(
    getShippingSummary(order.items),
    "2\u2060–\u20603 и 5\u2060–\u20607 раб.\u00A0дн. после оплаты",
  );
});

test("training invoice PDF exists and has valid PDF header", () => {
  assert.equal(
    readFileSync("public" + order.invoice.url)
      .subarray(0, 5)
      .toString(),
    "%PDF-",
  );
});
