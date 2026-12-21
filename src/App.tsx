import { useEffect, useState } from "react";
import orderData from "./order.json";
import {
  buildOrderSnapshot,
  parseStageFromSearch,
  type ItemFilterStatus,
  type StageId,
} from "./entities/order";
import { PortalHeader } from "./components/PortalHeader";
import { PayerDetails } from "./components/PayerDetails";
import { OrderStages } from "./components/OrderStages";
import { InvoiceCard } from "./components/InvoiceCard";
import { Items } from "./widgets/Items";

export function App() {
  const [stageId, setStageId] = useState<StageId>(() =>
    parseStageFromSearch(window.location.search),
  );
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ItemFilterStatus>("all");

  useEffect(() => {
    function handlePopState() {
      setStageId(parseStageFromSearch(window.location.search));
      setQuery("");
      setStatusFilter("all");
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const snapshot = buildOrderSnapshot(orderData, stageId);

  function handleResetFilters() {
    setQuery("");
    setStatusFilter("all");
  }

  function handleShowPending() {
    setQuery("");
    setStatusFilter("pending");
    const target = document.getElementById("items-heading");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="portal-shell">
      <a className="skip-link" href="#items-heading">
        Перейти к составу заявки
      </a>

      <PortalHeader />

      <main id="main-content" className="portal-main">
        <section className="order-hero" aria-labelledby="order-title">
          <h1 id="order-title" className="order-hero__title">
            Заявка №{snapshot.orderNumber}
          </h1>
          <PayerDetails payer={snapshot.payer} />
        </section>

        <div className="overview-grid">
          <OrderStages
            stage={snapshot.stage}
            stageIndex={snapshot.stageIndex}
            summary={snapshot.summary}
            items={snapshot.items}
            onShowPending={handleShowPending}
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
          items={snapshot.items}
          summary={snapshot.summary}
          query={query}
          status={statusFilter}
          onQueryChange={setQuery}
          onStatusChange={setStatusFilter}
          onResetFilters={handleResetFilters}
        />
      </main>

      <footer className="portal-footer">
        <div className="portal-footer__inner">
          <span>Снабжение · Кабинет покупателя</span>
          <span>
            Заявка №{snapshot.orderNumber} · {snapshot.payer.name}
          </span>
        </div>
      </footer>
    </div>
  );
}
