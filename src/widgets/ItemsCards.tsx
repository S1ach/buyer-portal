import {
  CheckCircle2,
  Clock,
  CornerDownRight,
  HelpCircle,
} from "lucide-react";
import {
  formatEta,
  formatMoney,
  type Item,
  type OrderSummary,
} from "../entities/order";

interface ItemsCardsProps {
  readonly items: readonly Item[];
  readonly summary: OrderSummary;
  readonly totalCount: number;
  readonly isFiltered: boolean;
}

export function ItemsCards({
  items,
  summary,
  totalCount,
  isFiltered,
}: ItemsCardsProps) {
  return (
    <div className="items-cards-wrap">
      <div className="items-cards" role="list">
        {items.map((item) => {
          const isMatched = item.status === "matched";
          return (
            <article
              key={item.id}
              role="listitem"
              className={`item-card ${isMatched ? "" : "item-card--pending"}`}
            >
              <div className="item-card__head">
                <span className="row-index">
                  #{String(item.id).padStart(2, "0")}
                </span>
                <span
                  className={`status-tag ${
                    isMatched ? "status-tag--matched" : "status-tag--pending"
                  }`}
                >
                  {isMatched ? (
                    <CheckCircle2 size={12} aria-hidden="true" />
                  ) : (
                    <HelpCircle size={12} aria-hidden="true" />
                  )}
                  <span>{isMatched ? "Подобрано" : "Ожидает подбора"}</span>
                </span>
                {item.supplierSku && (
                  <span className="sku-chip">{item.supplierSku}</span>
                )}
              </div>

              <div className="item-card__pair">
                <div className="item-card__request">
                  <span className="item-card__field-label">В вашей заявке</span>
                  <p className="item-card__request-name">{item.clientName}</p>
                </div>

                <div className="item-card__offer">
                  <span className="item-card__field-label item-card__field-label--linked">
                    <CornerDownRight size={13} aria-hidden="true" />
                    <span>Предложение поставщика</span>
                  </span>
                  {isMatched && item.supplierName ? (
                    <p className="item-card__offer-name">{item.supplierName}</p>
                  ) : (
                    <p className="item-card__pending-note">
                      Позиция в подборе: цена не определена и не включена в
                      текущий счёт.
                    </p>
                  )}
                </div>
              </div>

              <div className="item-card__eta">
                <Clock size={13} aria-hidden="true" />
                <span>
                  Срок отгрузки: <strong>{formatEta(item.shippingEta)}</strong>
                </span>
              </div>

              <dl className="item-card__metrics">
                <div className="item-card__metric">
                  <dt>Кол-во</dt>
                  <dd>
                    {item.quantity} {item.unit}
                  </dd>
                </div>
                <div className="item-card__metric">
                  <dt>Цена</dt>
                  <dd
                    className={
                      item.unitPriceKopecks === null ? "dash-value" : ""
                    }
                  >
                    {formatMoney(item.unitPriceKopecks)}
                  </dd>
                </div>
                <div className="item-card__metric item-card__metric--total">
                  <dt>Сумма</dt>
                  <dd
                    className={
                      item.lineTotalKopecks === null ? "dash-value" : ""
                    }
                  >
                    {formatMoney(item.lineTotalKopecks)}
                  </dd>
                </div>
              </dl>
            </article>
          );
        })}
      </div>

      <div className="items-cards-summary">
        <div className="items-cards-summary__text">
          <strong>
            Итого по заявке ({summary.matched} из {totalCount} подобрано)
          </strong>
          <span>
            {summary.pending > 0
              ? `Позиции без цены (${summary.pending}) не включены в итог`
              : "Все позиции включены в итог"}
            {isFiltered ? " · без учёта фильтров" : ""}
          </span>
        </div>
        <span className="items-cards-summary__amount">
          {summary.matched > 0 ? formatMoney(summary.total) : "—"}
        </span>
      </div>
    </div>
  );
}
