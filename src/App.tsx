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

type Servico = {
  nome: string;
  descricao: string;
  preco: string;
};

const pages = ["inicio", "musica", "videos", "shorts", "artistas", "servicos", "perfil"] as const;
type Page = (typeof pages)[number];

const nomes: Record<Page, string> = {
  inicio: "Início",
  musica: "Música",
  videos: "Vídeos",
  shorts: "Shorts",
  artistas: "Artistas",
  servicos: "Serviços",
  perfil: "Perfil",
};

const servicos: Servico[] = [
  { nome: "Divulgação de música", descricao: "Publicação e promoção da tua música na plataforma.", preco: "A partir de 3.000,00 Kz" },
  { nome: "Videoclipe e reel", descricao: "Divulgação de vídeos curtos e videoclipes.", preco: "A partir de 3.000,00 Kz" },
  { nome: "Destaque de novo talento", descricao: "Apresentação do artista na página inicial, por tempo limitado.", preco: "Consultar valor" },
  { nome: "Campanha promocional", descricao: "Pacote personalizado para lançamentos e eventos.", preco: "Consultar valor" },
];

const WHATSAPP = "https://wa.me/244945933102";

function Aviso({ texto }: { texto: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
      <p className="text-purple-200/70">{texto}</p>
    </div>
  );
}

function Cartao({ track }: { track: Track }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <p className="font-semibold">{track.title}</p>
      <p className="text-sm text-purple-200/70">
        {track.artists?.name ?? "Artista"} · {track.plays} plays
      </p>
      {track.kind === "video" ? (
        <video className="mt-3 w-full rounded-xl" src={track.media_url} controls preload="none" />
      ) : (
        <audio className="mt-3 w-full" src={track.media_url} controls preload="none" />
      )}
    </div>
  );
}

function Politica() {
  return (
    <div className="space-y-3 rounded-2xl border border-amber-300/30 bg-white/5 p-4 text-sm">
      <p className="font-semibold text-amber-300">Política para artistas</p>

      <p className="font-semibold">1. Criar conta e perfil</p>
      <p className="text-purple-100/80">
        Criar conta de artista e perfil é gratuito. Podes seguir outros artistas e ser seguido por fãs.
      </p>

      <p className="font-semibold">2. Quem publica</p>
      <p className="text-purple-100/80">
        Só a administração da Gara Vibes publica músicas e vídeos na plataforma. Os artistas gerem o próprio perfil.
      </p>

      <p className="font-semibold">3. Os teus direitos</p>
      <p className="text-purple-100/80">
        Continuas a ser o dono das tuas músicas e dos teus vídeos. Ao enviar material para a plataforma, autorizas apenas que ele seja exibido no site, sem transferir os teus direitos.
      </p>

      <p className="font-semibold">4. Seguidores e contagens</p>
      <p className="text-purple-100/80">
        Os seguidores e as visualizações são contados pela plataforma. Contas falsas ou manipulação podem ser removidas, e a contagem ajustada.
      </p>

      <p className="font-semibold">5. Quando há pagamento</p>
      <p className="text-purple-100/80">
        Só recebe quem chegar a <strong>5000 seguidores</strong>. Antes disso, o campo de recebimento por Express ou IBAN não aparece.
      </p>
      <p className="text-purple-100/80">
        A regra incide apenas sobre as <strong>visualizações</strong> que geram receita. Da receita dessas visualizações, a plataforma fica com <strong>30%</strong> e o artista recebe <strong>70%</strong>.
      </p>
      <p className="text-purple-100/80">
        Os pagamentos só acontecem quando o valor acumulado chegar ao <strong>mínimo de 15.000 Kz</strong>. Valor provisório, sujeito a revisão.
      </p>
      <p className="text-purple-100/80">
        A plataforma não garante rendimentos. Os valores e as condições serão publicados antes de qualquer pagamento.
      </p>

      <p className="font-semibold">6. Conteúdo</p>
      <p className="text-purple-100/80">
        Não envies conteúdo sem autorização dos direitos, nem conteúdo ilegal ou ofensivo. A administração pode remover conteúdo que viole estas regras.
      </p>

      <p className="text-xs text-purple-200/60">
        Rascunho: estes termos serão revistos por um advogado e um contabilista em Angola antes de entrarem em vigor.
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
    <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4">
      <p className="font-semibold">O meu perfil de artista</p>
      {fotoAtual && <img src={fotoAtual} alt="" className="h-20 w-20 rounded-full object-cover" />}
      <label className="block cursor-pointer rounded-lg bg-white/10 p-3 text-center text-sm">
        {novaFoto ? novaFoto.name : "Escolher foto do telemóvel"}
        <input type="file" accept="image/*" className="hidden" onChange={(e) => setNovaFoto(e.target.files?.[0] ?? null)} />
      </label>
      <input className="w-full rounded-lg bg-white/10 p-3" placeholder="Nome artístico" value={nome} onChange={(e) => setNome(e.target.value)} />
      <textarea className="w-full rounded-lg bg-white/10 p-3" placeholder="Bio" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
      <button onClick={guardar} className="w-full rounded-lg bg-purple-600 p-3 font-semibold">Guardar perfil</button>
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
    <div className="space-y-3 rounded-2xl border border-amber-300/30 bg-white/5 p-4">
      <p className="font-semibold text-amber-300">Publicar (só administrador)</p>
      <input className="w-full rounded-lg bg-white/10 p-3" placeholder="Título" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
      <select className="w-full rounded-lg bg-white/10 p-3" value={tipo} onChange={(e) => setTipo(e.target.value as "audio" | "video")}>
        <option value="video">Vídeo curto (reel)</option>
        <option value="audio">Música ou vídeo grande</option>
      </select>
      <input type="file" accept="audio/*,video/*" onChange={(e) => setFicheiro(e.target.files?.[0] ?? null)} />
      <button onClick={enviar} className="w-full rounded-lg bg-purple-600 p-3 font-semibold">Publicar</button>
      {msg && <p className="text-sm text-amber-300">{msg}</p>}
    </div>
  );
}

