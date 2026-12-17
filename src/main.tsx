import { createRoot } from "react-dom/client";
import { useState, type ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./style.css";
import mark from "../mark.svg";
import { Team } from "./Team";
import { Digits, useSectionMotion } from "./Motion";
import {
  months,
  funnels,
  growth,
  minimum,
  staffing,
  demand,
  productive,
  reservePct,
} from "./model.ts";

function Label({ children }: { children: ReactNode }) {
  return <div className="label">{children}</div>;
}
function Arrow({ up = false }: { up?: boolean }) {
  return (
    <svg
      className={up ? "arrow up" : "arrow"}
      aria-hidden="true"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M12 2V21M4 13L12 21L20 13" />
    </svg>
  );
}
function Stats({ items }: { items: [ReactNode, string][] }) {
  return (
    <dl className="stats">
      {items.map(([value, name]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
function Choice({
  labels,
  value,
  onChange,
  name,
  underline = false,
}: {
  labels: string[];
  value: number;
  onChange: (i: number) => void;
  name: string;
  underline?: boolean;
}) {
  return (
    <div
      className={underline ? "choice underline" : "choice"}
      role="group"
      aria-label={name}
    >
      <span
        style={{
          width: 100 / labels.length + "%",
          transform: "translateX(" + value * 100 + "%)",
        }}
      />
      {labels.map((l, i) => (
        <button key={l} aria-pressed={i === value} onClick={() => onChange(i)}>
          {l}
        </button>
      ))}
    </div>
  );
}

function Cover() {
  return (
    <section className="cover" aria-labelledby="headline">
      <div className="wrap">
        <header>
          <span className="logo">
            <img src={mark} alt="" />
            NovaSkill
          </span>
          <nav aria-label="Разделы отчёта">
            <a href="#flow">Динамика</a>
            <a href="#funnel">Воронка</a>
            <a href="#team">
              Расчёт штата <Arrow />
            </a>
          </nav>
        </header>
        <div className="hero">
          <div className="intro">
            <Label>Отчёт по продажам / Июнь — август 2026</Label>
            <h1 id="headline">
              Стоит ли создавать
              <br /> свой отдел
              <br /> продаж?
            </h1>
            <p>
              <strong>Да, начнём с пилота.</strong> 64% контактов поступают
              вечером. Передадим часть обращений своей команде и сохраним
              подрядчика для пиковых запусков.
            </p>
            <a href="#decision" className="cta">
              Показать рекомендацию <Arrow />
            </a>
          </div>
          <figure>
            <Team />
            <figcaption>
              <div className="caption">Штат при полном переходе · 5/2</div>
              <strong>12 менеджеров</strong>
              <div className="legend">
                <span>10 основных</span>
                <span>2 в резерве (+20%)</span>
              </div>
            </figcaption>
          </figure>
        </div>
        <Stats
          items={[
            [
              `+${growth(months[0].warm, months[2].warm)}%`,
              "Рост тёплых контактов с июня по август",
            ],
            ["8 ч 40 мин", "Медиана первого касания"],
            [minimum, "Минимум менеджеров в смене"],
          ]}
        />
      </div>
    </section>
  );
}

function Flow() {
  const [index, select] = useState(2);
  const [hideTip, setHideTip] = useState(false);
  const m = months[index];
  return (
    <section id="flow" className="paper section">
      <div className="wrap">
        <Label>01 / Динамика обращений</Label>
        <h2>С июня по август горячих заявок в день стало вдвое больше</h2>
        <div
          className="flowBody"
          onKeyDown={(e) => {
            if (e.key === "Escape") setHideTip(true);
          }}
        >
          <Choice
            name="Месяц"
            labels={months.map((m) => m.title)}
            value={index}
            onChange={select}
          />
          <div className="plots">
            {(["warm", "hot"] as const).map((type) => {
              const title =
                type === "warm" ? "Новые тёплые контакты" : "Горячие заявки";
              const max = type === "warm" ? 200 : 20;
              return (
                <div className="plot" key={type}>
                  <div className="reading">
                    <h3>{title} в день</h3>
                    <div aria-live="polite" aria-atomic="true">
                      <Digits value={m[type]} />
                      {index > 0 ? (
                        <span>
                          +{growth(months[index - 1][type], m[type])}% к{" "}
                          {index === 2 ? "июлю" : "июню"}
                        </span>
                      ) : (
                        <span>Начало наблюдения</span>
                      )}
                    </div>
                  </div>
                  <p className="trend">
                    Июнь — август{" "}
                    <strong>
                      {months[0][type]} → {months[2][type]}
                    </strong>
                    <strong>
                      +{growth(months[0][type], months[2][type])}%
                    </strong>
                  </p>
                  <div className="bars" role="group" aria-label={title}>
                    <div className="axis">
                      <span>{max}</span>
                      <span>{max / 2}</span>
                      <span>0</span>
                    </div>
                    {months.map((month, i) => (
                      <button
                        key={i}
                        aria-pressed={index === i}
                        onClick={() => select(i)}
                        onPointerEnter={() => setHideTip(false)}
                        onFocus={() => setHideTip(false)}
                        aria-label={`${title}, ${month.title} — ${month[type]}`}
                      >
                        <span
                          className="bar"
                          style={{ height: (month[type] / max) * 100 + "%" }}
                        >
                          <b>{month[type]}</b>
                          {!hideTip && (
                            <span className="barTip" aria-hidden="true">
                              {month.title} · {month[type]} в день
                              <span>
                                {i === 0
                                  ? "Начало наблюдения"
                                  : `+${growth(months[i - 1][type], month[type])}% к ${i === 1 ? "июню" : "июлю"}`}
                              </span>
                            </span>
                          )}
                        </span>
                        <span className="month">{month.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="ratio">
            На одну горячую заявку в {["июне", "июле", "августе"][index]}{" "}
            приходилось около{" "}
            <strong>
              {(m.warm / m.hot).toLocaleString("ru-RU", {
                maximumFractionDigits: 1,
              })}{" "}
              тёплого контакта
            </strong>
            .
          </p>
        </div>
        <div className="peak">
          <h3>В дни запуска</h3>
          <p>
            Пик обычно длится <strong>два дня</strong>. В среднем поступает{" "}
            <strong>420</strong> новых контактов в день, максимум —{" "}
            <strong>690</strong>. Рекорд по горячим заявкам за день —{" "}
            <strong>86</strong>.
          </p>
        </div>
      </div>
    </section>
  );
}

function Service() {
  return (
    <section className="section service">
      <div className="wrap">
        <Label>02 / Нагрузка и скорость ответа</Label>
        <h2>64% контактов поступают вечером, с 18:30 до 22:30</h2>
        <div className="split">
          <div className="timing">
            <h3>Когда приходят обращения</h3>
            <div className="strip">
              <span>64%</span>
              <span>36%</span>
            </div>
            <div className="between">
              <span>Вечернее окно</span>
              <span>Остальное время</span>
            </div>
            <p>
              На <strong>65% входящих сообщений</strong> сначала отвечает только
              автоматика. Менеджер подключается позже или не подключается вовсе.
            </p>
          </div>
          <div className="response">
            <h3>Скорость ответа за весь период</h3>
            <div>
              <b>8 ч 40 мин</b>
              <span>Медиана первого касания</span>
            </div>
            <div>
              <b>6%</b>
              <span>Получили ответ за 15 минут</span>
            </div>
            <div>
              <b>34%</b>
              <span>Получили ответ за 3 рабочих часа</span>
            </div>
          </div>
        </div>
        <div className="review">
          <Stats
            items={[
              [12, "Менеджеров у подрядчика"],
              ["9,2", "В среднем в смене у подрядчика"],
              [minimum, "Минимум в своей смене по расчёту"],
            ]}
          />
          <p>
            Семь человек покрывают суточный объём работы. В пилоте проверим,
            сколько менеджеров нужно именно вечером и как быстро они
            подключаются к диалогу.
          </p>
        </div>
        <details>
          <summary>
            <span>Активность менеджера за день</span>
          </summary>
          <div className="activityBody">
            <Stats
              items={[
                [96, "Попыток звонка"],
                [118, "Сообщений"],
                ["128 мин", "На телефоне, включая гудки"],
                ["6,2 ч", "Зафиксированной активности"],
              ]}
            />
          </div>
        </details>
      </div>
    </section>
  );
}

const stages = [
  "Входящий поток",
  "Начали диалог",
  "Оформили заказ или внесли деньги",
  "Полностью оплатили за 14 дней",
];
function Funnel() {
  const [type, choose] = useState(1);
  const values = funnels[type];
  return (
    <section id="funnel" className="paper section">
      <div className="wrap">
        <Label>03 / Воронка продаж</Label>
        <h2 aria-live="polite">
          {type ? "43 из 100 горячих заявок" : "7 из 100 тёплых контактов"}{" "}
          доходят до полной оплаты за 14 дней
        </h2>
        <Choice
          name="Тип обращений"
          labels={["Тёплые контакты", "Горячие заявки"]}
          value={type}
          onChange={choose}
          underline
        />
        <div className="funnelRows">
          {values.map((v, i) => (
            <div className="stage" key={i}>
              <div
                className="shape"
                aria-hidden="true"
                style={{
                  clipPath: `polygon(${(100 - v) / 2}% 0,${(100 + v) / 2}% 0,${(100 + v) / 2}% 68%, ${(100 + (values[i + 1] ?? v)) / 2}% 100%, ${(100 - (values[i + 1] ?? v)) / 2}% 100%, ${(100 - v) / 2}% 68%)`,
                }}
              />
              <div className="stepName">
                <b key={v}>{v}%</b>
                <span>{stages[i]}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="comparison">
          <Stats
            items={[
              [funnels[1][3] + "%", "Горячие заявки"],
              [funnels[0][3] + "%", "Тёплые контакты"],
            ]}
          />
          <p>
            <strong>Доля полных оплат у горячих заявок в 6,1 раза выше.</strong>{" "}
            Разница в конверсии составляет 36 процентных пунктов. В пилоте дадим
            горячим заявкам приоритет.
          </p>
        </div>
      </div>
    </section>
  );
}

function Calculator() {
  const [n, setN] = useState(minimum);
  const [schedule, setSchedule] = useState(0);
  const [dragging, setDragging] = useState(false);
  const shifts = 5 + schedule;
  const s = staffing(n, shifts);
  function reset() {
    setN(minimum);
    setSchedule(0);
  }
  const delta = Math.abs(minimum - n);
  const people = delta >= 2 && delta <= 4 ? "человека" : "человек";
  const note =
    n < minimum
      ? `Не хватает ${-s.gap} ч в день. Нужно ещё ${delta} ${people}.`
      : n === minimum
        ? `Доступно ${s.capacity} ч при потребности ${demand} ч.`
        : `Сверх минимума — ${delta} ${people}. Запас — ${s.gap} ч в день.`;
  return (
    <section id="team" className="dark section">
      <div className="wrap">
        <Label>04 / Калькулятор штата</Label>
        <h2>Сколько менеджеров нужно в смене?</h2>
        <p className="assumptions">
          48 человеко-часов в день <i /> 7 полезных часов за смену <i /> Отдел
          работает ежедневно
        </p>
        <div className="calculator">
          <div className="controls">
            <h3>
              <label htmlFor="count">Менеджеров в смене</label>
            </h3>
            <div className="counter">
              <button
                aria-label="Уменьшить смену"
                disabled={n === 1}
                onClick={() => setN(n - 1)}
              >
                −
              </button>
              <b>{n}</b>
              <button
                aria-label="Увеличить смену"
                disabled={n === 15}
                onClick={() => setN(n + 1)}
              >
                +
              </button>
            </div>
            <div className="slider">
              <div className="ticks" aria-hidden="true">
                <span style={{ width: ((n - 1) * 100) / 14 + "%" }} />
                {Array.from({ length: 15 }, (_, i) => (
                  <i key={i} className={i < n ? "passed" : ""} />
                ))}
              </div>
              <input
                type="range"
                min="1"
                max="15"
                step="1"
                id="count"
                value={n}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setDragging(true);
                }}
                onLostPointerCapture={() => setDragging(false)}
                onChange={(e) => setN(+e.target.value)}
              />
              <div className="scale">
                <span>1</span>
                <span>
                  7<small>Расчётный минимум</small>
                </span>
                <span>15</span>
              </div>
            </div>
          </div>
          <Team count={n} />
          <div
            className={"status " + (n < minimum ? "shortage" : "")}
            aria-live="polite"
            aria-atomic="true"
          >
            <strong>{s.status}</strong>
            <p>{note}</p>
            <span className="compactTotal" aria-hidden="true">
              Штат при {schedule ? "6/1" : "5/2"} — {s.total} чел.
            </span>
          </div>
        </div>
        <Stats
          items={[
            [s.hours, "Требуется на менеджера"],
            [s.load + "%", "Загрузка смены"],
            [s.capacity + " ч", "Доступно за день"],
          ]}
        />
        <div className="weekly">
          <h3>Штат на неделю</h3>
          <div>
            <span>График работы</span>
            <Choice
              name="График работы"
              value={schedule}
              labels={["5/2", "6/1"]}
              onChange={setSchedule}
            />
          </div>
        </div>
        <div className="equation" aria-live="polite" aria-atomic="true">
          <div>
            <Digits value={s.base} instant={dragging} />
            Основной штат
          </div>
          <span>+</span>
          <div>
            <Digits value={s.extra} instant={dragging} />
            Резерв {reservePct}%
          </div>
          <span>=</span>
          <div>
            <Digits value={s.total} instant={dragging} />
            Всего менеджеров
          </div>
        </div>
        <p className={n < minimum ? "explain warning" : "explain"}>
          {n < minimum
            ? "При такой смене дневной объём работы не покрыт. "
            : ""}
          Резерв 20% — допущение для отпусков и болезней. На пиках помогает
          подрядчик.
        </p>
        <div className="actions">
          <details>
            <summary>Как считали</summary>
            <ol>
              <li>
                Минимум в день — {demand} ч / {productive} ч ≈ 6,86. Округляем
                до {minimum} человек.
              </li>
              <li>
                Выходы за неделю в выбранном сценарии — {n} × 7 = {s.weekly}.
              </li>
              <li>
                График {schedule ? "6/1" : "5/2"} даёт {shifts} смен на человека
                в неделю. Делим {s.weekly} на {shifts} и округляем вверх.
                Основной штат — {s.base}.
              </li>
              <li>
                Резерв — {reservePct}% от {s.base} с округлением вверх. Итого{" "}
                {s.base} + {s.extra} = {s.total}.
              </li>
            </ol>
            <p>
              Считаем целые смены при одинаковой нагрузке каждый день. Если
              взять на одного человека меньше, выходов за неделю не хватит.
              Получится {s.base - 1} × {shifts} = {(s.base - 1) * shifts} вместо{" "}
              {s.weekly}.
            </p>
            <p>
              48 часов работы и 7 полезных часов за смену заданы для модели.
              Фактические 6,2 часа активности подрядчика измеряют другой
              показатель. Достаточность вечернего покрытия проверим в пилоте.
            </p>
          </details>
          <button
            className="reset"
            disabled={n === minimum && !schedule}
            onClick={reset}
          >
            Сбросить параметры <span aria-hidden="true">↺</span>
          </button>
        </div>
      </div>
    </section>
  );
}

function Decision() {
  return (
    <section className="section decision" id="decision">
      <div className="wrap">
        <Label>05 / Рекомендация</Label>
        <h2>Начать с вечерних смен. Расширять отдел по результатам пилота.</h2>
        <Stats
          items={[
            [minimum, "Минимум в смене на весь поток"],
            ["10 + 2", "Основной штат и резерв при 5/2"],
            ["18:30–22:30", "Время пилота"],
          ]}
        />
        <ol>
          <li>
            <h3>Запустить пилот</h3>
            <p>
              С 18:30 до 22:30 передать своей команде часть обращений, начиная с
              горячих заявок. Сопоставимую часть потока оставить подрядчику.
            </p>
          </li>
          <li>
            <h3>Сравнить результаты</h3>
            <p>
              При сходной нагрузке сравнить затраты, медиану первого касания и
              долю ответов за 15 минут и за 3 рабочих часа. Через 14 дней
              сверить долю полных оплат по каждой группе.
            </p>
          </li>
          <li>
            <h3>Решить, расширять ли отдел</h3>
            <p>
              Если команда отвечает быстрее, конверсия не падает и расходы в
              пределах бюджета, довести штат до 12 человек при графике 5/2. Из
              них 2 в резерве. На пиках сохранить подрядчика.
            </p>
          </li>
        </ol>
        <a className="cta" href="#team">
          Проверить расчёт <Arrow up />
        </a>
        <footer>
          <strong>NovaSkill</strong>
          <span>
            Июнь — август 2026 · Учебные данные CRM, телефонии и платформы курса
          </span>
        </footer>
      </div>
    </section>
  );
}
function Report() {
  useSectionMotion();
  return (
    <main>
      <Cover />
      <Flow />
      <Service />
      <Funnel />
      <Calculator />
      <Decision />
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Report />);
