import { useState } from "react";
import { Building2, Check, ChevronDown, Copy } from "lucide-react";
import type { Payer } from "../entities/order";

interface PayerDetailsProps {
  readonly payer: Payer;
}

export function PayerDetails({ payer }: PayerDetailsProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const text = [
      payer.name,
      `ИНН ${payer.inn}`,
      `КПП ${payer.kpp}`,
      payer.address,
      payer.email,
    ].join("\n");

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2400);
      }
    } catch {
      setCopied(false);
    }
  }

  return (
    <details className="payer-card">
      <summary className="payer-card__summary">
        <span className="payer-card__identity">
          <span className="payer-card__icon" aria-hidden="true">
            <Building2 size={16} />
          </span>
          <span className="payer-card__summary-main">
            <span className="payer-card__eyebrow">Плательщик</span>
            <span className="payer-card__name">{payer.name}</span>
          </span>
        </span>
        <span className="payer-card__actions">
          <span className="payer-card__meta">ИНН {payer.inn}</span>
          <span className="payer-card__toggle">
            <span>Реквизиты</span>
            <ChevronDown
              size={15}
              aria-hidden="true"
              className="payer-card__chevron"
            />
          </span>
        </span>
      </summary>

      <div className="payer-card__body">
        <dl className="payer-grid">
          <div className="payer-grid__item">
            <dt>Организация</dt>
            <dd>{payer.name}</dd>
          </div>
          <div className="payer-grid__item">
            <dt>ИНН / КПП</dt>
            <dd className="mono">
              {payer.inn} / {payer.kpp}
            </dd>
          </div>
          <div className="payer-grid__item">
            <dt>Адрес</dt>
            <dd>{payer.address}</dd>
          </div>
          <div className="payer-grid__item">
            <dt>Электронная почта</dt>
            <dd>{payer.email}</dd>
          </div>
        </dl>

        <div className="payer-card__footer">
          <p className="payer-card__note">
            {payer.isFictional ? "Учебные данные · " : ""}
            {payer.note}
          </p>
          <button
            type="button"
            className="btn-secondary btn-compact"
            onClick={handleCopy}
          >
            {copied ? (
              <>
                <Check size={14} aria-hidden="true" />
                <span>Скопировано</span>
              </>
            ) : (
              <>
                <Copy size={14} aria-hidden="true" />
                <span>Скопировать реквизиты</span>
              </>
            )}
          </button>
          <span className="sr-only" aria-live="polite">
            {copied ? "Реквизиты плательщика скопированы" : ""}
          </span>
        </div>
      </div>
    </details>
  );
}
