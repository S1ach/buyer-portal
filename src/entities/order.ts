import type orderJson from "../order.json";

export type RawOrderData = typeof orderJson;
export type ItemStatus = "matched" | "pending";
export type PaymentStatus = "not_issued" | "unpaid";
export type StageId = "received" | "matching" | "approval" | "ready";
export type ItemFilterStatus = "all" | ItemStatus;

export interface Payer {
  readonly name: string;
  readonly inn: string;
  readonly kpp: string;
  readonly address: string;
  readonly email: string;
  readonly isFictional: boolean;
  readonly note: string;
}

export interface InvoiceInfo {
  readonly number: string;
  readonly filename: string;
  readonly url: string;
  readonly isTraining: boolean;
  readonly note: string;
}

export interface Item {
  readonly id: number;
  readonly clientName: string;
  readonly supplierName: string | null;
  readonly supplierSku: string | null;
  readonly quantity: number;
  readonly unit: string;
  readonly unitPriceKopecks: number | null;
  readonly lineTotalKopecks: number | null;
  readonly shippingEta: string | null;
  readonly status: string;
}

export interface OrderData {
  readonly number: string;
  readonly paymentStatus: string;
  readonly processedCount: number;
  readonly totalCount: number;
  readonly currency: string;
  readonly totalKopecks: number;
  readonly payer: Payer;
  readonly invoice: InvoiceInfo;
  readonly items: readonly Item[];
  readonly processingNote: string;
}

export interface OrderSummary {
  readonly matched: number;
  readonly total: number;
  readonly pending: number;
}

export interface StageDefinition {
  readonly id: StageId;
  readonly stepNumber: number;
  readonly label: string;
  readonly shortLabel: string;
  readonly title: string;
  readonly description: string;
  readonly nextStep: string;
  readonly actionRequired: boolean;
  readonly actionBadge: string;
  readonly ownerLabel: string;
  readonly invoiceAvailable: boolean;
  readonly paymentStatus: PaymentStatus;
  readonly paymentLabel: string;
  readonly paymentHint: string;
  readonly totalChangeNote: string;
}

export interface OrderSnapshot {
  readonly orderNumber: string;
  readonly stage: StageDefinition;
  readonly stageIndex: number;
  readonly items: readonly Item[];
  readonly summary: OrderSummary;
  readonly shippingSummary: string | null;
  readonly payer: Payer;
  readonly invoice: InvoiceInfo;
}

export interface ItemsFilter {
  readonly query: string;
  readonly status: ItemFilterStatus;
}

export interface FormattedEtaParts {
  readonly window: string;
  readonly condition: string | null;
}

export const DEFAULT_STAGE_ID: StageId = "matching";

