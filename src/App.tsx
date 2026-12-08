import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import {
  entrar,
  sair,
  utilizadorAtual,
  ehAdmin,
  publicar,
  criarConta,
  meuPerfil,
  guardarPerfil,
  enviarFotoPerfil,
} from "./publicar";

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

const POLITICA = [
  { t: "1. Criar conta e perfil", x: "Criar conta de artista e perfil é gratuito. Podes seguir outros artistas e ser seguido por fãs." },
  { t: "2. Quem publica", x: "Só a administração da Gara Vibes publica músicas e vídeos. Os artistas gerem o próprio perfil." },
  { t: "3. Os teus direitos", x: "Continuas a ser o dono das tuas músicas e dos teus vídeos. Ao enviar material, autorizas apenas que ele seja exibido no site, sem transferir os teus direitos." },
  { t: "4. Seguidores e contagens", x: "Os seguidores e as visualizações são contados pela plataforma. Contas falsas ou manipulação podem ser removidas, e a contagem ajustada." },
  { t: "5. Quando há pagamento", x: "Só recebe quem chegar a 5000 seguidores. Antes disso, o campo de recebimento por Express ou IBAN não aparece. A regra incide apenas sobre as visualizações que geram receita: a plataforma fica com 30% e o artista recebe 70%. Os pagamentos só acontecem quando o valor acumulado chegar ao mínimo de 15.000 Kz. Valor provisório, sujeito a revisão. A plataforma não garante rendimentos." },
  { t: "6. Conteúdo", x: "Não envies conteúdo sem autorização dos direitos, nem conteúdo ilegal ou ofensivo. A administração pode remover conteúdo que viole estas regras." },
];

function Capa({ texto, grande = false }: { texto: string; grande?: boolean }) {
  return (
    <div
      className={`flex flex-none items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-amber-400 font-black text-white ${
        grande ? "h-24 w-24 text-3xl" : "h-14 w-14 text-xl"
      }`}
    >
      {(texto || "?").charAt(0).toUpperCase()}
    </div>
  );
}

function Vazio({ texto }: { texto: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center text-sm text-purple-200/60">
      {texto}
    </div>
  );
}

function countPlay(id: string) {
  supabase.rpc("increment_plays", { track_id: id });
}

function Faixa({ track }: { track: Track }) {
  return (
    <div className="space-y-3 rounded-2xl border border-white/10 bg-[#120b1d] p-4">
      <div className="flex items-center gap-3">
        <Capa texto={track.title} />
        <div className="min-w-0">
          <p className="truncate font-bold">{track.title}</p>
          <p className="text-sm text-purple-200/70">
            {track.artists?.name ?? "Artista"} · {track.plays} plays
          </p>
        </div>
      </div>
      {track.kind === "video" ? (
        <video className="w-full rounded-xl bg-black" src={track.media_url} controls preload="none" onPlay={() => countPlay(track.id)} />
      ) : (
        <audio className="w-full" src={track.media_url} controls preload="none" onPlay={() => countPlay(track.id)} />
      )}
    </div>
  );
}

function PoliticaCompleta({ onVoltar }: { onVoltar: () => void }) {
  return (
    <div className="space-y-4">
      <button onClick={onVoltar} className="text-sm text-purple-200/70">← Voltar</button>
      <h2 className="text-2xl font-black">Política da Gara Vibes</h2>
      {POLITICA.map((s) => (
        <div key={s.t} className="rounded-2xl border border-white/10 bg-[#120b1d] p-4">
          <p className="font-bold text-amber-300">{s.t}</p>
          <p className="mt-2 text-sm leading-relaxed text-purple-100/80">{s.x}</p>
        </div>
      ))}
      <p className="text-center text-xs text-purple-200/60">
        Em revisão jurídica. Os termos finais serão publicados aqui antes de qualquer pagamento.
      </p>
    </div>
  );
}