function Perfil() {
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
        <Politica />
        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex gap-2">
            <button onClick={() => setModo("entrar")} className={`flex-1 rounded-lg p-2 font-semibold ${modo === "entrar" ? "bg-purple-600" : "bg-white/10"}`}>Entrar</button>
            <button onClick={() => setModo("criar")} className={`flex-1 rounded-lg p-2 font-semibold ${modo === "criar" ? "bg-purple-600" : "bg-white/10"}`}>Criar conta de artista</button>
          </div>
          {modo === "criar" && (
            <input className="w-full rounded-lg bg-white/10 p-3" placeholder="Nome artístico" value={nome} onChange={(e) => setNome(e.target.value)} />
          )}
          <input className="w-full rounded-lg bg-white/10 p-3" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="w-full rounded-lg bg-white/10 p-3" type="password" placeholder="Senha (mínimo 6 caracteres)" value={senha} onChange={(e) => setSenha(e.target.value)} />
          <button onClick={modo === "entrar" ? onEntrar : onCriar} className="w-full rounded-lg bg-purple-600 p-3 font-semibold">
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
        <button onClick={onSair} className="rounded-lg bg-white/10 px-3 py-2 text-sm">Sair</button>
      </div>
      <PerfilArtista />
      {admin && <Publicar />}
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
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-10 border-b border-white/10 bg-[#07050c]/90 px-4 py-3">
        <h1 className="text-xl font-extrabold">Gara <span className="text-amber-300">Vibes</span></h1>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 p-4">
        {erro && <p className="text-sm text-red-400">Erro: {erro}</p>}

        {page === "inicio" && (
          <>
            <section className="rounded-3xl bg-gradient-to-br from-purple-700 to-purple-950 p-6">
              <h2 className="text-3xl font-bold">Descobre novos talentos</h2>
              <p className="mt-2 text-purple-100/80">De Angola para África e para o mundo.</p>
            </section>
            {tracks.length === 0 && <Aviso texto="Sem publicações ainda." />}
            {tracks.slice(0, 10).map((t) => <Cartao key={t.id} track={t} />)}
          </>
        )}

        {page === "musica" && (
          <>
            {audios.length === 0 && <Aviso texto="Sem músicas ainda." />}
            {audios.map((t) => <Cartao key={t.id} track={t} />)}
          </>
        )}

        {page === "videos" && (
          <>
            {videos.length === 0 && <Aviso texto="Sem vídeos ainda." />}
            {videos.map((t) => <Cartao key={t.id} track={t} />)}
          </>
        )}

        {page === "shorts" && (
          <>
            {videos.length === 0 && <Aviso texto="Ainda não há vídeos curtos." />}
            {videos.map((v) => (
              <div key={v.id} className="rounded-2xl bg-black p-2">
                <video className="w-full rounded-xl" src={v.media_url} controls playsInline loop preload="metadata" />
                <p className="mt-2 font-semibold">{v.title}</p>
                <p className="text-sm text-purple-200/70">{v.artists?.name ?? "Artista"}</p>
              </div>
            ))}
          </>
        )}

        {page === "artistas" && (
          <>
            {artistas.length === 0 && <Aviso texto="Artistas em breve." />}
            {artistas.map((a) => (
              <div key={a.id} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex h-14 w-14 flex-none items-center justify-center overflow-hidden rounded-full bg-purple-600 font-bold">
                  {a.photo_url ? <img src={a.photo_url} alt="" className="h-full w-full object-cover" /> : a.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{a.name}</p>
                  <p className="text-sm text-purple-200/70">{a.followers} seguidores · {a.plays} plays</p>
                  {a.bio && <p className="mt-1 text-sm text-purple-100/80">{a.bio}</p>}
                </div>
                <button onClick={() => seguir(a.id)} className={`rounded-lg px-3 py-2 text-sm font-semibold ${seguidos.has(a.id) ? "bg-white/10" : "bg-purple-600"}`}>
                  {seguidos.has(a.id) ? "Seguindo" : "Seguir"}
                </button>
              </div>
            ))}
          </>
        )}

        {page === "servicos" && (
          <>
            <p className="text-sm text-purple-200/70">Os valores podem mudar. Confirma sempre no WhatsApp.</p>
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
          </>
        )}

        {page === "perfil" && <Perfil />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-white/10 bg-[#07050c] text-xs">
        {pages.map((p) => (
          <button key={p} onClick={() => setPage(p)} className={`flex-1 py-3 ${page === p ? "font-bold text-amber-300" : "text-purple-200/70"}`}>
            {nomes[p]}
          </button>
        ))}
      </nav>
    </div>
  );
      }
