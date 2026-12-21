import { useState } from "react";
import { RotateCcw, Search, X } from "lucide-react";
import {
  filterOrderItems,
  type Item,
  type ItemFilterStatus,
  type OrderSummary,
} from "../entities/order";
import { ItemsTable } from "./ItemsTable";
import { ItemsCards } from "./ItemsCards";

interface ItemsProps {
  readonly items: readonly Item[];
  readonly summary: OrderSummary;
}

export function Items({ items, summary }: ItemsProps) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ItemFilterStatus>("all");

  const filtered = filterOrderItems(items, { query, status });
  const isFiltered = query.trim().length > 0 || status !== "all";

  const filterOptions: readonly {
    id: ItemFilterStatus;
    label: string;
    count: number;
  }[] = [
    { id: "all", label: "Все", count: items.length },
    { id: "matched", label: "Подобраны", count: summary.matched },
    { id: "pending", label: "Ожидают подбора", count: summary.pending },
  ];

  function resetFilters() {
    setQuery("");
    setStatus("all");
  }

  return (
    <section className="items-section" aria-labelledby="items-heading">
      <div className="items-header">
        <div className="items-header__title-group">
          <h2 id="items-heading" className="items-header__title">
            Состав заявки
          </h2>
          <span className="items-header__count" aria-live="polite">
            Показано {filtered.length} из {items.length}
          </span>
        </div>
        <p className="items-header__hint">
          Фильтры меняют только отображение списка и не влияют на сумму счёта.
        </p>
      </div>

      <div className="items-toolbar">
        <label className="search-field">
          <Search
            size={16}
            aria-hidden="true"
            className="search-field__icon"
          />
          <input
            type="search"
            className="search-field__input"
            aria-label="Поиск по наименованию, предложению или артикулу"
            placeholder="Поиск по названию или артикулу"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button
              type="button"
              className="search-field__clear"
              aria-label="Очистить поиск"
              onClick={() => setQuery("")}
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </label>

        <div
          className="filter-group"
          role="group"
          aria-label="Фильтр позиций по статусу"
        >
          {filterOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              className="filter-pill"
              aria-pressed={status === option.id}
              onClick={() => setStatus(option.id)}
            >
              <span>{option.label}</span>
              <span className="filter-pill__count">{option.count}</span>
            </button>
          ))}
        </div>

        {isFiltered && (
          <button
            type="button"
            className="btn-secondary btn-reset"
            onClick={resetFilters}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Сбросить</span>
          </button>
        )}
      </div>

      {filtered.length > 0 ? (
        <>
          <ItemsTable
            items={filtered}
            summary={summary}
            totalCount={items.length}
            isFiltered={isFiltered}
          />
          <ItemsCards
            items={filtered}
            summary={summary}
            totalCount={items.length}
            isFiltered={isFiltered}
          />
        </>
      ) : (
        <div className="empty-state" role="status">
          <p className="empty-state__title">По текущим условиям позиций нет</p>
          <p className="empty-state__text">
            Попробуйте изменить поисковый запрос или переключить фильтр
            статуса.
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={resetFilters}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Сбросить фильтры</span>
          </button>
        </div>
      )}
    </section>
  );
}
