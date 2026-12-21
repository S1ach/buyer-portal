import {
  Download,
  FileText,
  Info,
  Truck,
  Wallet,
} from "lucide-react";
import {
  formatMoney,
  type InvoiceInfo,
  type OrderSummary,
  type StageDefinition,
} from "../entities/order";

interface InvoiceCardProps {
  readonly stage: StageDefinition;
  readonly summary: OrderSummary;
  readonly totalCount: number;
  readonly shippingSummary: string | null;
  readonly invoice: InvoiceInfo;
}

export function InvoiceCard({
  stage,
  summary,
  totalCount,
  shippingSummary,
  invoice,
}: InvoiceCardProps) {
  return (
    <aside className="invoice-card" aria-labelledby="invoice-heading">
      <div className="invoice-card__top">
        <span className="invoice-card__eyebrow">
          <Wallet size={14} aria-hidden="true" />
          <span>Оплата и счёт</span>
        </span>
        <span
          className={`payment-pill ${
            stage.paymentStatus === "unpaid"
              ? "payment-pill--unpaid"
              : "payment-pill--pending"
          }`}
        >
          {stage.paymentLabel}
        </span>
      </div>

      {stage.invoiceAvailable ? (
        <>
          <div className="invoice-card__doc-meta">
            <h2 id="invoice-heading" className="invoice-card__number">
              Счёт {invoice.number}
            </h2>
            <span className="invoice-card__scope">
              За {summary.matched} из {totalCount} подобранных позиций
            </span>
          </div>

          <div className="invoice-card__amount-block">
            <span className="invoice-card__amount">
              {formatMoney(summary.total)}
            </span>
            {shippingSummary && (
              <p className="invoice-card__shipping">
                <Truck size={14} aria-hidden="true" />
                <span>Отгрузка: {shippingSummary}</span>
              </p>
            )}
          </div>

          <div className="invoice-card__notice" role="note">
            <Info size={15} aria-hidden="true" className="invoice-card__notice-icon" />
            <p>{stage.totalChangeNote}</p>
          </div>

          <a
            className="invoice-card__cta"
            href={invoice.url}
            download={invoice.filename}
          >
            <Download size={17} aria-hidden="true" />
            <span>Скачать счёт (PDF)</span>
          </a>

          <p className="invoice-card__independence">{stage.paymentHint}</p>
        </>
      ) : (
        <>
          <div className="invoice-card__empty">
            <span className="invoice-card__empty-icon" aria-hidden="true">
              <FileText size={22} />
            </span>
            <h2 id="invoice-heading" className="invoice-card__empty-title">
              Счёт ещё не выставлен
            </h2>
            <p className="invoice-card__empty-text">{stage.totalChangeNote}</p>
          </div>

          <div className="invoice-card__notice" role="note">
            <Info size={15} aria-hidden="true" className="invoice-card__notice-icon" />
            <p>{stage.paymentHint}</p>
          </div>
        </>
      )}

      <p className="invoice-card__disclaimer">{invoice.note}</p>
    </aside>
  );
}
