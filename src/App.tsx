import { useEffect, useRef, useState } from "react";
import orderData from "./order.json";
import {
  buildOrderSnapshot,
  parseStageFromSearch,
  type ApprovalDecision,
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
  const [approvalDecision, setApprovalDecision] =
    useState<ApprovalDecision | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ItemFilterStatus>("all");
  const [highlightedItemId, setHighlightedItemId] = useState<number | null>(
    null,
  );
  const highlightTimerRef = useRef<number | null>(null);

  useEffect(() => {
    function handlePopState() {
      setStageId(parseStageFromSearch(window.location.search));
      setApprovalDecision(null);
      setQuery("");
      setStatusFilter("all");
      setHighlightedItemId(null);
    }
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const snapshot = buildOrderSnapshot(
    orderData,
    stageId,
    stageId === "approval" ? approvalDecision : null,
  );

  function handleResetFilters() {
    setQuery("");
    setStatusFilter("all");
    setHighlightedItemId(null);
  }

  function handleShowPending() {
    setQuery("");
    setStatusFilter("pending");

    const pendingItem = snapshot.items.find(
      (item) => item.status === "pending",
    );
    if (pendingItem) {
      setHighlightedItemId(pendingItem.id);
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
      highlightTimerRef.current = window.setTimeout(() => {
        setHighlightedItemId(null);
        highlightTimerRef.current = null;
      }, 2000);
    }

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = document.getElementById("items-heading");
    target?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
    target?.focus({ preventScroll: true });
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
            approval={snapshot.approval}
            onSelectApproval={setApprovalDecision}
            onResetApproval={() => setApprovalDecision(null)}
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
          stage={snapshot.stage}
          query={query}
          status={statusFilter}
          highlightedItemId={highlightedItemId}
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
