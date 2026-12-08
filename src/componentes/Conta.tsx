import { useEffect, useState } from "react";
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
} from "../publicar";
import { Capa } from "./Faixa";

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

export default function Conta({ onPolitica }: { onPolitica: () => void }) {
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
