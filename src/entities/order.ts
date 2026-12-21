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

export const DEFAULT_STAGE_ID: StageId = "matching";

export const stages: readonly StageDefinition[] = [
  {
    id: "received",
    stepNumber: 1,
    label: "Принята",
    shortLabel: "Принята",
    title: "Заявка принята в работу",
    description:
      "Список из 10 позиций зарегистрирован. Менеджер проверяет номенклатуру и отправляет запросы поставщикам.",
    nextStep:
      "Ожидайте подбора предложений и расчёта цен. Когда появятся первые предложения, здесь сформируется предварительный счёт.",
    actionRequired: false,
    actionBadge: "Действий не требуется",
    ownerLabel: "На стороне менеджера",
    invoiceAvailable: false,
    paymentStatus: "not_issued",
    paymentLabel: "Счёт не выставлен",
    paymentHint:
      "Оплата станет доступна после подбора позиций и формирования счёта.",
    totalChangeNote:
      "Итоговая сумма появится после получения цен от поставщиков.",
  },
  {
    id: "matching",
    stepNumber: 2,
    label: "Подбор позиций",
    shortLabel: "Подбор",
    title: "Подобрано 9 из 10 позиций",
    description:
      "По девяти позициям получены цены и сроки отгрузки. Десятая позиция («Тройник DN160/110 45°», 4 шт.) находится в подборе.",
    nextStep:
      "Менеджер ищет поставщика на оставшийся тройник DN160/110 45°. Как только появится цена, расчёт и счёт обновятся.",
    actionRequired: false,
    actionBadge: "Действий не требуется",
    ownerLabel: "Менеджер подбирает 1 позицию",
    invoiceAvailable: true,
    paymentStatus: "unpaid",
    paymentLabel: "Не оплачен",
    paymentHint:
      "Этапы обработки и оплата ведутся раздельно. Скачивание PDF не означает оплату счёта.",
    totalChangeNote:
      "Десятая позиция без цены не включена в итог. После её подбора итоговая сумма может измениться.",
  },
  {
    id: "approval",
    stepNumber: 3,
    label: "Согласование",
    shortLabel: "Согласование",
    title: "Требуется решение по составу поставки",
    description:
      "Девять позиций готовы к заказу на сумму 131 786 ₽, а по десятой («Тройник DN160/110 45°») цена ещё уточняется.",
    nextStep:
      "Сообщите менеджеру, оформлять ли частичную отгрузку по 9 подобранным позициям сейчас или дождаться предложения по тройнику.",
    actionRequired: true,
    actionBadge: "Требуется ваше действие",
    ownerLabel: "Ожидается ваш ответ менеджеру",
    invoiceAvailable: true,
    paymentStatus: "unpaid",
    paymentLabel: "Не оплачен",
    paymentHint:
      "Состав предварительного счёта зафиксирован по 9 позициям. Документ остаётся неоплаченным до проведения платежа.",
    totalChangeNote:
      "Тройник DN160/110 45° (4 шт.) не входит в текущую сумму 131 786 ₽. Если решите ждать, итог изменится после добавления его цены.",
  },
  {
    id: "ready",
    stepNumber: 4,
    label: "К оплате",
    shortLabel: "К оплате",
    title: "Состав из 9 позиций подтверждён",
    description:
      "Согласована отгрузка 9 подобранных позиций. Позиция без цены («Тройник DN160/110 45°») исключена из текущего счёта.",
    nextStep:
      "Передайте счёт в бухгалтерию и проведите оплату. Сроки отгрузки (2–3 и 5–7 рабочих дней) начнутся после поступления средств.",
    actionRequired: true,
    actionBadge: "Требуется оплата",
    ownerLabel: "Ожидается оплата по счёту",
    invoiceAvailable: true,
    paymentStatus: "unpaid",
    paymentLabel: "Не оплачен",
    paymentHint:
      "Обработка заявки завершена, но статус оплаты меняется отдельно — только после подтверждения платежа.",
    totalChangeNote:
      "Сумма 131 786 ₽ относится только к 9 подобранным позициям. Десятая позиция без цены не включена и при дозаказе будет рассчитана отдельно.",
  },
];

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
  const uniqueEtas = new Set<string>();
  for (const item of items) {
    if (item.status === "matched" && item.shippingEta) {
      uniqueEtas.add(formatEta(item.shippingEta));
    }
  }
  if (uniqueEtas.size === 0) {
    return null;
  }
  return Array.from(uniqueEtas).join("; ");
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
