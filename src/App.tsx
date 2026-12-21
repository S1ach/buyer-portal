import { useState } from "react";
import orderData from "./order.json";
import {
  buildOrderSnapshot,
  DEFAULT_STAGE_ID,
  type StageId,
} from "./entities/order";
import { PortalHeader } from "./components/PortalHeader";
import { PayerDetails } from "./components/PayerDetails";
import { OrderStages } from "./components/OrderStages";
import { InvoiceCard } from "./components/InvoiceCard";
import { Items } from "./widgets/Items";

export function App() {
  const [stageId, setStageId] = useState<StageId>(DEFAULT_STAGE_ID);
  const snapshot = buildOrderSnapshot(orderData, stageId);

  return (
    <div className="portal-shell">
      <a className="skip-link" href="#items-heading">
        Перейти к составу заявки
      </a>

      <PortalHeader
        orderNumber={snapshot.orderNumber}
        stageId={stageId}
        onStageChange={setStageId}
      />

      <main id="main-content" className="portal-main">
        <section className="order-hero" aria-labelledby="order-title">
          <div className="order-hero__top">
            <div className="order-hero__heading">
              <span className="eyebrow">Заявка на поставку</span>
              <h1 id="order-title" className="order-hero__title">
                Заявка №{snapshot.orderNumber}
              </h1>
            </div>

            <div className="order-hero__badges" aria-label="Сводка статусов">
              <span className="summary-chip summary-chip--stage">
                <span className="summary-chip__label">Обработка</span>
                <strong>{snapshot.stage.label}</strong>
              </span>
              <span className="summary-chip summary-chip--payment">
                <span className="summary-chip__label">Оплата</span>
                <strong>{snapshot.stage.paymentLabel}</strong>
              </span>
            </div>
          </div>

          <PayerDetails payer={snapshot.payer} />
        </section>

        <div className="overview-grid">
          <OrderStages
            stage={snapshot.stage}
            stageIndex={snapshot.stageIndex}
            summary={snapshot.summary}
            items={snapshot.items}
          />
          <InvoiceCard
            stage={snapshot.stage}
            summary={snapshot.summary}
            totalCount={snapshot.items.length}
            shippingSummary={snapshot.shippingSummary}
            invoice={snapshot.invoice}
          />
        </div>

        <Items
          key={stageId}
          items={snapshot.items}
          summary={snapshot.summary}
        />
      </main>

      <footer className="portal-footer">
        <div className="portal-footer__inner">
          <p>
            Демонстрационный кабинет покупателя · статические данные без бэкенда
            и платёжных операций.
          </p>
          <p className="portal-footer__meta">
            Заявка №{snapshot.orderNumber} · {snapshot.payer.name}
          </p>
        </div>
      </footer>
    </div>
  );
}
