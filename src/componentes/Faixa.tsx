import { useState } from "react";
import { supabase } from "../supabase";
import { utilizadorAtual } from "../publicar";
import Partilhar from "./Partilhar";
import Gostei from "./Gostei";
import Denunciar from "./Denunciar";
import AdicionarPlaylist from "./AdicionarPlaylist";

type Track = {
  id: string;
  title: string;
  kind: "audio" | "video";
  media_url: string;
  plays: number;
  artists: { name: string } | null;
};

export function Capa({ texto, grande = false, girar = false }: { texto: string; grande?: boolean; girar?: boolean }) {
  return (
    <div
      className={`flex flex-none items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-amber-400 font-black text-white transition-transform ${
        grande ? "h-24 w-24 text-3xl" : "h-14 w-14 text-xl"
      } ${girar ? "animate-spin [animation-duration:6s]" : ""}`}
    >
      {(texto || "?").charAt(0).toUpperCase()}
    </div>
  );
}

export function Vazio({ texto }: { texto: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center text-sm text-purple-200/60">
      {texto}
    </div>
  );
}

export function countPlay(id: string) {
  supabase.rpc("increment_plays", { track_id: id });
}

async function registarHistorico(trackId: string) {
  const u = await utilizadorAtual();
  if (!u) return;
  await supabase.from("play_history").insert({ user_id: u.id, track_id: trackId });
}

export default function Faixa({ track }: { track: Track }) {
  const [a_tocar, setATocar] = useState(false);
  const artista = track.artists?.name ?? "Artista";

  function ao_tocar() {
    setATocar(true);
    countPlay(track.id);
    registarHistorico(track.id);
  }

  return (
    <div className="space-y-3 rounded-2xl border border-white/10 bg-[#120b1d] p-4">
      <div className="flex items-center gap-3">
        <Capa texto={track.title} girar={a_tocar && track.kind === "audio"} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{track.title}</p>
          <p className="text-sm text-purple-200/70">
            {artista} · {track.plays} plays
          </p>
        </div>
      </div>
      {track.kind === "video" ? (
        <video
          className="w-full rounded-xl bg-black"
          src={track.media_url}
          controls
          preload="none"
          onPlay={ao_tocar}
          onPause={() => setATocar(false)}
          onEnded={() => setATocar(false)}
        />
      ) : (
        <audio
          className="w-full"
          src={track.media_url}
          controls
          preload="none"
          onPlay={ao_tocar}
          onPause={() => setATocar(false)}
          onEnded={() => setATocar(false)}
        />
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Gostei trackId={track.id} />
        <Partilhar titulo={track.title} artista={artista} />
        <AdicionarPlaylist trackId={track.id} />
      </div>
      <Denunciar trackId={track.id} />
    </div>
  );
}
