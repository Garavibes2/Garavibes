import { useEffect, useState } from "react";
import { supabase } from "./supabase";

type Page = "inicio" | "musica" | "videos" | "shorts" | "artistas" | "servicos" | "perfil";

type Track = {
  id: string;
  title: string;
  kind: "audio" | "video";
  media_url: string;
  plays: number;
  artists: { name: string } | null;
};

const pages: { id: Page; label: string }[] = [
  { id: "inicio", label: "Início" },
  { id: "musica", label: "Música" },
  { id: "videos", label: "Vídeos" },
  { id: "shorts", label: "Shorts" },
  { id: "artistas", label: "Artistas" },
  { id: "servicos", label: "Serviços" },
  { id: "perfil", label: "Perfil" },
];

function EmBreve({ titulo }: { titulo: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
      <h2 className="text-lg font-semibold text-amber-300">{titulo}</h2>
      <p className="mt-2 text-sm text-purple-200/70">Conteúdo em breve.</p>
    </div>
  );
}

function countPlay(id: string) {
  supabase.rpc("increment_plays", { track_id: id });
}

function TrackCard({ track }: { track: Track }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <p className="font-semibold">{track.title}</p>
      <p className="text-sm text-purple-200/70">
        {track.artists?.name ?? "Artista"} · {track.plays} plays
      </p>
      {track.kind === "video" ? (
        <video
          className="mt-3 w-full rounded-xl"
          src={track.media_url}
          controls
          preload="none"
          onPlay={() => countPlay(track.id)}
        />
      ) : (
        <audio
          className="mt-3 w-full"
          src={track.media_url}
          controls
          preload="none"
          onPlay={() => countPlay(track.id)}
        />
      )}
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>("inicio");
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    supabase
      .from("tracks")
      .select("id,title,kind,media_url,plays,artists(name)")
      .order("created_at", { ascending: false })
      .limit(100)
      .then(({ data, error }) => {
        if (error) setErro(error.message);
        else setTracks((data as unknown as Track[]) ?? []);
        setLoading(false);
      });
  }, []);

  const audios = tracks.filter((t) => t.kind === "audio");
  const videos = tracks.filter((t) => t.kind === "video");

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-10 border-b border-white/10 bg-[#07050c]/90 px-4 py-3 backdrop-blur">
        <h1 className="text-xl font-extrabold tracking-tight">
          Gara <span className="text-amber-300">Vibes</span>
        </h1>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 p-4">
        {erro && <p className="text-sm text-red-400">Erro ao carregar: {erro}</p>}
        {loading && <p className="text-sm text-purple-200/70">A carregar...</p>}

        {page === "inicio" && (
          <>
            <section className="rounded-3xl bg-gradient-to-br from-purple-700 to-purple-950 p-6">
              <p className="text-xs uppercase tracking-widest text-amber-300">De Angola para África e para o mundo</p>
              <h2 className="mt-2 text-3xl font-bold">Descobre novos talentos</h2>
              <p className="mt-2 text-purple-100/80">A casa da música e do entretenimento angolano.</p>
            </section>
            <h2 className="text-lg font-semibold text-amber-300">Novidades</h2>
            {tracks.length === 0 && !loading && <EmBreve titulo="Sem publicações ainda" />}
            {tracks.slice(0, 10).map((t) => <TrackCard key={t.id} track={t} />)}
            <EmBreve titulo="Serviços de promoção" />
          </>
        )}

        {page === "musica" && (
          <>
            <h2 className="text-lg font-semibold text-amber-300">Música</h2>
            {audios.length === 0 && !loading && <EmBreve titulo="Sem músicas ainda" />}
            {audios.map((t) => <TrackCard key={t.id} track={t} />)}
          </>
        )}

        {page === "videos" && (
          <>
            <h2 className="text-lg font-semibold text-amber-300">Vídeos</h2>
            {videos.length === 0 && !loading && <EmBreve titulo="Sem vídeos ainda" />}
            {videos.map((t) => <TrackCard key={t.id} track={t} />)}
          </>
        )}

        {page === "shorts" && <EmBreve titulo="Shorts" />}
        {page === "artistas" && <EmBreve titulo="Artistas" />}
        {page === "servicos" && <EmBreve titulo="Serviços" />}
        {page === "perfil" && <EmBreve titulo="Perfil" />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-white/10 bg-[#07050c] text-xs">
        {pages.map((p) => (
          <button
            key={p.id}
            onClick={() => setPage(p.id)}
            className={`flex-1 py-3 ${page === p.id ? "font-bold text-amber-300" : "text-purple-200/70"}`}
          >
            {p.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
