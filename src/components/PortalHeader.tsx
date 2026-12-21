import { SlidersHorizontal } from "lucide-react";
import { stages, type StageId } from "../entities/order";
import { BrandLogotype } from "./BrandMark";

interface PortalHeaderProps {
  readonly orderNumber: string;
  readonly stageId: StageId;
  readonly onStageChange: (stageId: StageId) => void;
}

export function PortalHeader({
  orderNumber,
  stageId,
  onStageChange,
}: PortalHeaderProps) {
  return (
    <header className="portal-header">
      <div className="portal-header__inner">
        <div className="brand">
          <div className="brand__text">
            <span className="brand__name">
              <BrandLogotype height={23} className="brand__logotype" />
              <span className="sr-only">Снабжение</span>
            </span>
            <span className="brand__sub">
              Кабинет покупателя · №{orderNumber}
            </span>
          </div>
        </div>

        <nav className="demo-switcher" aria-label="Переключатель демо-состояний">
          <span className="demo-switcher__badge">Демо-стенд</span>
          <label className="demo-switcher__control" htmlFor="demo-stage-select">
            <SlidersHorizontal
              size={14}
              aria-hidden="true"
              className="demo-switcher__icon"
            />
            <span className="demo-switcher__label">Состояние</span>
            <select
              id="demo-stage-select"
              className="demo-switcher__select"
              value={stageId}
              onChange={(event) => onStageChange(event.target.value as StageId)}
            >
              {stages.map((stage) => (
                <option key={stage.id} value={stage.id}>
                  {stage.stepNumber}. {stage.shortLabel}
                  {stage.id === "matching" ? " (по умолчанию)" : ""}
                </option>
              ))}
            </select>
          </label>
        </nav>
      </div>
    </header>
  );
}
