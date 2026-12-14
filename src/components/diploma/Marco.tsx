/** Fondo y ancho de las páginas del diploma. */
export default function Marco({ children }: { children: React.ReactNode }) {
  return (
    <main className="diploma-pagina min-h-screen bg-navy px-3 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-6xl">{children}</div>
    </main>
  );
}
