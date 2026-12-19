import Navbar from "@/components/Navbar";
import PieDePagina from "@/components/PieDePagina";
import VideoBienvenida from "@/components/VideoBienvenida";
import PageTransition from "@/components/PageTransition";
import InvitacionPendiente from "@/components/InvitacionPendiente";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--app-bg)" }}>
      <Navbar />
      <VideoBienvenida />
      <main className="md:ml-64 pb-24 md:pb-0">
        <InvitacionPendiente />
        <PageTransition>{children}</PageTransition>
        <PieDePagina />
      </main>
    </div>
  );
}
