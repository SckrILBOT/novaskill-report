export const months = [
  { title: "Июнь", short: "Июн", warm: 92, hot: 9 },
  { title: "Июль", short: "Июл", warm: 127, hot: 14 },
  { title: "Август", short: "Авг", warm: 176, hot: 18 },
];
export const funnels = [
  [100, 64, 18, 7],
  [100, 82, 61, 43],
];
export const demand = 48;
export const productive = 7;
export const minimum = Math.ceil(demand / productive);
export const reservePct = 20;

export function growth(previous: number, current: number) {
  return Math.round(((current - previous) / previous) * 100);
}

export function staffing(count: number, shifts: number) {
  const capacity = count * productive;
  const gap = capacity - demand;
  const status =
    count < minimum ? "Дефицит" : count === minimum ? "Баланс" : "Резерв";
  const minutes = Math.round((demand * 60) / count);
  const hours =
    Math.floor(minutes / 60) +
    " ч" +
    (minutes % 60 ? " " + (minutes % 60) + " мин" : "");
  const load = Math.round((100 * demand) / capacity);
  const weekly = count * 7;
  // Each day must be covered by whole shifts. Round before adding leave cover.
  const base = Math.ceil(weekly / shifts);
  const extra = Math.ceil((base * reservePct) / 100);
  return {
    capacity,
    gap,
    status,
    hours,
    load,
    weekly,
    base,
    extra,
    total: base + extra,
  };
}
