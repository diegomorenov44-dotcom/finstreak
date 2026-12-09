// Contrato JSON de content/curso/. No cambiar sin avisar al agente de contenido.
export type Nivel = "basico" | "intermedio" | "avanzado";
export type TipoLeccion = "leccion" | "practica" | "reto" | "caso";
export type Acceso = "gratis" | "especial";
export type CalculadoraId =
  | "interes-compuesto"
  | "nomina-neta"
  | "cuota-hipoteca"
  | "fondo-emergencia"
  | "50-30-20";

export type Bloque =
  | { tipo: "texto"; md: string }
  | { tipo: "quiz"; pregunta: string; opciones: string[]; correcta: number; explicacion: string }
  | { tipo: "reto"; enunciado: string; accion: string }
  | { tipo: "calculadora"; id: CalculadoraId };

export interface Leccion {
  id: string;
  titulo: string;
  minutos: number;
  tipo: TipoLeccion;
  xp: number;
  bloques: Bloque[];
}

export interface Modulo {
  id: string;
  n: number;
  titulo: string;
  nivel: Nivel;
  horas: number;
  objetivos: string[];
  lecciones: Leccion[];
}

export interface IndiceModulo {
  id: string;
  n: number;
  titulo: string;
  nivel: Nivel;
  horas: number;
  archivo: string;
}

export interface Indice {
  id: string;
  titulo: string;
  horas_totales: number;
  /** Opcional. Si no está, es "gratis". "especial" queda reservado para cursos de pago futuros. */
  acceso?: Acceso;
  modulos: IndiceModulo[];
}

export interface Curso {
  indice: Indice;
  modulos: Modulo[];
}

export interface LeccionPlana extends Leccion {
  moduloId: string;
  moduloN: number;
  moduloTitulo: string;
}
