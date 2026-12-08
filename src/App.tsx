import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { utilizadorAtual, sair, ehAdmin } from "./publicar";
import { definirUsername } from "./perfis";
import Faixa, { Capa, Vazio, countPlay } from "./componentes/Faixa";
import Politica from "./componentes/Politica";
import Conta from "./componentes/Conta";
import Definicoes from "./componentes/Definicoes";
import Perfil from "./componentes/Perfil";
import Destaques from "./componentes/Destaques";
import Pesquisa from "./componentes/Pesquisa";
import Favoritas from "./componentes/Favoritas";
import Historico from "./componentes/Historico";
import NovidadesSeguidos from "./componentes/NovidadesSeguidos";
import Recuperar from "./componentes/Recuperar";
import PainelAdmin from "./componentes/PainelAdmin";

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
  verificado: boolean;
};

type EuPerfil = {
  nome: string;
  usuario: string | null;
  bio: string | null;
  foto: string | null;
  seguidores: number;
  verificado: boolean;
};

type Page = "inicio" | "musica" | "shorts" | "artistas" | "conta" | "config" | "politica";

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
  const [euPerfil, setEuPerfil] = useState<EuPerfil | null>(null);
  const [admin, setAdmin] = useState(false);
  const [novoUsuario, setNovoUsuario] = useState("");
  const [msgUsuario, setMsgUsuario] = useState("");
  const [recuperar, setRecuperar] = useState(false);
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
      supabase.from("artists").select("id,photo_url,bio,verificado"),
    ]);
    if (!stats.error) {
      const extra = new Map((perfis.data ?? []).map((p) => [p.id, p]));
      setArtistas(
        (stats.data ?? []).map((s) => ({
          ...s,
          photo_url: extra.get(s.id)?.photo_url ?? null,
          bio: extra.get(s.id)?.bio ?? null,
          verificado: extra.get(s.id)?.verificado ?? false,
        })) as Artista[]
      );
    }

    const u = await utilizadorAtual();
    if (u) {
      setAdmin(await ehAdmin());
      const { data } = await supabase.from("follows").select("artist_id").eq("follower_id", u.id);
      setSeguidos(new Set((data ?? []).map((r) => r.artist_id)));
      const eu = await supabase.from("artists").select("name,username,bio,photo_url,verificado").eq("id", u.id).maybeSingle();
      const st = await supabase.from("artist_stats").select("followers").eq("id", u.id).maybeSingle();
      if (eu.data) {
        setEuPerfil({
          nome: eu.data.name,
          usuario: eu.data.username,
          bio: eu.data.bio,
          foto: eu.data.photo_url,
          seguidores: st.data?.followers ?? 0,
          verificado: eu.data.verificado ?? false,
        });
      }
    } else {
      setAdmin(false);
      setSeguidos(new Set());
      setEuPerfil(null);
    }
  }

  async function seguir(id: string) {
    const u = await utilizadorAtual();
    if (!u) {
      setPage("conta");
      return;
    }
    if (seguidos.has(id)) {
      await supabase.from("follows").delete().eq("follower_id", u.id).eq("artist_id", id);
    } else {
      await supabase.from("follows").insert({ follower_id: u.id, artist_id: id });
    }
    carregar();
  }

  async function guardarUsuario() {
    setMsgUsuario("");
    try {
      const guardado = await definirUsername(novoUsuario);
      setMsgUsuario("@" + guardado + " guardado!");
      setNovoUsuario("");
      carregar();
    } catch (e) {
      setMsgUsuario(e instanceof Error ? e.message : "Erro ao guardar.");
    }
  }

  async function onSair() {
    await sair();
    setEuPerfil(null);
    setAdmin(false);
    setPage("inicio");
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
            <Pesquisa tracks={tracks} artistas={artistas} />

            <section className="rounded-3xl bg-gradient-to-br from-purple-700 via-purple-900 to-[#07050c] p-6">
              <p className="text-xs font-bold uppercase tracking-widest text-amber-300">De Angola para o mundo</p>
              <h2 className="mt-3 text-3xl font-black leading-tight">Descobre novos talentos</h2>
              <button onClick={() => setPage("shorts")} className="mt-5 rounded-xl bg-amber-300 px-5 py-3 text-sm font-bold text-black">
                Ver vídeos curtos
              </button>
            </section>

            <Destaques tracks={tracks} />

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Novidades</h2>
                <button onClick={() => setPage("musica")} className="text-sm text-amber-300">Ver todas</button>
              </div>
              {tracks.length === 0 && <Vazio texto="Ainda não há publicações." />}
              {tracks.slice(0, 3).map((t) => <Faixa key={t.id} track={t} />)}
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold">Serviços</h2>
              <div className="grid grid-cols-2 gap-3">
                {servicos.map((s) => (
                  <div key={s.nome} className="rounded-2xl border border-white/10 bg-[#120b1d] p-4">
                    <p className="text-sm font-bold">{s.nome}</p>
                    <p className="mt-1 text-xs text-amber-300">{s.preco}</p>
                  </div>
                ))}
              </div>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="block rounded-xl bg-green-700 p-3 text-center text-sm font-bold">
                Falar no WhatsApp
              </a>
            </section>
          </>
        )}

        {page === "musica" && (
          <section className="space-y-3">
            <h2 className="text-xl font-black">Música</h2>
            {audios.length === 0 && <Vazio texto="Sem músicas ainda." />}
            {audios.map((t) => <Faixa key={t.id} track={t} />)}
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
                  <p className="flex items-center gap-2 truncate font-bold">
                    {a.name}
                    {a.verificado && <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-black text-black">✓ Verificado</span>}
                  </p>
                  <p className="text-xs text-purple-200/70">{a.followers} seguidores · {a.plays} plays</p>
                </div>
                <button onClick={() => seguir(a.id)} className={`rounded-xl px-4 py-2 text-sm font-bold ${seguidos.has(a.id) ? "bg-white/10" : "bg-purple-600"}`}>
                  {seguidos.has(a.id) ? "Seguindo" : "Seguir"}
                </button>
              </div>
            ))}
          </section>
        )}

        {page === "conta" && (
          <div className="space-y-4">
            {euPerfil && (
              <>
                <Perfil
                  nome={euPerfil.nome}
                  usuario={euPerfil.usuario ?? "sem-nome"}
                  bio={euPerfil.bio}
                  foto={euPerfil.foto}
                  seguidores={euPerfil.seguidores}
                  verificado={euPerfil.verificado}
                  seguindo={false}
                  onSeguir={() => setPage("artistas")}
                />
                {!euPerfil.usuario && (
                  <div className="space-y-2 rounded-2xl border border-white/10 bg-[#120b1d] p-4">
                    <p className="font-bold">Escolhe o teu @nome</p>
                    <p className="text-xs text-purple-200/60">De 3 a 20 letras minúsculas, números ou _. Não pode ser trocado depois.</p>
                    <input className="w-full rounded-xl bg-white/10 p-3" placeholder="ex: gara_vibes" value={novoUsuario} onChange={(e) => setNovoUsuario(e.target.value)} />
                    <button onClick={guardarUsuario} className="w-full rounded-xl bg-purple-600 p-3 font-bold">Guardar @nome</button>
                    {msgUsuario && <p className="text-sm text-amber-300">{msgUsuario}</p>}
                  </div>
                )}
                <NovidadesSeguidos />
                <Favoritas />
                <Historico />
                {admin && <PainelAdmin />}
              </>
            )}
            {recuperar ? (
              <Recuperar onVoltar={() => setRecuperar(false)} />
            ) : (
              <>
                <Conta onPolitica={() => setPage("politica")} />
                <button onClick={() => setRecuperar(true)} className="w-full rounded-xl border border-white/10 p-3 text-sm text-purple-200/80">
                  Esqueci a senha
                </button>
              </>
            )}
            <button onClick={() => setPage("config")} className="w-full rounded-xl border border-white/10 p-3 text-sm font-bold">
              Definições
            </button>
          </div>
        )}

        {page === "config" && <Definicoes onSair={onSair} />}

        {page === "politica" && <Politica onVoltar={() => setPage("conta")} />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-white/10 bg-[#0b0712]/95">
        {(["inicio", "musica", "shorts", "artistas", "conta"] as Page[]).map((p) => (
          <button
            key={p}
            onClick={() => setPage(p)}
            className={`flex-1 py-3 text-[11px] ${page === p ? "font-bold text-amber-300" : "text-purple-200/60"}`}
          >
            {p === "inicio" ? "Início" : p === "musica" ? "Música" : p === "shorts" ? "Shorts" : p === "artistas" ? "Artistas" : "Conta"}
          </button>
        ))}
      </nav>
    </div>
  );
    }