function PerfilArtista() {
  const [nome, setNome] = useState("");
  const [bio, setBio] = useState("");
  const [fotoAtual, setFotoAtual] = useState("");
  const [novaFoto, setNovaFoto] = useState<File | null>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    meuPerfil().then((p) => {
      if (p) {
        setNome(p.name ?? "");
        setBio(p.bio ?? "");
        setFotoAtual(p.photo_url ?? "");
      }
    });
  }, []);

  async function guardar() {
    setMsg("");
    try {
      let foto = fotoAtual;
      if (novaFoto) {
        setMsg("A enviar a foto...");
        foto = await enviarFotoPerfil(novaFoto);
      }
      await guardarPerfil({ nome, bio, foto });
      setFotoAtual(foto);
      setNovaFoto(null);
      setMsg("Perfil guardado!");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Erro ao guardar.");
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border border-white/10 bg-[#120b1d] p-4">
      <p className="font-bold">O meu perfil de artista</p>
      <div className="flex items-center gap-4">
        {fotoAtual ? (
          <img src={fotoAtual} alt="" className="h-20 w-20 flex-none rounded-2xl object-cover" />
        ) : (
          <Capa texto={nome || "?"} grande />
        )}
        <label className="flex-1 cursor-pointer rounded-xl bg-white/10 p-3 text-center text-sm">
          {novaFoto ? novaFoto.name : "Escolher foto do telemóvel"}
          <input type="file" accept="image/*" className="hidden" onChange={(e) => setNovaFoto(e.target.files?.[0] ?? null)} />
        </label>
      </div>
      <input className="w-full rounded-xl bg-white/10 p-3" placeholder="Nome artístico" value={nome} onChange={(e) => setNome(e.target.value)} />
      <textarea className="w-full rounded-xl bg-white/10 p-3" placeholder="Bio" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
      <button onClick={guardar} className="w-full rounded-xl bg-purple-600 p-3 font-bold">Guardar perfil</button>
      {msg && <p className="text-sm text-amber-300">{msg}</p>}
    </div>
  );
}

function Publicar() {
  const [titulo, setTitulo] = useState("");
  const [tipo, setTipo] = useState<"audio" | "video">("video");
  const [ficheiro, setFicheiro] = useState<File | null>(null);
  const [msg, setMsg] = useState("");

  async function enviar() {
    if (!ficheiro) return setMsg("Escolhe um ficheiro.");
    setMsg("A enviar...");
    try {
      await publicar({ titulo, tipo, ficheiro });
      setMsg("Publicado!");
      setTitulo("");
      setFicheiro(null);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Erro ao publicar.");
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border border-amber-300/30 bg-[#120b1d] p-4">
      <p className="font-bold text-amber-300">Publicar (só administrador)</p>
      <input className="w-full rounded-xl bg-white/10 p-3" placeholder="Título" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
      <select className="w-full rounded-xl bg-white/10 p-3" value={tipo} onChange={(e) => setTipo(e.target.value as "audio" | "video")}>
        <option value="video">Vídeo curto (reel)</option>
        <option value="audio">Música ou vídeo grande</option>
      </select>
      <input type="file" accept="audio/*,video/*" onChange={(e) => setFicheiro(e.target.files?.[0] ?? null)} />
      <button onClick={enviar} className="w-full rounded-xl bg-purple-600 p-3 font-bold">Publicar</button>
      {msg && <p className="text-sm text-amber-300">{msg}</p>}
    </div>
  );
}

function Conta({ onPolitica }: { onPolitica: () => void }) {
  const [modo, setModo] = useState<"entrar" | "criar">("entrar");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [utilizador, setUtilizador] = useState<string | null>(null);
  const [admin, setAdmin] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    utilizadorAtual().then(async (u) => {
      setUtilizador(u?.email ?? null);
      setAdmin(u ? await ehAdmin() : false);
    });
  }, []);

  async function onEntrar() {
    setMsg("");
    try {
      await entrar(email.trim(), senha);
      const u = await utilizadorAtual();
      setUtilizador(u?.email ?? null);
      setAdmin(await ehAdmin());
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Erro ao entrar.");
    }
  }

  async function onCriar() {
    setMsg("");
    try {
      const comSessao = await criarConta(nome.trim(), email.trim(), senha);
      if (comSessao) {
        const u = await utilizadorAtual();
        setUtilizador(u?.email ?? null);
      } else {
        setMsg("Conta criada! Confirma o e-mail e depois entra.");
        setModo("entrar");
      }
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Erro ao criar conta.");
    }
  }

  async function onSair() {
    await sair();
    setUtilizador(null);
    setAdmin(false);
  }

  if (!utilizador) {
    return (
      <div className="space-y-4">
        <div className="space-y-3 rounded-2xl border border-white/10 bg-[#120b1d] p-4">
          <div className="flex gap-2">
            <button onClick={() => setModo("entrar")} className={`flex-1 rounded-xl p-3 font-bold ${modo === "entrar" ? "bg-purple-600" : "bg-white/10"}`}>Entrar</button>
            <button onClick={() => setModo("criar")} className={`flex-1 rounded-xl p-3 font-bold ${modo === "criar" ? "bg-purple-600" : "bg-white/10"}`}>Criar conta de artista</button>
          </div>
          {modo === "criar" && (
            <input className="w-full rounded-xl bg-white/10 p-3" placeholder="Nome artístico" value={nome} onChange={(e) => setNome(e.target.value)} />
          )}
          <input className="w-full rounded-xl bg-white/10 p-3" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="w-full rounded-xl bg-white/10 p-3" type="password" placeholder="Senha (mínimo 6 caracteres)" value={senha} onChange={(e) => setSenha(e.target.value)} />
          <button onClick={modo === "entrar" ? onEntrar : onCriar} className="w-full rounded-xl bg-purple-600 p-3 font-bold">
            {modo === "entrar" ? "Entrar" : "Criar conta"}
          </button>
          {msg && <p className="text-sm text-amber-300">{msg}</p>}
        </div>
        <button onClick={onPolitica} className="w-full rounded-xl border border-amber-300/30 p-3 text-sm text-amber-300">
          Ler a política para artistas
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#120b1d] p-4">
        <p className="truncate text-sm">{utilizador}</p>
        <button onClick={onSair} className="rounded-xl bg-white/10 px-4 py-2 text-sm">Sair</button>
      </div>
      <PerfilArtista />
      {admin && <Publicar />}
      <button onClick={onPolitica} className="w-full rounded-xl border border-white/10 p-3 text-sm text-purple-200/80">
        Ler a política para artistas
      </button>
    </div>
  );
}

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

        {page === "politica" && <PoliticaCompleta onVoltar={() => setPage("inicio")} />}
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

Como
