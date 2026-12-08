import { useState } from "react";
import { supabase } from "../supabase";
import { utilizadorAtual } from "../publicar";

export default function AdicionarPlaylist({ trackId }: { trackId: string }) {
  const [aberto, setAberto] = useState(false);
  const [listas, setListas] = useState<{ id: string; nome: string }[]>([]);
  const [msg, setMsg] = useState("");

  async function abrir() {
    setMsg("");
    const u = await utilizadorAtual();
    if (!u) {
      setMsg("Entra na conta para usar playlists.");
      return;
    }
    const { data } = await supabase.from("playlists").select("id,nome").eq("user_id", u.id).order("created_at", { ascending: false });
    setListas((data as { id: string; nome: string }[]) ?? []);
    setAberto(!aberto);
  }

  async function adicionar(playlistId: string, nome: string) {
    setMsg("");
    const { error } = await supabase.from("playlist_tracks").insert({ playlist_id: playlistId, track_id: trackId });
    if (error) {
      setMsg(error.message.includes("duplicate") ? "Já está nessa playlist." : error.message);
    } else {
      setMsg("Adicionada a " + nome + ".");
      setAberto(false);
    }
  }

  return (
    <div className="space-y-2">
      <button onClick={abrir} className="rounded-xl bg-white/10 px-4 py-2 text-sm font-bold">
        + Playlist
      </button>
      {aberto && (
        <div className="space-y-2 rounded-xl border border-white/10 bg-white/5 p-3">
          {listas.length === 0 && <p className="text-xs text-purple-200/60">Ainda não tens playlists. Cria uma na tua conta.</p>}
          {listas.map((l) => (
            <button key={l.id} onClick={() => adicionar(l.id, l.nome)} className="w-full rounded-lg bg-white/10 p-2 text-left text-sm">
              {l.nome}
            </button>
          ))}
        </div>
      )}
      {msg && <p className="text-xs text-amber-300">{msg}</p>}
    </div>
  );
      }
