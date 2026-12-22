import { useEffect, useRef, useState } from "react";
import { AlertCircle, Check, ChevronDown, Copy } from "lucide-react";
import type { Payer } from "../entities/order";

interface PayerDetailsProps {
  readonly payer: Payer;
}

type CopyState = "idle" | "copied" | "error";

function copyWithFallback(text: string): boolean {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
  document.body.appendChild(textarea);
  textarea.select();
  let success = false;
  try {
    success = document.execCommand("copy");
  } catch {
    success = false;
  } finally {
    document.body.removeChild(textarea);
  }
  return success;
}

export function PayerDetails({ payer }: PayerDetailsProps) {
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const [copyCount, setCopyCount] = useState(0);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    const text = [
      payer.name,
      `ИНН ${payer.inn}`,
      `КПП ${payer.kpp}`,
      payer.address,
      payer.email,
    ].join("\n");

    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      } else {
        copied = copyWithFallback(text);
      }
    } catch {
      copied = copyWithFallback(text);
    }

    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }

    setCopyState(copied ? "copied" : "error");
    setCopyCount((count) => count + 1);
    resetTimerRef.current = window.setTimeout(() => {
      setCopyState("idle");
      resetTimerRef.current = null;
    }, 2600);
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
          <div className="payer-disclosure__actions">
            {copyState !== "idle" && (
              <span
                key={copyCount}
                className={`copy-feedback ${
                  copyState === "copied"
                    ? "copy-feedback--copied"
                    : "copy-feedback--error"
                }`}
                role="status"
                aria-live="polite"
              >
                {copyState === "copied"
                  ? "Реквизиты скопированы"
                  : "Не удалось скопировать"}
              </span>
            )}
            <button
              type="button"
              className={`btn-secondary btn-compact btn-copy ${
                copyState === "copied" ? "btn-copy--copied" : ""
              }`}
              onClick={handleCopy}
            >
              {copyState === "copied" ? (
                <>
                  <Check
                    size={14}
                    aria-hidden="true"
                    className="btn-copy__icon"
                  />
                  <span>Скопировано</span>
                </>
              ) : copyState === "error" ? (
                <>
                  <AlertCircle size={14} aria-hidden="true" />
                  <span>Повторить</span>
                </>
              ) : (
                <>
                  <Copy size={14} aria-hidden="true" />
                  <span>Скопировать</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </details>
  );
}
