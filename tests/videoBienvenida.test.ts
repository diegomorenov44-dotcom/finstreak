// Ejecutar: node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { CLAVE_VIDEO, debeMostrar, elegirFuente } from "../src/lib/videoBienvenida.ts";

test("debeMostrar: la primera vez sí, después de marcarlo no", () => {
  assert.equal(debeMostrar(null), true);
  assert.equal(debeMostrar("1"), false);
  assert.equal(debeMostrar("basura"), true);
});

test("la marca usa una clave propia de localStorage", () => {
  assert.match(CLAVE_VIDEO, /^finstreak-/);
});

test("elegirFuente: vertical en móvil, horizontal en escritorio", () => {
  assert.equal(elegirFuente(390, 844).vertical, true);
  assert.equal(elegirFuente(1280, 800).vertical, false);
  assert.equal(elegirFuente(800, 1200).vertical, true); // tablet en vertical
  assert.match(elegirFuente(1280, 800).src, /horizontal\.mp4$/);
});
