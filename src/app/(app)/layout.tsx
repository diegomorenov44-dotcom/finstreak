import Navbar from "@/components/Navbar";
import PieDePagina from "@/components/PieDePagina";
import PageTransition from "@/components/PageTransition";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--app-bg)" }}>
      <Navbar />
      <main className="md:ml-64 pb-24 md:pb-0">
        <PageTransition>{children}</PageTransition>
        <PieDePagina />
      </main>
    </div>
  );
}