export const stages: readonly StageDefinition[] = [
  {
    id: "received",
    stepNumber: 1,
    label: "Принята",
    shortLabel: "Принята",
    title: "Заявка принята в работу",
    description:
      "Список из 10 позиций получен. Менеджер проверяет номенклатуру и запрашивает цены у поставщиков.",
    nextStep:
      "Ожидайте подбора предложений. Когда поступят цены, здесь появятся расчёт и предварительный счёт.",
    actionRequired: false,
    actionBadge: "Действий не требуется",
    ownerLabel: "У менеджера",
    invoiceAvailable: false,
    paymentStatus: "not_issued",
    paymentLabel: "Счёт не выставлен",
    paymentHint:
      "Оплата отслеживается отдельно и станет доступна после формирования счёта.",
    totalChangeNote:
      "Предварительная сумма появится после получения цен от поставщиков.",
  },
  {
    id: "matching",
    stepNumber: 2,
    label: "Подбор позиций",
    shortLabel: "Подбор",
    title: "Подбираем 10-ю позицию",
    description:
      "По 9 позициям готовы цены и сроки отгрузки. Осталось подобрать «Тройник DN160/110 45°» (4 шт.).",
    nextStep:
      "Менеджер ищет поставщика на оставшуюся позицию и обновит расчёт, как только появится цена.",
    actionRequired: false,
    actionBadge: "Действий не требуется",
    ownerLabel: "У менеджера",
    invoiceAvailable: true,
    paymentStatus: "unpaid",
    paymentLabel: "Не оплачен",
    paymentHint:
      "Обработка заявки и оплата ведутся раздельно — скачивание PDF не означает оплату.",
    totalChangeNote:
      "10-я позиция без цены не включена в итог — после её подбора сумма может измениться.",
  },
  {
    id: "approval",
    stepNumber: 3,
    label: "Согласование",
    shortLabel: "Согласование",
    title: "Нужно решение по частичной отгрузке",
    description:
      "9 позиций готовы к заказу, а цена по «Тройнику DN160/110 45°» ещё уточняется.",
    nextStep:
      "Сообщите менеджеру: оформить отгрузку по 9 подобранным позициям сейчас или дождаться 10-й позиции.",
    actionRequired: true,
    actionBadge: "Нужно ваше решение",
    ownerLabel: "Ждём ваш ответ",
    invoiceAvailable: true,
    paymentStatus: "unpaid",
    paymentLabel: "Не оплачен",
    paymentHint:
      "Обработка заявки и оплата ведутся раздельно — счёт остаётся неоплаченным.",
    totalChangeNote:
      "10-я позиция без цены не входит в 131 786 ₽. Если решите ждать, итог изменится.",
  },
  {
    id: "ready",
    stepNumber: 4,
    label: "К оплате",
    shortLabel: "К оплате",
    title: "Состав из 9 позиций подтверждён",
    description:
      "В поставку вошли 9 подобранных позиций. «Тройник DN160/110 45°» без цены в этот счёт не включён.",
    nextStep:
      "Состав зафиксирован, счёт доступен для скачивания. Сроки отгрузки (2–3 и 5–7 раб. дн.) отсчитываются после зачисления оплаты.",
    actionRequired: false,
    actionBadge: "Счёт сформирован",
    ownerLabel: "Этап оплаты",
    invoiceAvailable: true,
    paymentStatus: "unpaid",
    paymentLabel: "Не оплачен",
    paymentHint:
      "Обработка завершена, но статус оплаты меняется отдельно после зачисления средств.",
    totalChangeNote:
      "Сумма 131 786 ₽ рассчитана только по 9 позициям; 10-я позиция без цены не включена.",
  },
];

const STAGE_IDS = new Set<string>(stages.map((stage) => stage.id));

export function parseStageFromSearch(search: string): StageId {
  const params = new URLSearchParams(search);
  const raw = params.get("stage")?.trim().toLowerCase();
  if (raw && STAGE_IDS.has(raw)) {
    return raw as StageId;
  }
  return DEFAULT_STAGE_ID;
}

const rubFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatMoney(kopecks: number | null): string {
  if (kopecks === null) {
    return "—";
  }
  return rubFormatter.format(kopecks / 100);
}

export function formatEta(eta: string | null): string {
  if (!eta) {
    return "Уточняется";
  }
  return eta.replaceAll("-", "–");
}

export function splitEta(eta: string | null): FormattedEtaParts {
  if (!eta) {
    return { window: "Уточняется", condition: null };
  }
  const formatted = formatEta(eta);
  const marker = " после оплаты";
  if (formatted.endsWith(marker)) {
    return {
      window: formatted.slice(0, -marker.length),
      condition: "после оплаты",
    };
  }
  return { window: formatted, condition: null };
}

