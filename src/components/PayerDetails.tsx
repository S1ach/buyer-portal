import { useState } from "react";
import { Check, ChevronDown, Copy } from "lucide-react";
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
    <details className="payer-disclosure">
      <summary className="payer-disclosure__summary">
        <span className="payer-disclosure__main">
          <span className="payer-disclosure__label">
            Покупатель и плательщик:
          </span>
          <span className="payer-disclosure__name">{payer.name}</span>
          <span className="payer-disclosure__inn">ИНН {payer.inn}</span>
        </span>
        <span className="payer-disclosure__toggle">
          <span>Реквизиты</span>
          <ChevronDown
            size={15}
            aria-hidden="true"
            className="payer-disclosure__chevron"
          />
        </span>
      </summary>

      <div className="payer-disclosure__body">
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
            <dt>Эл. почта</dt>
            <dd>{payer.email}</dd>
          </div>
        </dl>

        <div className="payer-disclosure__footer">
          <p className="payer-disclosure__note">{payer.note}</p>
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
                <span>Скопировать</span>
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
