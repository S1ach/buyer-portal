import {
  AlertCircle,
  ArrowRight,
  Check,
  Clock,
  ShieldCheck,
} from "lucide-react";
import {
  stages,
  type Item,
  type OrderSummary,
  type StageDefinition,
} from "../entities/order";

interface OrderStagesProps {
  readonly stage: StageDefinition;
  readonly stageIndex: number;
  readonly summary: OrderSummary;
  readonly items: readonly Item[];
}

export function OrderStages({
  stage,
  stageIndex,
  summary,
  items,
}: OrderStagesProps) {
  const totalCount = items.length;
  const pendingItems = items.filter((item) => item.status === "pending");
  const progressPercent =
    totalCount > 0 ? Math.round((summary.matched / totalCount) * 100) : 0;

  return (
    <section
      className="stage-card"
      aria-labelledby="stage-heading"
      aria-live="polite"
    >
      <div className="stage-card__top">
        <div className="stage-card__eyebrow-group">
          <span className="eyebrow">Этап обработки заявки</span>
          <span className="stage-card__step-counter">
            Шаг {stage.stepNumber} из {stages.length}
          </span>
        </div>

        <span
          className={`action-pill ${
            stage.actionRequired
              ? "action-pill--required"
              : "action-pill--waiting"
          }`}
        >
          {stage.actionRequired ? (
            <AlertCircle size={14} aria-hidden="true" />
          ) : (
            <ShieldCheck size={14} aria-hidden="true" />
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
                  <Check size={13} strokeWidth={2.6} />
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

      <div
        className={`next-step ${
          stage.actionRequired ? "next-step--action" : "next-step--passive"
        }`}
      >
        <div className="next-step__header">
          <span className="next-step__label">
            <ArrowRight size={14} aria-hidden="true" />
            <span>Следующий шаг</span>
          </span>
          <span className="next-step__owner">
            <Clock size={13} aria-hidden="true" />
            <span>{stage.ownerLabel}</span>
          </span>
        </div>
        <p className="next-step__text">{stage.nextStep}</p>
      </div>

      <div className="matching-progress">
        <div className="matching-progress__header">
          <strong className="matching-progress__count">
            Подобрано {summary.matched} из {totalCount} позиций
          </strong>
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

        <p className="matching-progress__footnote">
          {pendingItems.length === 1 ? (
            <>
              Без цены и вне счёта:{" "}
              <strong>{pendingItems[0].clientName}</strong> (
              {pendingItems[0].quantity} {pendingItems[0].unit}).
            </>
          ) : pendingItems.length > 1 ? (
            <>
              Ожидают подбора все {pendingItems.length} позиций заявки — цены
              появятся после ответа поставщиков.
            </>
          ) : (
            <>Все позиции заявки обработаны.</>
          )}
        </p>
      </div>
    </section>
  );
}
