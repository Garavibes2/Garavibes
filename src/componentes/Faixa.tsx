 import { supabase } from "../supabase";
import Partilhar from "./Partilhar";

type Track = {
  id: string;
  title: string;
  kind: "audio" | "video";
  media_url: string;
  plays: number;
  artists: { name: string } | null;
};

export function Capa({ texto, grande = false }: { texto: string; grande?: boolean }) {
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

export default function Faixa({ track }: { track: Track }) {
  const artista = track.artists?.name ?? "Artista";
  return (
    <div className="space-y-3 rounded-2xl border border-white/10 bg-[#120b1d] p-4">
      <div className="flex items-center gap-3">
        <Capa texto={track.title} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{track.title}</p>
          <p className="text-sm text-purple-200/70">
            {artista} · {track.plays} plays
          </p>
        </div>
      </div>
      {track.kind === "video" ? (
        <video className="w-full rounded-xl bg-black" src={track.media_url} controls preload="none" onPlay={() => countPlay(track.id)} />
      ) : (
        <audio className="w-full" src={track.media_url} controls preload="none" onPlay={() => countPlay(track.id)} />
      )}
      <Partilhar titulo={track.title} artista={artista} />
    </div>
  );
}
