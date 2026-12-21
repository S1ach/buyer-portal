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
  readonly query: string;
  readonly status: ItemFilterStatus;
  readonly onQueryChange: (query: string) => void;
  readonly onStatusChange: (status: ItemFilterStatus) => void;
  readonly onResetFilters: () => void;
}

export function Items({
  items,
  summary,
  query,
  status,
  onQueryChange,
  onStatusChange,
  onResetFilters,
}: ItemsProps) {
  const filtered = filterOrderItems(items, { query, status });
  const isFiltered = query.trim().length > 0 || status !== "all";

  const filterOptions: readonly {
    id: ItemFilterStatus;
    label: string;
    count: number;
  }[] = [
    { id: "all", label: "Все", count: items.length },
    { id: "matched", label: "Подобраны", count: summary.matched },
    { id: "pending", label: "Ожидают", count: summary.pending },
  ];

  return (
    <section className="items-section" aria-labelledby="items-heading">
      <div className="items-header">
        <div className="items-header__title-group">
          <h2 id="items-heading" className="items-header__title">
            Состав заявки
          </h2>
          <span
            className={isFiltered ? "items-header__count" : "sr-only"}
            aria-live="polite"
          >
            Показано {filtered.length} из {items.length}
          </span>
        </div>
        <p className="items-header__hint">
          Фильтры не меняют итоговую сумму счёта
        </p>
      </div>

      <div className="items-toolbar">
        <label className="search-field">
          <Search
            size={15}
            aria-hidden="true"
            className="search-field__icon"
          />
          <input
            type="search"
            className="search-field__input"
            aria-label="Поиск по названию, предложению или артикулу"
            placeholder="Поиск по названию или артикулу"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
          />
          {query && (
            <button
              type="button"
              className="search-field__clear"
              aria-label="Очистить поиск"
              onClick={() => onQueryChange("")}
            >
              <X size={13} aria-hidden="true" />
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
              onClick={() => onStatusChange(option.id)}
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
            onClick={onResetFilters}
          >
            <RotateCcw size={13} aria-hidden="true" />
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
          <p className="empty-state__title">Ничего не найдено</p>
          <p className="empty-state__text">
            Попробуйте изменить запрос или сбросить фильтр.
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={onResetFilters}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Сбросить фильтры</span>
          </button>
        </div>
      )}
    </section>
  );
}
