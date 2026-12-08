import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import { utilizadorAtual } from "../publicar";

export default function Gostei({ trackId }: { trackId: string }) {
  const [gostei, setGostei] = useState(false);
  const [total, setTotal] = useState(0);
  const [msg, setMsg] = useState("");
  const [a_guardar, setAGuardar] = useState(false);

  async function carregar() {
    const { data } = await supabase.from("track_like_counts").select("likes").eq("track_id", trackId).maybeSingle();
    setTotal(data?.likes ?? 0);
    const u = await utilizadorAtual();
    if (u) {
      const { data: meu } = await supabase
        .from("track_likes")
        .select("track_id")
        .eq("track_id", trackId)
        .eq("user_id", u.id)
        .maybeSingle();
      setGostei(!!meu);
    } else {
      setGostei(false);
    }
  }

  useEffect(() => {
    carregar();
  }, [trackId]);

  async function alternar() {
    setMsg("");
    const u = await utilizadorAtual();
    if (!u) {
      setMsg("Entra na conta para gostar.");
      return;
    }
    setAGuardar(true);
    if (gostei) {
      const { error } = await supabase.from("track_likes").delete().eq("track_id", trackId).eq("user_id", u.id);
      if (error) setMsg(error.message);
    } else {
      const { error } = await supabase.from("track_likes").insert({ track_id: trackId, user_id: u.id });
      if (error) setMsg(error.message);
    }
    setAGuardar(false);
    carregar();
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={alternar}
        disabled={a_guardar}
        className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-transform active:scale-90 ${
          gostei ? "bg-pink-600" : "bg-white/10"
        }`}
      >
        <span className={gostei ? "scale-110" : ""}>{gostei ? "❤️" : "🤍"}</span>
        {total}
      </button>
      {msg && <p className="text-xs text-amber-300">{msg}</p>}
    </div>
  );
        }
