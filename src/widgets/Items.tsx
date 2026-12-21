import { useState } from "react";
import type { Item } from "../entities/order";
import { Search } from "lucide-react";
const rub = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  minimumFractionDigits: 0,
});
export const money = (v: number | null) =>
  v === null ? "—" : rub.format(v / 100);
export function Items({ items }: { items: Item[] }) {
  const [query, setQuery] = useState("");
  const [pending, setPending] = useState(false);
  const filtered = items.filter(
    (i) =>
      (!pending || i.status === "pending") &&
      [i.clientName, i.supplierName, i.supplierSku]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <section>
      <div className="tools">
        <h2>
          Позиции <small>{filtered.length}</small>
        </h2>
        <label className="search">
          <Search size={16} />
          <input
            aria-label="Поиск по названию или артикулу"
            placeholder="Название или артикул"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <button aria-pressed={pending} onClick={() => setPending(!pending)}>
          Ожидают подбора
        </button>
      </div>
      <div className="list">
        <div className="row cap">
          <span>В заявке</span>
          <span>Предложение поставщика</span>
          <span>Кол-во</span>
          <span>Цена</span>
          <span>Сумма</span>
        </div>
        {filtered.map((i) => (
          <article key={i.id} className="row">
            <div>
              <small className="mobile">В заявке</small>
              {i.clientName}
            </div>
            <div>
              <small className="mobile">Предложение</small>
              {i.supplierName ? (
                <>
                  <strong>{i.supplierName}</strong>
                  <small>{i.supplierSku}</small>
                  <small>
                    Отгрузка через {i.shippingEta?.replace("-", "–")}
                  </small>
                </>
              ) : (
                <mark>Ожидает подбора</mark>
              )}
            </div>
            {[
              i.quantity + " " + i.unit,
              money(i.unitPriceKopecks),
              money(i.lineTotalKopecks),
            ].map((s, k) => (
              <div key={k}>
                <small className="mobile">
                  {["Кол-во", "Цена", "Сумма"][k]}
                </small>
                {s}
              </div>
            ))}
          </article>
        ))}
        {!filtered.length && (
          <p>
            Ничего не найдено.{" "}
            <button
              onClick={() => {
                setQuery("");
                setPending(false);
              }}
            >
              Сбросить фильтры
            </button>
          </p>
        )}
      </div>
    </section>
  );
}
