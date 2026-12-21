import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Layers, Download, Check } from "lucide-react";
import order from "./order.json";
import { summarize, stages } from "./entities/order";
import { Items, money } from "./widgets/Items";
import "./styles.css";
const payer = order.payer;
function App() {
  const [index, setIndex] = useState(1);
  const stage = stages[index];
  const items = index
    ? order.items
    : order.items.map((i) => ({
        ...i,
        status: "pending",
        supplierName: null,
        supplierSku: null,
        shippingEta: null,
        unitPriceKopecks: null,
        lineTotalKopecks: null,
      }));
  const { matched, total } = summarize(items);
  return (
    <>
      <header>
        <div>
          <Layers /> Снабжение
        </div>
        <label>
          Демо{" "}
          <select
            value={index}
            onChange={(e) => setIndex(Number(e.target.value))}
          >
            {stages.map((s, i) => (
              <option value={i} key={s.label}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </header>
      <main>
        <h1>Заявка №{order.number}</h1>
        <details>
          <summary>Плательщик · {payer.name}</summary>ИНН {payer.inn} · КПП{" "}
          {payer.kpp}
          <br />
          {payer.address} · {payer.email}
        </details>
        <div className="overview" aria-live="polite">
          <div className="status">
            <ol>
              {stages.map((s, i) => (
                <li
                  key={s.label}
                  aria-current={i === index ? "step" : undefined}
                  className={i <= index ? "active" : ""}
                >
                  {i < index ? <Check size={16} /> : <i />}
                  {s.label}
                </li>
              ))}
            </ol>
            <h2>{stage.title}</h2>
            <p>{stage.hint}</p>
            <strong>
              Подобрано {matched} из {items.length}
            </strong>
            <progress
              value={matched}
              max={items.length}
              aria-label="Подобрано"
            />
          </div>
          <aside>
            {index > 0 ? (
              <>
                <div>Счёт {order.invoice.number} · Не оплачен</div>
                <b>{money(total)}</b>За {matched} позиций. После подбора
                последней сумма может измениться.
                <a download={order.invoice.filename} href={order.invoice.url}>
                  <Download size={18} />
                  Скачать счёт · PDF
                </a>
              </>
            ) : (
              <h2>Счёт ещё не выставлен</h2>
            )}
            <small>Учебная заявка · Не оплачивайте счёт</small>
          </aside>
        </div>
        <Items items={items} key={index} />
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
