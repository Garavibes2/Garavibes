import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import { utilizadorAtual } from "../publicar";
import Faixa, { Vazio } from "./Faixa";

type Playlist = { id: string; nome: string };

type Track = {
  id: string;
  title: string;
  kind: "audio" | "video";
  media_url: string;
  plays: number;
  artists: { name: string } | null;
};

export default function Playlists() {
  const [listas, setListas] = useState<Playlist[]>([]);
  const [abertaId, setAbertaId] = useState<string | null>(null);
  const [faixas, setFaixas] = useState<Track[]>([]);
  const [novoNome, setNovoNome] = useState("");
  const [msg, setMsg] = useState("");

  async function carregarListas() {
    const u = await utilizadorAtual();
    if (!u) return;
    const { data } = await supabase.from("playlists").select("id,nome").eq("user_id", u.id).order("created_at", { ascending: false });
    setListas((data as Playlist[]) ?? []);
  }

  async function carregarFaixas(id: string) {
    const { data } = await supabase
      .from("playlist_tracks")
      .select("tracks(id,title,kind,media_url,plays,artists(name))")
      .eq("playlist_id", id);
    const lista = (data ?? [])
      .map((r) => r.tracks as unknown as Track | null)
      .filter((t): t is Track => t !== null);
    setFaixas(lista);
  }

  useEffect(() => {
    carregarListas();
  }, []);

  async function criar() {
    setMsg("");
    const nome = novoNome.trim();
    if (nome.length < 1) {
      setMsg("Escreve um nome para a playlist.");
      return;
    }
    const u = await utilizadorAtual();
    if (!u) {
      setMsg("Entra na conta para criar playlists.");
      return;
    }
    const { error } = await supabase.from("playlists").insert({ user_id: u.id, nome });
    if (error) setMsg(error.message);
    else {
      setNovoNome("");
      carregarListas();
    }
  }

  async function apagar(id: string) {
    if (!window.confirm("Apagar esta playlist?")) return;
    await supabase.from("playlists").delete().eq("id", id);
    if (abertaId === id) setAbertaId(null);
    carregarListas();
  }

  async function removerFaixa(trackId: string) {
    if (!abertaId) return;
    await supabase.from("playlist_tracks").delete().eq("playlist_id", abertaId).eq("track_id", trackId);
    carregarFaixas(abertaId);
  }

  function abrir(id: string) {
    setAbertaId(id);
    carregarFaixas(id);
  }

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold">As minhas playlists</h2>

      <div className="flex gap-2">
        <input
          className="flex-1 rounded-xl bg-white/10 p-3 text-sm"
          placeholder="Nome da nova playlist"
          value={novoNome}
          onChange={(e) => setNovoNome(e.target.value)}
        />
        <button onClick={criar} className="rounded-xl bg-purple-600 px-4 text-sm font-bold">Criar</button>
      </div>
      {msg && <p className="text-sm text-amber-300">{msg}</p>}

      {listas.length === 0 && <Vazio texto="Ainda não tens playlists." />}

      {listas.map((l) => (
        <div key={l.id} className="space-y-3 rounded-2xl border border-white/10 bg-[#120b1d] p-4">
          <div className="flex items-center justify-between gap-2">
            <button onClick={() => (abertaId === l.id ? setAbertaId(null) : abrir(l.id))} className="min-w-0 flex-1 truncate text-left font-bold">
              {l.nome}
            </button>
            <button onClick={() => apagar(l.id)} className="rounded-lg bg-red-700 px-3 py-2 text-xs font-bold">Apagar</button>
          </div>

          {abertaId === l.id && (
            <div className="space-y-3">
              {faixas.length === 0 && <p className="text-xs text-purple-200/60">Esta playlist ainda está vazia. Adiciona músicas a partir de Música.</p>}
              {faixas.map((t) => (
                <div key={t.id} className="space-y-2">
                  <Faixa track={t} />
                  <button onClick={() => removerFaixa(t.id)} className="text-xs text-red-300 underline">Remover da playlist</button>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </section>
  );
}
