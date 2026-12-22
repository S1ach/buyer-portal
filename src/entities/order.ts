import type orderJson from "../order.json";

export type RawOrderData = typeof orderJson;
export type ItemStatus = "matched" | "pending";
export type PaymentStatus = "not_issued" | "unpaid";
export type StageId = "received" | "matching" | "approval" | "ready";
export type ItemFilterStatus = "all" | ItemStatus;
export type ApprovalDecision = "approve_partial" | "wait_all";
export type AmountStatus = "none" | "preliminary" | "fixed";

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
  readonly invoiceEyebrow: string;
  readonly amountStatus: AmountStatus;
  readonly amountCaption: string | null;
  readonly paymentStatus: PaymentStatus;
  readonly paymentLabel: string;
  readonly paymentHint: string;
  readonly totalChangeNote: string;
  readonly itemsTotalLabel: string;
  readonly itemsTotalNote: string;
}

export interface ApprovalOption {
  readonly id: ApprovalDecision;
  readonly label: string;
  readonly summary: string;
  readonly consequences: readonly string[];
}

export interface ApprovalStateView {
  readonly decision: ApprovalDecision | null;
  readonly options: readonly ApprovalOption[];
  readonly selectedOption: ApprovalOption | null;
  readonly localNote: string;
  readonly announcement: string;
}

