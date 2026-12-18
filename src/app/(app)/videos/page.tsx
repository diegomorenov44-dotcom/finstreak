import { cargarVideos } from "@/lib/videos/cargar";
import FeedVideos from "@/components/explorar/FeedVideos";
import PestanasExplorar from "@/components/explorar/PestanasExplorar";
import AvisoEducativo from "@/components/AvisoEducativo";

export const metadata = { title: "Vídeos · FinStreak" };

export default async function VideosPage() {
  const videos = await cargarVideos();
  return (
    <div className="max-w-xl mx-auto px-4 py-6 space-y-3">
      <header className="space-y-3">
        <h1 className="font-display font-bold text-2xl" style={{ color: "var(--text-main)" }}>Vídeos</h1>
        <PestanasExplorar actual="videos" />
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          Selección hecha a mano por Arquitectura Financiera, sin algoritmo. Se reproducen desde YouTube (modo privacidad mejorada) y no arrancan solos.
        </p>
      </header>
      {videos.length === 0 ? (
        <p className="text-sm py-10 text-center" style={{ color: "var(--text-muted)" }}>Pronto habrá vídeos aquí.</p>
      ) : (
        <FeedVideos videos={videos} />
      )}
      <AvisoEducativo compacto />
    </div>
  );
}
