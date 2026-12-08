import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { utilizadorAtual } from "./publicar";
import Faixa, { Capa, Vazio, countPlay } from "./componentes/Faixa";
import Politica from "./componentes/Politica";
import Conta from "./componentes/Conta";

type Track = {
  id: string;
  title: string;
  kind: "audio" | "video";
  media_url: string;
  plays: number;
  artists: { name: string } | null;
};

type Artista = {
  id: string;
  name: string;
  followers: number;
  plays: number;
  photo_url: string | null;
  bio: string | null;
};

type Page = "inicio" | "musica" | "videos" | "shorts" | "artistas" | "servicos" | "perfil" | "politica";

const WHATSAPP = "https://wa.me/244945933102";

const servicos = [
  { nome: "Divulgação de música", preco: "A partir de 3.000,00 Kz" },
  { nome: "Videoclipe e reel", preco: "A partir de 3.000,00 Kz" },
  { nome: "Destaque de novo talento", preco: "Consultar valor" },
  { nome: "Campanha promocional", preco: "Consultar valor" },
];

export default function App() {
  const [page, setPage] = useState<Page>("inicio");
  const [tracks, setTracks] = useState<Track[]>([]);
  const [artistas, setArtistas] = useState<Artista[]>([]);
  const [seguidos, setSeguidos] = useState<Set<string>>(new Set());
  const [erro, setErro] = useState("");

  async function carregar() {
    const t = await supabase
      .from("tracks")
      .select("id,title,kind,media_url,plays,artists(name)")
      .order("created_at", { ascending: false })
      .limit(100);
    if (t.error) setErro(t.error.message);
    else setTracks((t.data as unknown as Track[]) ?? []);

    const [stats, perfis] = await Promise.all([
      supabase.from("artist_stats").select("id,name,followers,plays").order("followers", { ascending: false }),
      supabase.from("artists").select("id,photo_url,bio"),
    ]);
    if (!stats.error) {
      const extra = new Map((perfis.data ?? []).map((p) => [p.id, p]));
      setArtistas(
        (stats.data ?? []).map((s) => ({
          ...s,
          photo_url: extra.get(s.id)?.photo_url ?? null,
          bio: extra.get(s.id)?.bio ?? null,
        })) as Artista[]
      );
    }

    const u = await utilizadorAtual();
    if (u) {
      const { data } = await supabase.from("follows").select("artist_id").eq("follower_id", u.id);
      setSeguidos(new Set((data ?? []).map((r) => r.artist_id)));
    } else {
      setSeguidos(new Set());
    }
  }

  async function seguir(id: string) {
    const u = await utilizadorAtual();
    if (!u) {
      setPage("perfil");
      return;
    }
    if (seguidos.has(id)) {
      await supabase.from("follows").delete().eq("follower_id", u.id).eq("artist_id", id);
    } else {
      await supabase.from("follows").insert({ follower_id: u.id, artist_id: id });
    }
    carregar();
  }

  useEffect(() => {
    carregar();
  }, []);

  const audios = tracks.filter((t) => t.kind === "audio");
  const videos = tracks.filter((t) => t.kind === "video");

  return (
    <div className="min-h-screen bg-[#07050c] pb-24 text-white">
      <header className="sticky top-0 z-10 border-b border-white/10 bg-[#07050c]/95 px-5 py-4">
        <h1 className="text-2xl font-black">
          Gara<span className="text-amber-300">Vibes</span>
        </h1>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 p-5">
        {erro && <p className="text-sm text-red-400">Erro: {erro}</p>}

        {page === "inicio" && (
          <>
            <section className="rounded-3xl bg-gradient-to-br from-purple-700 via-purple-900 to-[#07050c] p-6">
              <p className="text-xs font-bold uppercase tracking-widest text-amber-300">De Angola para o mundo</p>
              <h2 className="mt-3 text-3xl font-black leading-tight">Descobre novos talentos</h2>
              <button onClick={() => setPage("shorts")} className="mt-5 rounded-xl bg-amber-300 px-5 py-3 text-sm font-bold text-black">
                Ver vídeos curtos
              </button>
            </section>

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Novidades</h2>
                <button onClick={() => setPage("musica")} className="text-sm text-amber-300">Ver todas</button>
              </div>
              {tracks.length === 0 && <Vazio texto="Ainda não há publicações." />}
              {tracks.slice(0, 3).map((t) => <Faixa key={t.id} track={t} />)}
            </section>

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Artistas</h2>
                <button onClick={() => setPage("artistas")} className="text-sm text-amber-300">Ver todos</button>
              </div>
              {artistas.length === 0 && <Vazio texto="Artistas em breve." />}
              <div className="flex gap-4 overflow-x-auto pb-2">
                {artistas.slice(0, 10).map((a) => (
                  <div key={a.id} className="flex w-20 flex-none flex-col items-center gap-2 text-center">
                    {a.photo_url ? (
                      <img src={a.photo_url} alt="" className="h-16 w-16 rounded-full object-cover" />
                    ) : (
                      <Capa texto={a.name} />
                    )}
                    <p className="w-full truncate text-xs font-semibold">{a.name}</p>
                  </div>
                ))}
              </div>
            </section>

            <button onClick={() => setPage("politica")} className="w-full rounded-xl border border-amber-300/30 p-3 text-sm text-amber-300">
              Política para artistas
            </button>
          </>
        )}

        {page === "musica" && (
          <section className="space-y-3">
            <h2 className="text-xl font-black">Música</h2>
            {audios.length === 0 && <Vazio texto="Sem músicas ainda." />}
            {audios.map((t) => <Faixa key={t.id} track={t} />)}
          </section>
        )}

        {page === "videos" && (
          <section className="space-y-3">
            <h2 className="text-xl font-black">Vídeos</h2>
            {videos.length === 0 && <Vazio texto="Sem vídeos ainda." />}
            {videos.map((t) => <Faixa key={t.id} track={t} />)}
          </section>
        )}

        {page === "shorts" && (
          <div className="-mx-5 h-[calc(100dvh-170px)] snap-y snap-mandatory overflow-y-scroll bg-black">
            {videos.length === 0 && (
              <div className="flex h-full items-center justify-center text-sm text-purple-200/60">Ainda não há vídeos curtos.</div>
            )}
            {videos.map((v) => (
              <div key={v.id} className="relative h-full snap-start">
                <video className="h-full w-full object-cover" src={v.media_url} controls playsInline loop preload="metadata" onPlay={() => countPlay(v.id)} />
                <div className="pointer-events-none absolute bottom-6 left-5 right-5">
                  <p className="text-lg font-black">{v.title}</p>
                  <p className="text-sm text-white/80">{v.artists?.name ?? "Artista"}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {page === "artistas" && (
          <section className="space-y-3">
            <h2 className="text-xl font-black">Artistas</h2>
            {artistas.length === 0 && <Vazio texto="Artistas em breve." />}
            {artistas.map((a) => (
              <div key={a.id} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#120b1d] p-4">
                {a.photo_url ? (
                  <img src={a.photo_url} alt="" className="h-14 w-14 flex-none rounded-2xl object-cover" />
                ) : (
                  <Capa texto={a.name} />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{a.name}</p>
                  <p className="text-xs text-purple-200/70">{a.followers} seguidores · {a.plays} plays</p>
                  {a.bio && <p className="mt-1 text-sm text-purple-100/80">{a.bio}</p>}
                </div>
                <button onClick={() => seguir(a.id)} className={`rounded-xl px-4 py-2 text-sm font-bold ${seguidos.has(a.id) ? "bg-white/10" : "bg-purple-600"}`}>
                  {seguidos.has(a.id) ? "Seguindo" : "Seguir"}
                </button>
              </div>
            ))}
          </section>
        )}

        {page === "servicos" && (
          <section className="space-y-3">
            <h2 className="text-xl font-black">Serviços</h2>
            <p className="text-sm text-purple-200/70">Os valores podem mudar. Confirma sempre no WhatsApp.</p>
            {servicos.map((s) => (
              <div key={s.nome} className="rounded-2xl border border-white/10 bg-[#120b1d] p-4">
                <p className="font-bold">{s.nome}</p>
                <p className="mt-2 font-bold text-amber-300">{s.preco}</p>
                <a
                  href={`${WHATSAPP}?text=${encodeURIComponent("Olá, quero saber mais sobre: " + s.nome)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block rounded-xl bg-green-700 px-4 py-2 text-sm font-bold"
                >
                  Falar no WhatsApp
                </a>
              </div>
            ))}
          </section>
        )}

        {page === "perfil" && <Conta onPolitica={() => setPage("politica")} />}

        {page === "politica" && <Politica onVoltar={() => setPage("inicio")} />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-white/10 bg-[#0b0712]/95">
        {(["inicio", "musica", "videos", "shorts", "perfil"] as Page[]).map((p) => (
          <button
            key={p}
            onClick={() => setPage(p)}
            className={`flex-1 py-3 text-[11px] ${page === p ? "font-bold text-amber-300" : "text-purple-200/60"}`}
          >
            {p === "inicio" ? "Início" : p === "musica" ? "Música" : p === "videos" ? "Vídeos" : p === "shorts" ? "Shorts" : "Conta"}
          </button>
        ))}
      </nav>
    </div>
  );
  }
