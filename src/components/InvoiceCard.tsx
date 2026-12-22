import { Download, FileText } from "lucide-react";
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
  const amountPrefix =
    stage.amountStatus === "fixed" ? "Зафиксировано" : "Предварительно";

  return (
    <aside className="invoice-card" aria-labelledby="invoice-heading">
      <div className="invoice-card__top">
        <span className="invoice-card__eyebrow">
          {stage.invoiceAvailable
            ? `${stage.invoiceEyebrow} ${invoice.number}`
            : stage.invoiceEyebrow}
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
          <div className="invoice-card__amount-block">
            <h2 id="invoice-heading" className="sr-only">
              {stage.invoiceEyebrow} {invoice.number}, статус оплаты:{" "}
              {stage.paymentLabel}
            </h2>
            <div className="invoice-card__amount-row">
              <span className="invoice-card__amount">
                {formatMoney(summary.total)}
              </span>
              <span
                className={`amount-status-tag amount-status-tag--${stage.amountStatus}`}
              >
                {stage.amountStatus === "fixed"
                  ? "Сумма зафиксирована"
                  : "Предварительная сумма"}
              </span>
            </div>
            <p className="invoice-card__meta">
              {stage.amountCaption ??
                `${amountPrefix} за ${summary.matched} из ${totalCount} позиций`}
              {shippingSummary ? ` · отгрузка ${shippingSummary}` : ""}
            </p>
          </div>

          <p className="invoice-card__notice" role="note">
            {stage.totalChangeNote}
          </p>

          <a
            className="invoice-card__cta"
            href={`.${invoice.url}`}
            download={invoice.filename}
          >
            <Download size={17} aria-hidden="true" />
            <span>Скачать счёт (PDF)</span>
          </a>

          <p className="invoice-card__warning">
            Учебный счёт. Не оплачивайте
          </p>

          <p className="invoice-card__footnote">{stage.paymentHint}</p>
        </>
      ) : (
        <>
          <div className="invoice-card__empty">
            <span className="invoice-card__empty-icon" aria-hidden="true">
              <FileText size={20} />
            </span>
            <h2 id="invoice-heading" className="invoice-card__empty-title">
              Счёт ещё не выставлен
            </h2>
            <p className="invoice-card__empty-text">{stage.totalChangeNote}</p>
          </div>

          <p className="invoice-card__footnote">{stage.paymentHint}</p>
        </>
      )}
    </aside>
  );
}