export interface OrderSnapshot {
  readonly orderNumber: string;
  readonly stage: StageDefinition;
  readonly stageIndex: number;
  readonly approval: ApprovalStateView | null;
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

export const APPROVAL_OPTIONS: readonly ApprovalOption[] = [
  {
    id: "approve_partial",
    label: "Согласовать 9 позиций",
    summary:
      "Зафиксировать 131 786 ₽ по 9 подобранным позициям. 10-я позиция без цены в этот счёт не войдёт.",
    consequences: [
      "Состав и сумма: зафиксированы 9 подобранных позиций на 131 786 ₽; «Тройник DN160/110 45°» (4 шт.) не включается в этот счёт.",
      "Оплата и отгрузка: статус оплаты остаётся «Не оплачен»; сроки отгрузки (2–3 и 5–7 раб. дн.) отсчитываются отдельно после оплаты.",
    ],
  },
  {
    id: "wait_all",
    label: "Дождаться 10-й",
    summary:
      "Отложить фиксацию состава до цены по 10-й позиции. Сумма 131 786 ₽ останется предварительной.",
    consequences: [
      "Состав и сумма: фиксация отложена до подбора «Тройника DN160/110 45°» (4 шт.); сумма 131 786 ₽ предварительная и изменится после появления цены.",
      "Счёт и оплата: текущий PDF содержит только 9 позиций; оплачивать сейчас не нужно, статус оплаты остаётся «Не оплачен».",
    ],
  },
];

const APPROVAL_LOCAL_NOTE =
  "Выбор сохраняется только локально в этом окне: ничего не отправляется менеджеру и не запускает оплату. Вариант можно переключить или сбросить в любой момент.";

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
    invoiceEyebrow: "Оплата и счёт",
    amountStatus: "none",
    amountCaption: null,
    paymentStatus: "not_issued",
    paymentLabel: "Счёт не выставлен",
    paymentHint:
      "Обработка заявки и оплата ведутся раздельно — счёт появится после получения цен.",
    totalChangeNote:
      "Предварительная сумма появится после получения цен от поставщиков.",
    itemsTotalLabel: "Итого по заявке (0 из 10)",
    itemsTotalNote: "Все 10 позиций ожидают подбора",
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
    invoiceEyebrow: "Предварительный счёт",
    amountStatus: "preliminary",
    amountCaption: "Предварительно за 9 из 10 позиций",
    paymentStatus: "unpaid",
    paymentLabel: "Не оплачен",
    paymentHint:
      "Обработка заявки и оплата ведутся раздельно — скачивание PDF не означает оплату.",
    totalChangeNote:
      "10-я позиция без цены не включена в итог — после её подбора сумма может измениться.",
    itemsTotalLabel: "Предварительный итог (9 из 10)",
    itemsTotalNote: "Без цены (1) не включено в сумму",
  },
  {
    id: "approval",
    stepNumber: 3,
    label: "Согласование",
    shortLabel: "Согласование",
    title: "Нужно решение по частичной отгрузке",
    description:
      "По 9 позициям готовы цены и сроки отгрузки (131 786 ₽). По 10-й позиции «Тройник DN160/110 45°» (4 шт.) цена ещё уточняется.",
    nextStep:
      "Выберите вариант выше: согласовать 9 подобранных позиций сейчас или дождаться 10-й позиции. Выбор действует локально на этой странице и не запускает оплату.",
    actionRequired: true,
    actionBadge: "Нужно ваше решение",
    ownerLabel: "Ваш выбор",
    invoiceAvailable: true,
    invoiceEyebrow: "Предварительный счёт",
    amountStatus: "preliminary",
    amountCaption: "Предварительно за 9 из 10 позиций",
    paymentStatus: "unpaid",
    paymentLabel: "Не оплачен",
    paymentHint:
      "Обработка заявки и оплата ведутся раздельно — выбор варианта не запускает оплату.",
    totalChangeNote:
      "Пока решение не выбрано, сумма 131 786 ₽ остаётся предварительной: 10-я позиция без цены не включена.",
    itemsTotalLabel: "Предварительный итог (9 из 10)",
    itemsTotalNote: "Без цены (1) не включено в сумму",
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
      "Состав из 9 позиций зафиксирован, счёт доступен для скачивания. Сроки отгрузки (2–3 и 5–7 раб. дн.) отсчитываются отдельно после зачисления оплаты.",
    actionRequired: false,
    actionBadge: "Состав подтверждён",
    ownerLabel: "Обработка завершена",
    invoiceAvailable: true,
    invoiceEyebrow: "Счёт",
    amountStatus: "fixed",
    amountCaption: "Зафиксировано за 9 из 10 позиций",
    paymentStatus: "unpaid",
    paymentLabel: "Не оплачен",
    paymentHint:
      "Обработка состава завершена, но оплата отслеживается отдельно — статус «Не оплачен».",
    totalChangeNote:
      "Сумма 131 786 ₽ зафиксирована только по 9 позициям; 10-я позиция без цены в счёт не включена.",
    itemsTotalLabel: "Зафиксированный итог (9 из 10)",
    itemsTotalNote: "10-я позиция без цены не включена в счёт",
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

function resolveApprovalStage(
  baseStage: StageDefinition,
  decision: ApprovalDecision | null,
): { stage: StageDefinition; approval: ApprovalStateView } {
  const selectedOption =
    APPROVAL_OPTIONS.find((option) => option.id === decision) ?? null;

  if (decision === "approve_partial") {
    return {
      stage: {
        ...baseStage,
        title: "Выбрано: согласовать 9 позиций",
        description:
          "Состав ограничен 9 подобранными позициями на сумму 131 786 ₽. 10-я позиция «Тройник DN160/110 45°» (4 шт.) в эту поставку не включается.",
        nextStep:
          "Состав из 9 позиций отмечен локально, сумма 131 786 ₽ зафиксирована для этих позиций. Статус оплаты остаётся «Не оплачен» — выбор можно изменить выше.",
        actionRequired: false,
        actionBadge: "Выбрано: 9 позиций",
        ownerLabel: "Выбор отмечен локально",
        invoiceEyebrow: "Счёт по 9 позициям",
        amountStatus: "fixed",
        amountCaption: "Зафиксировано за 9 из 10 позиций",
        paymentHint:
          "Согласование состава и оплата ведутся раздельно — статус оплаты остаётся «Не оплачен».",
        totalChangeNote:
          "Сумма 131 786 ₽ зафиксирована по 9 позициям. 10-я позиция без цены исключена из этого счёта.",
        itemsTotalLabel: "Зафиксированный итог (9 из 10)",
        itemsTotalNote: "10-я позиция без цены не входит в этот счёт",
      },
      approval: {
        decision,
        options: APPROVAL_OPTIONS,
        selectedOption,
        localNote: APPROVAL_LOCAL_NOTE,
        announcement:
          "Выбрано локально: согласовать 9 позиций. Сумма 131 786 ₽ зафиксирована по 9 позициям, статус оплаты остаётся «Не оплачен».",
      },
    };
  }

  if (decision === "wait_all") {
    return {
      stage: {
        ...baseStage,
        title: "Выбрано: дождаться 10-й позиции",
        description:
          "Частичная отгрузка отложена до подбора цены по «Тройнику DN160/110 45°» (4 шт.). По 9 позициям цены уже подобраны.",
        nextStep:
          "Фиксация состава отложена локально до появления цены по 10-й позиции. После подбора сумма пересчитается; оплачивать сейчас не нужно, выбор можно изменить выше.",
        actionRequired: false,
        actionBadge: "Выбрано: ждём 10-ю",
        ownerLabel: "Выбор отмечен локально",
        invoiceEyebrow: "Предварительный счёт",
        amountStatus: "preliminary",
        amountCaption: "Предварительно за 9 из 10 позиций",
        paymentHint:
          "Обработка заявки и оплата ведутся раздельно — оплата не запускается, счёт остаётся неоплаченным.",
        totalChangeNote:
          "Сумма 131 786 ₽ остаётся предварительной по 9 позициям и пересчитается после подбора 10-й.",
        itemsTotalLabel: "Предварительный итог (9 из 10)",
        itemsTotalNote: "После подбора 10-й позиции сумма пересчитается",
      },
      approval: {
        decision,
        options: APPROVAL_OPTIONS,
        selectedOption,
        localNote: APPROVAL_LOCAL_NOTE,
        announcement:
          "Выбрано локально: дождаться 10-й позиции. Сумма 131 786 ₽ остаётся предварительной, статус оплаты — «Не оплачен».",
      },
    };
  }

  return {
    stage: baseStage,
    approval: {
      decision: null,
      options: APPROVAL_OPTIONS,
      selectedOption: null,
      localNote: APPROVAL_LOCAL_NOTE,
      announcement: "",
    },
  };
}

export function buildOrderSnapshot(
  order: OrderData,
  stageId: StageId = DEFAULT_STAGE_ID,
  approvalDecision: ApprovalDecision | null = null,
): OrderSnapshot {
  validateOrder(order);
  const { stage: baseStage, index } = getStageById(stageId);

  const resolved =
    baseStage.id === "approval"
      ? resolveApprovalStage(baseStage, approvalDecision)
      : { stage: baseStage, approval: null };

  const items: readonly Item[] =
    resolved.stage.id === "received"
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
    stage: resolved.stage,
    stageIndex: index,
    approval: resolved.approval,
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