export function summarize(items: readonly Item[]): OrderSummary {
  let matched = 0;
  let total = 0;
  let pending = 0;

  for (const item of items) {
    if (item.status === "pending") {
      if (item.unitPriceKopecks !== null || item.lineTotalKopecks !== null) {
        throw new Error(
          `Позиция ${item.id} в статусе pending не должна иметь цены`,
        );
      }
      pending++;
      continue;
    }

    const { unitPriceKopecks: price, lineTotalKopecks: sum, quantity } = item;
    if (
      item.status !== "matched" ||
      item.supplierName === null ||
      price === null ||
      sum === null ||
      !Number.isSafeInteger(quantity) ||
      quantity <= 0 ||
      !Number.isSafeInteger(price) ||
      price < 0 ||
      !Number.isSafeInteger(sum) ||
      price * quantity !== sum
    ) {
      throw new Error(`Проверьте позицию ${item.id}`);
    }

    total += sum;
    matched++;
  }

  return { matched, total, pending };
}

export function validateOrder(order: OrderData): OrderSummary {
  const summary = summarize(order.items);
  if (order.items.length !== order.totalCount) {
    throw new Error(
      `Ожидалось ${order.totalCount} позиций, получено ${order.items.length}`,
    );
  }
  if (summary.matched !== order.processedCount) {
    throw new Error(
      `Ожидалось ${order.processedCount} подобранных позиций, получено ${summary.matched}`,
    );
  }
  if (summary.total !== order.totalKopecks) {
    throw new Error(
      `Сумма заказа ${order.totalKopecks} не совпадает с суммой строк ${summary.total}`,
    );
  }
  return summary;
}

export function getStageById(stageId: StageId): {
  stage: StageDefinition;
  index: number;
} {
  const index = stages.findIndex((item) => item.id === stageId);
  if (index === -1) {
    throw new Error(`Неизвестный этап: ${stageId}`);
  }
  return { stage: stages[index], index };
}

export function getShippingSummary(items: readonly Item[]): string | null {
  const windows = new Set<string>();
  let allAfterPayment = true;

  for (const item of items) {
    if (item.status === "matched" && item.shippingEta) {
      const parts = splitEta(item.shippingEta);
      windows.add(
        parts.window
          .replace(" рабочих дня", "")
          .replace(" рабочих дней", ""),
      );
      if (parts.condition !== "после оплаты") {
        allAfterPayment = false;
      }
    }
  }
  if (windows.size === 0) {
    return null;
  }
  const rangeText = Array.from(windows).join(" и ");
  return allAfterPayment
    ? `${rangeText.replaceAll("–", "\u2060–\u2060")} раб.\u00A0дн. после оплаты`
    : Array.from(
        new Set(
          items
            .filter((item) => item.status === "matched" && item.shippingEta)
            .map((item) => formatEta(item.shippingEta)),
        ),
      ).join("; ");
}

export function buildOrderSnapshot(
  order: OrderData,
  stageId: StageId = DEFAULT_STAGE_ID,
): OrderSnapshot {
  validateOrder(order);
  const { stage, index } = getStageById(stageId);

  const items: readonly Item[] =
    stage.id === "received"
      ? order.items.map((item) => ({
          ...item,
          status: "pending",
          supplierName: null,
          supplierSku: null,
          shippingEta: null,
          unitPriceKopecks: null,
          lineTotalKopecks: null,
        }))
      : order.items;

  const summary = summarize(items);

  return {
    orderNumber: order.number,
    stage,
    stageIndex: index,
    items,
    summary,
    shippingSummary: getShippingSummary(items),
    payer: order.payer,
    invoice: order.invoice,
  };
}

export function filterOrderItems(
  items: readonly Item[],
  filter: ItemsFilter,
): Item[] {
  const normalizedQuery = filter.query.trim().toLowerCase();

  return items.filter((item) => {
    if (filter.status !== "all" && item.status !== filter.status) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const searchable = [
      String(item.id),
      item.clientName,
      item.supplierName ?? "",
      item.supplierSku ?? "",
      item.shippingEta ?? "",
    ]
      .join(" ")
      .toLowerCase();

    return searchable.includes(normalizedQuery);
  });
}
