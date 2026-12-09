"use client";

import { useSyncExternalStore } from "react";

// Sonido opcional con WebAudio (sin archivos ni dependencias). Apagado por defecto; se recuerda en localStorage.
const CLAVE = "finstreak-sonido";
const oyentes = new Set<() => void>();
let ctx: AudioContext | null = null;

function leer(): boolean {
  try {
    return localStorage.getItem(CLAVE) === "1";
  } catch {
    return false;
  }
}

function suscribir(cb: () => void) {
  oyentes.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    oyentes.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export function useSonido(): [boolean, () => void] {
  const activo = useSyncExternalStore(suscribir, leer, () => false);
  const alternar = () => {
    try {
      localStorage.setItem(CLAVE, activo ? "0" : "1");
    } catch {
      /* sin almacenamiento: no se recuerda */
    }
    oyentes.forEach((f) => f());
  };
  return [activo, alternar];
}

function tono(freq: number, inicio: number, dur: number) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "sine";
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, ctx.currentTime + inicio);
  g.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + inicio + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + inicio + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + inicio);
  o.stop(ctx.currentTime + inicio + dur + 0.05);
}

export function sonar(tipo: "ok" | "mal" | "fin") {
  if (!leer()) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    if (tipo === "ok") { tono(660, 0, 0.12); tono(880, 0.1, 0.16); }
    else if (tipo === "mal") { tono(220, 0, 0.22); }
    else { tono(523, 0, 0.12); tono(659, 0.12, 0.12); tono(784, 0.24, 0.24); }
  } catch {
    /* el navegador no permite audio: se ignora */
  }
}

export function vibrar(ms: number) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* no disponible */
  }
}
