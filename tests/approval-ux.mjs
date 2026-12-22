import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  APPROVAL_OPTIONS,
  buildOrderSnapshot,
  stages,
} from "../src/entities/order.ts";
import order from "../src/order.json" with { type: "json" };

test("approval stage exposes both local options with consequences and starting 9/10, 131 786 RUB", () => {
  const snapshot = buildOrderSnapshot(order, "approval");

  assert.deepEqual(snapshot.summary, {
    matched: 9,
    total: 13178600,
    pending: 1,
  });
  assert.equal(snapshot.stage.actionRequired, true);
  assert.equal(snapshot.stage.amountStatus, "preliminary");
  assert.equal(snapshot.stage.paymentStatus, "unpaid");
  assert.equal(snapshot.stage.paymentLabel, "Не оплачен");

  assert.ok(snapshot.approval);
  assert.equal(snapshot.approval.decision, null);
  assert.equal(snapshot.approval.selectedOption, null);
  assert.deepEqual(
    snapshot.approval.options.map((option) => option.label),
    ["Согласовать 9 позиций", "Дождаться 10-й"],
  );
  for (const option of APPROVAL_OPTIONS) {
    assert.ok(option.summary.length > 10);
    assert.ok(option.consequences.length >= 2);
  }
  assert.match(snapshot.approval.localNote, /локально/i);
  assert.match(snapshot.approval.localNote, /не отправляется/i);
  assert.match(snapshot.approval.localNote, /не запускает оплату/i);
});

test("approval choice can select 9 items, switch to waiting for 10th, and reset cleanly", () => {
  const approved = buildOrderSnapshot(order, "approval", "approve_partial");
  assert.deepEqual(approved.summary, {
    matched: 9,
    total: 13178600,
    pending: 1,
  });
  assert.equal(approved.stage.actionRequired, false);
  assert.equal(approved.stage.amountStatus, "fixed");
  assert.equal(approved.stage.paymentStatus, "unpaid");
  assert.equal(approved.stage.paymentLabel, "Не оплачен");
  assert.equal(approved.approval?.decision, "approve_partial");
  assert.equal(approved.approval?.selectedOption?.id, "approve_partial");
  assert.match(approved.stage.amountCaption ?? "", /Зафиксировано/i);
  assert.doesNotMatch(approved.stage.amountCaption ?? "", /Предварительно/i);
  assert.match(approved.stage.itemsTotalLabel, /Зафиксированный итог/i);
  assert.match(approved.stage.nextStep, /локально/i);
  assert.match(approved.stage.nextStep, /Не оплачен/i);

  const waiting = buildOrderSnapshot(order, "approval", "wait_all");
  assert.deepEqual(waiting.summary, {
    matched: 9,
    total: 13178600,
    pending: 1,
  });
  assert.equal(waiting.stage.actionRequired, false);
  assert.equal(waiting.stage.amountStatus, "preliminary");
  assert.equal(waiting.stage.paymentStatus, "unpaid");
  assert.equal(waiting.stage.paymentLabel, "Не оплачен");
  assert.equal(waiting.approval?.decision, "wait_all");
  assert.equal(waiting.approval?.selectedOption?.id, "wait_all");
  assert.match(waiting.stage.amountCaption ?? "", /Предварительно/i);
  assert.doesNotMatch(waiting.stage.amountCaption ?? "", /Зафиксировано/i);
  assert.match(waiting.stage.itemsTotalLabel, /Предварительный итог/i);
  assert.match(waiting.stage.nextStep, /локально/i);

  const reset = buildOrderSnapshot(order, "approval", null);
  assert.equal(reset.stage.actionRequired, true);
  assert.equal(reset.stage.amountStatus, "preliminary");
  assert.equal(reset.approval?.decision, null);
});

test("approval decisions do not leak into non-approval stages", () => {
  for (const stageId of ["received", "matching", "ready"]) {
    const snap = buildOrderSnapshot(order, stageId, "approve_partial");
    assert.equal(snap.approval, null);
  }
});

test("preliminary vs fixed amount and processing vs payment have no contradictions across all states", () => {
  const states = [
    buildOrderSnapshot(order, "received"),
    buildOrderSnapshot(order, "matching"),
    buildOrderSnapshot(order, "approval", null),
    buildOrderSnapshot(order, "approval", "approve_partial"),
    buildOrderSnapshot(order, "approval", "wait_all"),
    buildOrderSnapshot(order, "ready"),
  ];

  for (const snap of states) {
    const stageCopy = [
      snap.stage.title,
      snap.stage.description,
      snap.stage.nextStep,
      snap.stage.actionBadge,
      snap.stage.ownerLabel,
      snap.stage.invoiceEyebrow,
      snap.stage.amountCaption ?? "",
      snap.stage.paymentHint,
      snap.stage.totalChangeNote,
      snap.stage.itemsTotalLabel,
      snap.stage.itemsTotalNote,
    ].join(" ");

    assert.doesNotMatch(stageCopy, /демо/i);
    assert.doesNotMatch(stageCopy, /этап оплаты/i);
    assert.doesNotMatch(stageCopy, /отправлено менеджеру/i);
    assert.notEqual(snap.stage.paymentLabel, "Оплачен");

    if (snap.stage.amountStatus === "fixed") {
      assert.match(snap.stage.amountCaption ?? "", /Зафиксировано/i);
      assert.doesNotMatch(stageCopy, /Предварительн/i);
    }

    if (snap.stage.amountStatus === "preliminary") {
      assert.match(snap.stage.amountCaption ?? "", /Предварительно/i);
      assert.match(snap.stage.invoiceEyebrow, /Предварительный/i);
      assert.doesNotMatch(snap.stage.itemsTotalLabel, /Зафиксирован/i);
    }
  }

  assert.equal(stages.length, 4);
});

test("CSS gates motion animations behind prefers-reduced-motion: no-preference and keeps interactive targets accessible", () => {
  const css = readFileSync("src/styles.css", "utf8");

  assert.match(css, /@media\s*\(\s*prefers-reduced-motion:\s*no-preference\s*\)/);
  assert.doesNotMatch(css, /transition-duration:\s*0\.01ms\s*!important/);
  assert.match(css, /\.payer-disclosure::details-content/);
  assert.match(css, /\.copy-feedback/);
  assert.match(css, /\.approval-panel/);
  assert.match(css, /\.items-header__count--active/);
});
