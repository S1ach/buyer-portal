import { useRef } from "react";
import { Check, Clock, RotateCcw } from "lucide-react";
import type {
  ApprovalDecision,
  ApprovalStateView,
} from "../entities/order";

interface ApprovalDecisionPanelProps {
  readonly approval: ApprovalStateView;
  readonly onSelect: (decision: ApprovalDecision) => void;
  readonly onReset: () => void;
}

export function ApprovalDecisionPanel({
  approval,
  onSelect,
  onReset,
}: ApprovalDecisionPanelProps) {
  const firstOptionRef = useRef<HTMLButtonElement | null>(null);

  function handleReset() {
    onReset();
    window.requestAnimationFrame(() => {
      firstOptionRef.current?.focus();
    });
  }

  return (
    <div
      className="approval-panel"
      role="group"
      aria-labelledby="approval-choice-heading"
    >
      <div className="approval-panel__header">
        <span id="approval-choice-heading" className="approval-panel__label">
          Вариант согласования
        </span>
        <span className="approval-panel__local-tag">
          Локальный выбор без отправки
        </span>
      </div>

      <div className="approval-options">
        {approval.options.map((option, index) => {
          const isSelected = approval.decision === option.id;
          const isAlternative =
            approval.decision !== null && approval.decision !== option.id;

          return (
            <button
              key={option.id}
              ref={index === 0 ? firstOptionRef : undefined}
              type="button"
              className={`approval-option ${
                isSelected
                  ? "approval-option--selected"
                  : isAlternative
                    ? "approval-option--alternative"
                    : ""
              }`}
              aria-pressed={isSelected}
              onClick={() => onSelect(option.id)}
            >
              <span className="approval-option__top">
                <span className="approval-option__title-wrap">
                  <span className="approval-option__icon" aria-hidden="true">
                    {isSelected ? (
                      <Check size={14} strokeWidth={2.6} />
                    ) : option.id === "approve_partial" ? (
                      <Check size={14} strokeWidth={2.2} />
                    ) : (
                      <Clock size={14} strokeWidth={2.2} />
                    )}
                  </span>
                  <span className="approval-option__title">{option.label}</span>
                </span>
                {isSelected ? (
                  <span className="approval-option__badge approval-option__badge--selected">
                    Выбрано
                  </span>
                ) : isAlternative ? (
                  <span className="approval-option__badge approval-option__badge--switch">
                    Выбрать
                  </span>
                ) : null}
              </span>
              <span className="approval-option__summary">{option.summary}</span>
            </button>
          );
        })}
      </div>

      {approval.selectedOption ? (
        <div
          key={approval.selectedOption.id}
          className={`approval-outcome approval-outcome--${approval.selectedOption.id}`}
        >
          <div className="approval-outcome__header">
            <span className="approval-outcome__title">Последствия выбора</span>
            <button
              type="button"
              className="btn-secondary btn-compact approval-outcome__reset"
              onClick={handleReset}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>Сбросить выбор</span>
            </button>
          </div>
          <ul className="approval-outcome__list">
            {approval.selectedOption.consequences.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="approval-outcome__note">{approval.localNote}</p>
        </div>
      ) : (
        <p className="approval-panel__hint">{approval.localNote}</p>
      )}

      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {approval.announcement}
      </p>
    </div>
  );
}
