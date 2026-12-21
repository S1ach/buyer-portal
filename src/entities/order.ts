import type order from "../order.json";
export type Item = (typeof order.items)[number];
export function summarize(items: Item[]) {
  let matched = 0,
    total = 0,
    pending = 0;
  for (const item of items) {
    if (item.status === "pending") {
      pending++;
      continue;
    }
    const { unitPriceKopecks: price, lineTotalKopecks: sum, quantity } = item;
    if (
      item.status !== "matched" ||
      price === null ||
      sum === null ||
      !Number.isSafeInteger(sum) ||
      price * quantity !== sum
    )
      throw Error("Проверьте позицию " + item.id);
    total += sum;
    matched++;
  }
  return { matched, total, pending };
}
export const stages = [
  {
    label: "Принята",
    title: "Заявка получена",
    hint: "Менеджер проверит список и запросит цены. Пока от вас ничего не требуется.",
  },
  {
    label: "Подбор",
    title: "Подбираем товары",
    hint: "Ищем тройник DN160/110. Когда появится цена, обновим предложение. Пока от вас ничего не требуется.",
  },
  {
    label: "Согласование",
    title: "Проверьте предложение",
    hint: "Сообщите менеджеру, готовы ли вы заказать 9 позиций отдельно или хотите дождаться тройника.",
  },
];
