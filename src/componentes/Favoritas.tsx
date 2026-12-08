import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import { utilizadorAtual } from "../publicar";
import Faixa, { Vazio } from "./Faixa";

type Track = {
  id: string;
  title: string;
  kind: "audio" | "video";
  media_url: string;
  plays: number;
  artists: { name: string } | null;
};

export default function Favoritas() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    async function carregar() {
      const u = await utilizadorAtual();
      if (!u) {
        setCarregado(true);
        return;
      }
      const { data } = await supabase
        .from("track_likes")
        .select("created_at, tracks(id,title,kind,media_url,plays,artists(name))")
        .eq("user_id", u.id)
        .order("created_at", { ascending: false });
      const lista = (data ?? [])
        .map((r) => r.tracks as unknown as Track | null)
        .filter((t): t is Track => t !== null);
      setTracks(lista);
      setCarregado(true);
    }
    carregar();
  }, []);

  if (!carregado) return <p className="text-sm text-purple-200/60">A carregar...</p>;

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold">As minhas favoritas</h2>
      {tracks.length === 0 && <Vazio texto="Ainda não gostaste de nenhuma música." />}
      {tracks.map((t) => (
        <Faixa key={t.id} track={t} />
      ))}
    </section>
  );
      }
