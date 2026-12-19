import { test } from "node:test";
import assert from "node:assert/strict";
import { calcularInsignias, mejorRacha, NIVELES } from "../src/lib/insignias.ts";

const TODOS = ["m01", "m02", "m03", "m04", "m05", "m06", "m07", "m08", "m09", "m10", "m11", "m15", "m16", "m17", "m18", "m12", "m13", "m14"];

test("los ids de módulo de la escalera existen en el curso", () => {
  for (const n of NIVELES) for (const id of n.modulos ?? []) assert.ok(TODOS.includes(id), id);
});

test("sin nada: ninguna insignia, la siguiente es bronce", () => {
  const e = calcularInsignias({ modulosCompletos: [], todosLosModulos: TODOS, lecciones: 0, mejorRacha: 0 });
  assert.equal(e.actual, null);
  assert.equal(e.siguiente?.id, "bronce");
  assert.deepEqual([e.siguiente?.hecho, e.siguiente?.total], [0, 5]);
});

test("bronce al terminar los 5 básicos; plata con progreso parcial", () => {
  const e = calcularInsignias({ modulosCompletos: ["m01", "m02", "m03", "m04", "m05", "m06", "m08"], todosLosModulos: TODOS, lecciones: 60, mejorRacha: 8 });
  assert.equal(e.actual?.id, "bronce");
  assert.equal(e.siguiente?.id, "plata");
  assert.deepEqual([e.siguiente?.hecho, e.siguiente?.total], [2, 5]);
  const c = Object.fromEntries(e.constancia.map((x) => [x.id, x.ganada]));
  assert.deepEqual(c, { "racha-7": true, "racha-30": false, "racha-100": false, "lecciones-50": true, "lecciones-100": false, "lecciones-250": false });
});

test("oro sin plata: cada nivel se gana por sus módulos; diamante exige todo", () => {
  const e = calcularInsignias({ modulosCompletos: ["m11", "m15", "m16", "m17", "m18"], todosLosModulos: TODOS, lecciones: 0, mejorRacha: 0 });
  assert.equal(e.niveles.find((n) => n.id === "oro")?.ganada, true);
  assert.equal(e.niveles.find((n) => n.id === "diamante")?.ganada, false);
  const todo = calcularInsignias({ modulosCompletos: TODOS, todosLosModulos: TODOS, lecciones: 437, mejorRacha: 0 });
  assert.equal(todo.actual?.id, "diamante");
  assert.equal(todo.siguiente, null);
});

test("mejorRacha: tramo más largo, con repetidos, desorden y cambio de mes", () => {
  assert.equal(mejorRacha([]), 0);
  assert.equal(mejorRacha(["2026-12-01", "2026-12-03"]), 1);
  assert.equal(mejorRacha(["2026-12-31", "2027-01-01", "2026-12-30", "2026-12-30", "2027-01-03"]), 3);
  assert.equal(mejorRacha(["2026-02-28", "2026-03-01"]), 2);
  assert.equal(mejorRacha(["2026-12-01"], 9), 9); // la racha guardada manda si es mayor
});
