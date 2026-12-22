import { AlertCircle, ArrowRight, Check, CheckCircle2, Info } from "lucide-react";
import {
  stages,
  type ApprovalDecision,
  type ApprovalStateView,
  type Item,
  type OrderSummary,
  type StageDefinition,
} from "../entities/order";
import { ApprovalDecisionPanel } from "./ApprovalDecisionPanel";

interface OrderStagesProps {
  readonly stage: StageDefinition;
  readonly stageIndex: number;
  readonly summary: OrderSummary;
  readonly items: readonly Item[];
  readonly approval: ApprovalStateView | null;
  readonly onSelectApproval: (decision: ApprovalDecision) => void;
  readonly onResetApproval: () => void;
  readonly onShowPending: () => void;
}

export function OrderStages({
  stage,
  stageIndex,
  summary,
  items,
  approval,
  onSelectApproval,
  onResetApproval,
  onShowPending,
}: OrderStagesProps) {
  const totalCount = items.length;
  const pendingItems = items.filter((item) => item.status === "pending");
  const progressPercent =
    totalCount > 0 ? Math.round((summary.matched / totalCount) * 100) : 0;
  const isDecisionMade = approval !== null && approval.decision !== null;

  return (
    <section className="stage-card" aria-labelledby="stage-heading">
      <div className="stage-card__top">
        <span className="eyebrow">Обработка заявки</span>
        <span
          className={`action-pill ${
            stage.actionRequired
              ? "action-pill--required"
              : isDecisionMade
                ? "action-pill--chosen"
                : "action-pill--neutral"
          }`}
        >
          {stage.actionRequired ? (
            <AlertCircle size={14} aria-hidden="true" />
          ) : isDecisionMade ? (
            <CheckCircle2 size={14} aria-hidden="true" />
          ) : (
            <Info size={14} aria-hidden="true" />
          )}
          <span>{stage.actionBadge}</span>
        </span>
      </div>

      <ol className="stepper" aria-label="Этапы обработки заявки">
        {stages.map((item, index) => {
          const isCompleted = index < stageIndex;
          const isCurrent = index === stageIndex;
          const stateClass = isCompleted
            ? "stepper__item--done"
            : isCurrent
              ? "stepper__item--current"
              : "stepper__item--upcoming";

          return (
            <li
              key={item.id}
              className={`stepper__item ${stateClass}`}
              aria-current={isCurrent ? "step" : undefined}
            >
              <span className="stepper__dot" aria-hidden="true">
                {isCompleted ? (
                  <Check size={12} strokeWidth={2.8} />
                ) : (
                  <span>{item.stepNumber}</span>
                )}
              </span>
              <span className="stepper__label">{item.shortLabel}</span>
            </li>
          );
        })}
      </ol>

      <div className="stage-card__content">
        <h2 id="stage-heading" className="stage-card__title">
          {stage.title}
        </h2>
        <p className="stage-card__description">{stage.description}</p>
      </div>

      {approval && (
        <ApprovalDecisionPanel
          approval={approval}
          onSelect={onSelectApproval}
          onReset={onResetApproval}
        />
      )}

      <div
        className={`next-step ${
          stage.actionRequired
            ? "next-step--action"
            : isDecisionMade
              ? "next-step--chosen"
              : "next-step--passive"
        }`}
      >
        <div className="next-step__header">
          <span className="next-step__label">Следующий шаг</span>
          <span className="next-step__owner">{stage.ownerLabel}</span>
        </div>
        <p className="next-step__text">{stage.nextStep}</p>
      </div>

      <div className="matching-progress">
        <div className="matching-progress__header">
          <span className="matching-progress__count">
            Подобрано <strong>{summary.matched} из {totalCount}</strong> позиций
          </span>
          <span className="matching-progress__percent">{progressPercent}%</span>
        </div>

        <div className="matching-progress__bar" aria-hidden="true">
          <div
            className="matching-progress__fill"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <progress
          className="sr-only"
          value={summary.matched}
          max={totalCount}
          aria-label={`Подобрано ${summary.matched} из ${totalCount} позиций`}
        />

        <div className="matching-progress__footnote">
          {pendingItems.length === 1 ? (
            <>
              <span>
                Без цены: <strong>{pendingItems[0].clientName}</strong> (
                {pendingItems[0].quantity} {pendingItems[0].unit})
              </span>
              <button
                type="button"
                className="link-action"
                onClick={onShowPending}
              >
                <span>Показать в списке</span>
                <ArrowRight size={13} aria-hidden="true" />
              </button>
            </>
          ) : pendingItems.length > 1 ? (
            <span>
              Все {pendingItems.length} позиций ожидают расчёта от поставщиков.
            </span>
          ) : (
            <span>Все позиции обработаны.</span>
          )}
        </div>
      </div>
    </section>
  );
}
