// Ejecutar: node --test tests/  (Node 24 entiende TypeScript sin compilar)
import { test } from "node:test";
import assert from "node:assert/strict";
import { archivoIcs, debeAvisar, enlaceGoogleCalendar, hoyMadrid, rachaEnJuego, textoAviso } from "../src/lib/recordatorioRacha.ts";

test("hoyMadrid usa la fecha de Madrid, no la UTC", () => {
  // 23:30 UTC del 31/12 ya es 1 de enero en Madrid (UTC+1 en invierno).
  assert.equal(hoyMadrid(new Date("2026-12-31T23:30:00Z")), "2027-01-01");
  assert.equal(hoyMadrid(new Date("2026-12-31T22:30:00Z")), "2026-12-31");
});

test("debeAvisar solo si hoy no hubo actividad", () => {
  assert.equal(debeAvisar("2026-12-19", "2026-12-19"), false);
  assert.equal(debeAvisar("2026-12-18", "2026-12-19"), true);
  assert.equal(debeAvisar(null, "2026-12-19"), true);
});

test("rachaEnJuego: viva si la última actividad fue ayer", () => {
  assert.equal(rachaEnJuego("2026-12-18", 5, "2026-12-19"), true);
  assert.equal(rachaEnJuego("2026-12-17", 5, "2026-12-19"), false);
  assert.equal(rachaEnJuego("2026-12-18", 0, "2026-12-19"), false);
  assert.equal(rachaEnJuego("2026-12-31", 3, "2027-01-01"), true); // cambio de año
});

test("textoAviso", () => {
  assert.match(textoAviso(7, true).titulo, /racha de 7 días/);
  assert.match(textoAviso(1, true).titulo, /racha de 1 día /);
  assert.match(textoAviso(7, false).titulo, /Empieza una racha/);
});

test("calendario: evento diario a las 20:00 de Madrid", () => {
  const url = new URL(enlaceGoogleCalendar("2026-12-19", "https://finstreak-alpha.vercel.app"));
  assert.equal(url.searchParams.get("recur"), "RRULE:FREQ=DAILY");
  assert.equal(url.searchParams.get("dates"), "20261219T200000/20261219T201000");
  assert.equal(url.searchParams.get("ctz"), "Europe/Madrid");
  const ics = archivoIcs("2026-12-19", "https://x.app", 20, new Date("2026-12-19T10:00:00Z"));
  assert.match(ics, /DTSTART;TZID=Europe\/Madrid:20261219T200000\r\n/);
  assert.match(ics, /RRULE:FREQ=DAILY\r\n/);
  assert.match(ics, /DTSTAMP:20261219T100000Z\r\n/);
});
