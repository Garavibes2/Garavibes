import { useState } from "react";
import Faixa, { Capa, Vazio } from "./Faixa";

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

export default function Pesquisa({ tracks, artistas }: { tracks: Track[]; artistas: Artista[] }) {
  const [termo, setTermo] = useState("");
  const q = termo.trim().toLowerCase();

  const musicas = q
    ? tracks.filter((t) => t.title.toLowerCase().includes(q) || (t.artists?.name ?? "").toLowerCase().includes(q))
    : [];
  const pessoas = q ? artistas.filter((a) => a.name.toLowerCase().includes(q)) : [];

  return (
    <div className="space-y-4">
      <input
        className="w-full rounded-2xl border border-white/10 bg-[#120b1d] p-4 text-base"
        placeholder="Pesquisar músicas, vídeos ou artistas"
        value={termo}
        onChange={(e) => setTermo(e.target.value)}
      />

      {!q && <p className="text-sm text-purple-200/60">Escreve um título, um artista ou um nome para começar.</p>}

      {q && pessoas.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold">Artistas</h2>
          {pessoas.map((a) => (
            <div key={a.id} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#120b1d] p-3">
              {a.photo_url ? (
                <img src={a.photo_url} alt="" className="h-12 w-12 rounded-xl object-cover" />
              ) : (
                <Capa texto={a.name} />
              )}
              <div className="min-w-0">
                <p className="truncate font-bold">{a.name}</p>
                <p className="text-xs text-purple-200/70">{a.followers} seguidores</p>
              </div>
            </div>
          ))}
        </section>
      )}

      {q && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold">Músicas e vídeos</h2>
          {musicas.length === 0 && <Vazio texto="Nada encontrado para essa pesquisa." />}
          {musicas.map((t) => (
            <Faixa key={t.id} track={t} />
          ))}
        </section>
      )}
    </div>
  );
    }
