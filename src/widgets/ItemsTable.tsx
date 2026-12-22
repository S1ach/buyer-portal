import { ArrowRight, HelpCircle } from "lucide-react";
import {
  formatMoney,
  splitEta,
  type Item,
  type OrderSummary,
  type StageDefinition,
} from "../entities/order";

interface ItemsTableProps {
  readonly items: readonly Item[];
  readonly summary: OrderSummary;
  readonly stage: StageDefinition;
  readonly isFiltered: boolean;
  readonly highlightedItemId: number | null;
}

export function ItemsTable({
  items,
  summary,
  stage,
  isFiltered,
  highlightedItemId,
}: ItemsTableProps) {
  return (
    <div className="items-table-wrap">
      <table className="items-table">
        <caption className="sr-only">
          Сопоставление позиций заявки и предложений поставщика
        </caption>
        <thead>
          <tr>
            <th scope="col" className="col-request">
              В заявке
            </th>
            <th scope="col" className="col-offer">
              Предложение поставщика
            </th>
            <th scope="col" className="col-eta">
              Отгрузка
            </th>
            <th scope="col" className="col-num col-qty">
              Кол-во
            </th>
            <th scope="col" className="col-num col-price">
              Цена
            </th>
            <th scope="col" className="col-num col-total">
              Сумма
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const isMatched = item.status === "matched";
            const eta = splitEta(item.shippingEta);
            return (
              <tr
                key={item.id}
                id={`item-row-${item.id}`}
                className={`item-row ${isMatched ? "" : "item-row--pending"} ${
                  highlightedItemId === item.id ? "item-row--highlighted" : ""
                }`}
              >
                <td className="cell-request">
                  <div className="request-link">
                    <span className="row-index">
                      {String(item.id).padStart(2, "0")}
                    </span>
                    <span className="request-link__name">{item.clientName}</span>
                    <ArrowRight
                      size={14}
                      aria-hidden="true"
                      className="request-link__arrow"
                    />
                  </div>
                </td>

                <td className="cell-offer">
                  {isMatched && item.supplierName ? (
                    <div className="offer-block">
                      <span className="offer-block__name">
                        {item.supplierName}
                      </span>
                      {item.supplierSku && (
                        <span className="sku-text">{item.supplierSku}</span>
                      )}
                    </div>
                  ) : (
                    <div className="offer-block">
                      <span className="status-tag status-tag--pending">
                        <HelpCircle size={12} aria-hidden="true" />
                        <span>Ожидает подбора</span>
                      </span>
                      <span className="offer-block__pending-note">
                        Без цены · не включено в итог
                      </span>
                    </div>
                  )}
                </td>

                <td className="cell-eta">
                  <div
                    className={`eta-stack ${
                      isMatched ? "" : "eta-stack--pending"
                    }`}
                  >
                    <span className="eta-stack__window">{eta.window}</span>
                    {eta.condition && (
                      <span className="eta-stack__cond">{eta.condition}</span>
                    )}
                  </div>
                </td>

                <td className="cell-num">
                  <span className="qty-value">
                    {item.quantity} {item.unit}
                  </span>
                </td>

                <td
                  className="cell-num"
                  aria-label={
                    item.unitPriceKopecks === null
                      ? "Цена не определена"
                      : undefined
                  }
                >
                  <span
                    className={
                      item.unitPriceKopecks === null ? "dash-value" : "num-value"
                    }
                  >
                    {formatMoney(item.unitPriceKopecks)}
                  </span>
                </td>

                <td
                  className="cell-num cell-total"
                  aria-label={
                    item.lineTotalKopecks === null
                      ? "Сумма не определена"
                      : undefined
                  }
                >
                  <span
                    className={
                      item.lineTotalKopecks === null ? "dash-value" : "num-value"
                    }
                  >
                    {formatMoney(item.lineTotalKopecks)}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="summary-row">
            <td colSpan={4}>
              <div className="summary-row__text">
                <strong>{stage.itemsTotalLabel}</strong>
                <span>
                  {stage.itemsTotalNote}
                  {isFiltered ? " · итог указан без учёта фильтров" : ""}
                </span>
              </div>
            </td>
            <td colSpan={2} className="cell-num summary-row__amount">
              {summary.matched > 0 ? formatMoney(summary.total) : "—"}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
