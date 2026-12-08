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

export default function NovidadesSeguidos() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    async function carregar() {
      const u = await utilizadorAtual();
      if (!u) {
        setCarregado(true);
        return;
      }
      const { data: seguindo } = await supabase.from("follows").select("artist_id").eq("follower_id", u.id);
      const ids = (seguindo ?? []).map((r) => r.artist_id);
      if (ids.length === 0) {
        setTracks([]);
        setCarregado(true);
        return;
      }
      const { data } = await supabase
        .from("tracks")
        .select("id,title,kind,media_url,plays,artists(name)")
        .in("artist_id", ids)
        .order("created_at", { ascending: false })
        .limit(20);
      setTracks((data as unknown as Track[]) ?? []);
      setCarregado(true);
    }
    carregar();
  }, []);

  if (!carregado) return <p className="text-sm text-purple-200/60">A carregar...</p>;

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold">Novidades de quem sigo</h2>
      {tracks.length === 0 && <Vazio texto="Quando seguires artistas, as novidades deles aparecem aqui." />}
      {tracks.map((t) => (
        <Faixa key={t.id} track={t} />
      ))}
    </section>
  );
             }
