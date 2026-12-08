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

type Page = "inicio" | "musica" | "videos" | "shorts" | "artistas" | "servicos" | "perfil";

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

type Servico = {
  nome: string;
  descricao: string;
  preco: string;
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

const servicos: Servico[] = [
  { nome: "Divulgação de música", descricao: "Publicação e promoção da tua música na plataforma.", preco: "A partir de 3.000,00 Kz" },
  { nome: "Videoclipe e reel", descricao: "Divulgação de vídeos curtos e videoclipes.", preco: "A partir de 3.000,00 Kz" },
  { nome: "Destaque de novo talento", descricao: "Apresentação do artista na página inicial, por tempo limitado.", preco: "Consultar valor" },
  { nome: "Campanha promocional", descricao: "Pacote personalizado para lançamentos e eventos.", preco: "Consultar valor" },
];

const WHATSAPP = "https://wa.me/244945933102";

function EmBreve({ titulo }: { titulo: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
      <h2 className="text-lg font-semibold text-amber-300">{titulo}</h2>
      <p className="mt-2 text-sm text-purple-200/70">Conteúdo em breve.</p>
    </div>
  );
}

function Politica() {
  return (
    <div className="space-y-3 rounded-2xl border border-amber-300/30 bg-white/5 p-4 text-sm">
      <p className="font-semibold text-amber-300">Política para artistas</p>
      <p className="text-purple-100/80">
        Podes criar conta e perfil gratuitamente, e seguir outros artistas. Só a administração publica músicas e vídeos na plataforma.
      </p>
      <p className="text-purple-100/80">
        O recebimento por Express ou IBAN só fica disponível quando o teu perfil chegar a <strong>5000 seguidores</strong>. Antes disso, o campo de pagamento não aparece.
      </p>
      <p className="text-xs text-purple-200/60">
        Rascunho: os termos completos, incluindo valores e condições de pagamento, serão publicados depois de revistos por um advogado.
      </p>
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

function Shorts({ videos }: { videos: Track[] }) {
  if (videos.length === 0) return <EmBreve titulo="Ainda não há vídeos curtos" />;
  return (
    <div className="-mx-4 h-[calc(100vh-130px)] snap-y snap-mandatory overflow-y-scroll bg-black">
      {videos.map((v) => (
        <div key={v.id} className="relative flex h-full snap-start items-center justify-center">
          <video
            className="h-full w-full object-contain"
            src={v.media_url}
            controls
            playsInline
            loop
            preload="metadata"
            onPlay={() => countPlay(v.id)}
          />
          <div className="pointer-events-none absolute bottom-24 left-4 right-4 text-white drop-shadow">
            <p className="font-semibold">{v.title}</p>
            <p className="text-sm text-white/80">{v.artists?.name ?? "Artista"}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function Artistas({ artistas, seguidos, onSeguir }: {
  artistas: Artista[];
  seguidos: Set<string>;
  onSeguir: (id: string) => void;
}) {
  if (artistas.length === 0) return <EmBreve titulo="Artistas em breve" />;
  return (
    <div className="space-y-3">
      {artistas.map((a) => (
        <div key={a.id} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex h-14 w-14 flex-none items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-purple-600 to-amber-400 font-bold">
            {a.photo_url ? (
              <img src={a.photo_url} alt="" className="h-full w-full object-cover" />
            ) : (
              a.name.slice(0, 2).toUpperCase()
            )}
          </div>
          <div className="flex-1">
            <p className="font-semibold">{a.name}</p>
            <p className="text-sm text-purple-200/70">
              {a.followers} seguidores · {a.plays} plays
            </p>
            {a.bio && <p className="mt-1 text-sm text-purple-100/80">{a.bio}</p>}
          </div>
          <button
            onClick={() => onSeguir(a.id)}
            className={`rounded-lg px-3 py-2 text-sm font-semibold ${
              seguidos.has(a.id) ? "bg-white/10 text-white" : "bg-purple-600 text-white"
            }`}
          >
            {seguidos.has(a.id) ? "Seguindo" : "Seguir"}
          </button>
        </div>
      ))}
    </div>
  );
}

function Servicos() {
  return (
    <div className="space-y-3">
      <p className="text-sm text-purple-200/70">
        Pacotes para divulgar a tua música e o teu talento. Os valores podem mudar, por isso confirma sempre no WhatsApp.
      </p>
      {servicos.map((s) => (
        <div key={s.nome} className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="font-semibold">{s.nome}</p>
          <p className="mt-1 text-sm text-purple-100/80">{s.descricao}</p>
          <p className="mt-2 font-semibold text-amber-300">{s.preco}</p>
          <a
            href={`${WHATSAPP}?text=${encodeURIComponent("Olá, quero saber mais sobre: " + s.nome)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white"
          >
            Falar no WhatsApp
          </a>
        </div>
      ))}
    </div>
  );
}

function PerfilArtista() {
  const [nome, setNome] = useState("");
  const [bio, setBio] = useState("");
  const [fotoAtual, setFotoAtual] = useState("");
  const [novaFoto, setNovaFoto] = useState<File | null>(null);
  const [msg, setMsg] = useState("");
  const [aGuardar, setAGuardar] = useState(false);

  useEffect(() => {
    meuPerfil().then((p) => {
      if (p) {
        setNome(p.name ?? "");
        setBio(p.bio ?? "");
        setFotoAtual(p.photo_url ?? "");
      }
    });
  }, []);

  async function onGuardar() {
    setMsg("");
    setAGuardar(true);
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
    } finally {
      setAGuardar(false);
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4">
      <p className="font-semibold">O meu perfil de artista</p>

      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 flex-none items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-purple-600 to-amber-400 font-bold">
          {fotoAtual ? (
            <img src={fotoAtual} alt="" className="h-full w-full object-cover" />
          ) : (
            (nome || "?").slice(0, 2).toUpperCase()
          )}
        </div>
        <label className="flex-1 cursor-pointer rounded-lg bg-white/10 p-3 text-center text-sm">
          {novaFoto ? novaFoto.name : "Escolher foto do telemóvel"}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => setNovaFoto(e.target.files?.[0] ?? null)}
          />
        </label>
      </div>

      <input
        className="w-full rounded-lg bg-white/10 p-3"
        placeholder="Nome artístico"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
      />
      <textarea
        className="w-full rounded-lg bg-white/10 p-3"
        placeholder="Bio (até 500 letras)"
        rows={4}
        value={bio}
        onChange={(e) => setBio(e.target.value)}
      />
      <button
        onClick={onGuardar}
        disabled={aGuardar}
        className="w-full rounded-lg bg-purple-600 p-3 font-semibold disabled:opacity-50"
      >
        Guardar perfil
      </button>
      {msg && <p className="text-sm text-amber-300">{msg}</p>}
    </div>
  );
}

function PainelPerfil() {
  const [modo, setModo] = useState<"entrar" | "criar">("entrar");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [utilizador, setUtilizador] = useState<string | null>(null);
  const [admin, setAdmin] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [tipo, setTipo] = useState<"audio" | "video">("video");
  const [ficheiro, setFicheiro] = useState<File | null>(null);
  const [msg, setMsg] = useState("");
  const [aPublicar, setAPublicar] = useState(false);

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
      setMsg("Sessão iniciada.");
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
        setMsg("Conta criada!");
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
    setMsg("Sessão terminada.");
  }

  async function onPublicar() {
    if (!ficheiro) return setMsg("Escolhe um ficheiro.");
    setAPublicar(true);
    setMsg("A enviar...");
    try {
      await publicar({ titulo, tipo, ficheiro });
      setMsg("Publicado!");
      setTitulo("");
      setFicheiro(null);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Erro ao publicar.");
    } finally {
      setAPublicar(false);
    }
  }

  if (!utilizador) {
    return (
      <div className="space-y-4">
        <Politica />
        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex gap-2">
            <button
              onClick={() => setModo("entrar")}
              className={`flex-1 rounded-lg p-2 font-semibold ${modo === "entrar" ? "bg-purple-600" : "bg-white/10"}`}
            >
              Entrar
            </button>
            <button
              onClick={() => setModo("criar")}
              className={`flex-1 rounded-lg p-2 font-semibold ${modo === "criar" ? "bg-purple-600" : "bg-white/10"}`}
            >
              Criar conta de artista
            </button>
          </div>

          {modo === "criar" && (
            <input
              className="w-full rounded-lg bg-white/10 p-3"
              placeholder="Nome artístico"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          )}
          <input
            className="w-full rounded-lg bg-white/10 p-3"
            placeholder="E-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className="w-full rounded-lg bg-white/10 p-3"
            type="password"
            placeholder="Senha (mínimo 6 caracteres)"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />
          <button
            onClick={modo === "entrar" ? onEntrar : onCriar}
            className="w-full rounded-lg bg-purple-600 p-3 font-semibold"
          >
            {modo === "entrar" ? "Entrar" : "Criar conta"}
          </button>
          {msg && <p className="text-sm text-amber-300">{msg}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4">
        <p className="text-sm">{utilizador}</p>
        <button onClick={onSair} className="rounded-lg bg-white/10 px-3 py-2 text-sm">
          Sair
        </button>
      </div>

      <PerfilArtista />

      {admin ? (
        <div className="space-y-3 rounded-2xl border border-amber-300/30 bg-white/5 p-4">
          <p className="font-semibold text-amber-300">Publicar (só administrador)</p>
          <input
            className="w-full rounded-lg bg-white/10 p-3"
            placeholder="Título"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
          />
          <select
            className="w-full rounded-lg bg-white/10 p-3"
            value={tipo}
            onChange={(e) => setTipo(e.target.value as "audio" | "video")}
          >
            <option value="video">Vídeo curto (reel)</option>
            <option value="audio">Música ou vídeo grande</option>
          </select>
          <input
            type="file"
            accept="audio/*,video/*"
            onChange={(e) => setFicheiro(e.target.files?.[0] ?? null)}
          />
          <button
            onClick={onPublicar}
            disabled={aPublicar}
            className="w-full rounded-lg bg-purple-600 p-3 font-semibold disabled:opacity-50"
          >
            Publicar
          </button>
        </div>
      ) : null}

      {msg && <p className="text-sm text-amber-300">{msg}</p>}
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>("inicio");
  const [tracks, setTracks] = useState<Track[]>([]);
  const [artistas, setArtistas] = useState<Artista[]>([]);
  const [seguidos, setSeguidos] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  function carregar() {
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
  }

  async function carregarArtistas() {
    const [stats, perfis] = await Promise.all([
      supabase.from("artist_stats").select("id,name,followers,plays").order("followers", { ascending: false }),
      supabase.from("artists").select("id,photo_url,bio"),
    ]);
    if (stats.error) return setErro(stats.error.message);
    const extra = new Map((perfis.data ?? []).map((p) => [p.id, p]));
    setArtistas(
      (stats.data ?? []).map((s) => ({
        ...s,
        photo_url: extra.get(s.id)?.photo_url ?? null,
        bio: extra.get(s.id)?.bio ?? null,
      })) as Artista[]
    );
    const u = await utilizadorAtual();
    if (u) {
      const { data } = await supabase.from("follows").select("artist_id").eq("follower_id", u.id);
      setSeguidos(new Set((data ?? []).map((r) => r.artist_id)));
    } else {
      setSeguidos(new Set());
    }
  }

  async function onSeguir(artistaId: string) {
    setAviso("");
    const u = await utilizadorAtual();
    if (!u) return setAviso("Entra na secção Perfil para seguir artistas.");
    if (seguidos.has(artistaId)) {
      await supabase.from("follows").delete().eq("follower_id", u.id).eq("artist_id", artistaId);
    } else {
      const { error } = await supabase.from("follows").insert({ follower_id: u.id, artist_id: artistaId });
      if (error) return setAviso(error.message);
    }
    carregarArtistas();
  }

  useEffect(() => {
    carregar();
    carregarArtistas();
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
        {aviso && <p className="text-sm text-amber-300">{aviso}</p>}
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
            <h2 className="text-lg font-semibold text-amber-300">Serviços de promoção</h2>
            <Servicos />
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

        {page === "shorts" && <Shorts videos={videos} />}

        {page === "artistas" && (
          <>
            <h2 className="text-lg font-semibold text-amber-300">Artistas</h2>
            <Artistas artistas={artistas} seguidos={seguidos} onSeguir={onSeguir} />
          </>
        )}

        {page === "servicos" && (
          <>
            <h2 className="text-lg font-semibold text-amber-300">Serviços</h2>
            <Servicos />
          </>
   
