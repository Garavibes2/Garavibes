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

export default function Historico() {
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
        .from("play_history")
        .select("played_at, tracks(id,title,kind,media_url,plays,artists(name))")
        .eq("user_id", u.id)
        .order("played_at", { ascending: false })
        .limit(60);
      const vistos = new Set<string>();
      const lista: Track[] = [];
      for (const r of data ?? []) {
        const t = r.tracks as unknown as Track | null;
        if (t && !vistos.has(t.id)) {
          vistos.add(t.id);
          lista.push(t);
        }
      }
      setTracks(lista.slice(0, 20));
      setCarregado(true);
    }
    carregar();
  }, []);

  if (!carregado) return <p className="text-sm text-purple-200/60">A carregar...</p>;

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold">O que ouvi</h2>
      {tracks.length === 0 && <Vazio texto="Ainda não ouviste nada com a sessão iniciada." />}
      {tracks.map((t) => (
        <Faixa key={t.id} track={t} />
      ))}
    </section>
  );
  }
