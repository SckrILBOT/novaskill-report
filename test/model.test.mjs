import test from "node:test";
import assert from "node:assert/strict";
import { staffing, growth, months, minimum } from "../src/model.ts";

test("Динамика в отчёте", () => {
  const [a, b, c] = months;
  assert.deepEqual(
    ["warm", "hot"].map((k) => [
      growth(a[k], b[k]),
      growth(b[k], c[k]),
      growth(a[k], c[k]),
    ]),
    [
      [38, 39, 91],
      [56, 29, 100],
    ],
  );
});
test("Суточная потребность и целые смены", () => {
  assert.equal(minimum, 7);
  assert.deepEqual(staffing(7, 5), {
    capacity: 49,
    gap: 1,
    status: "Баланс",
    hours: "6 ч 51 мин",
    load: 98,
    weekly: 49,
    base: 10,
    extra: 2,
    total: 12,
  });
  assert.equal(staffing(7, 6).total, 11);
  assert.equal(staffing(5, 5).gap, -13);
  assert.equal(staffing(9, 5).gap, 15);
});
test("Покрытие выходов и округление резерва для всех 30 сценариев", () => {
  for (let n = 1; n <= 15; n++)
    for (const shifts of [5, 6]) {
      const s = staffing(n, shifts);
      assert.equal(s.status, n < 7 ? "Дефицит" : n === 7 ? "Баланс" : "Резерв");
      assert.ok(s.base * shifts >= n * 7 && (s.base - 1) * shifts < n * 7);
      assert.equal(s.total, Math.ceil(s.base * 1.2));
      assert.equal(s.load, Math.round((100 * (48 / n)) / 7));
    }
});
