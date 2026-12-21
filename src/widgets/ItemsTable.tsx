import { ArrowRight, Clock, CheckCircle2, HelpCircle } from "lucide-react";
import {
  formatEta,
  formatMoney,
  type Item,
  type OrderSummary,
} from "../entities/order";

interface ItemsTableProps {
  readonly items: readonly Item[];
  readonly summary: OrderSummary;
  readonly totalCount: number;
  readonly isFiltered: boolean;
}

export function ItemsTable({
  items,
  summary,
  totalCount,
  isFiltered,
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
              Запрос в заявке
            </th>
            <th scope="col" className="col-offer">
              Предложение поставщика
            </th>
            <th scope="col" className="col-eta">
              Срок отгрузки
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
            return (
              <tr
                key={item.id}
                className={isMatched ? "item-row" : "item-row item-row--pending"}
              >
                <td className="cell-request">
                  <div className="request-link">
                    <span className="row-index">
                      {String(item.id).padStart(2, "0")}
                    </span>
                    <div className="request-link__body">
                      <span className="request-link__name">
                        {item.clientName}
                      </span>
                    </div>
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
                      <div className="offer-block__meta">
                        <span className="status-tag status-tag--matched">
                          <CheckCircle2 size={12} aria-hidden="true" />
                          <span>Подобрано</span>
                        </span>
                        {item.supplierSku && (
                          <span className="sku-chip">{item.supplierSku}</span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="offer-block">
                      <span className="status-tag status-tag--pending">
                        <HelpCircle size={12} aria-hidden="true" />
                        <span>Ожидает подбора</span>
                      </span>
                      <span className="offer-block__pending-note">
                        Цена не определена · не включено в сумму счёта
                      </span>
                    </div>
                  )}
                </td>

                <td className="cell-eta">
                  <span
                    className={`eta-text ${
                      isMatched ? "" : "eta-text--pending"
                    }`}
                  >
                    <Clock size={13} aria-hidden="true" />
                    <span>{formatEta(item.shippingEta)}</span>
                  </span>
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
                      item.unitPriceKopecks === null ? "dash-value" : ""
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
                      item.lineTotalKopecks === null ? "dash-value" : ""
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
                <strong>
                  Итого по заявке ({summary.matched} из {totalCount} подобрано)
                </strong>
                <span>
                  {summary.pending > 0
                    ? `Позиции без цены (${summary.pending}) не включены в итог`
                    : "Все позиции включены в итог"}
                  {isFiltered
                    ? " · отображается итог всей заявки без учёта фильтров"
                    : ""}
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
