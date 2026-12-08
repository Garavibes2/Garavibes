import { useState } from "react";
import { supabase } from "../supabase";
import { utilizadorAtual } from "../publicar";

export default function Denunciar({ trackId }: { trackId: string }) {
  const [aberto, setAberto] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [msg, setMsg] = useState("");

  async function enviar() {
    setMsg("");
    const u = await utilizadorAtual();
    if (!u) {
      setMsg("Entra na conta para denunciar.");
      return;
    }
    if (motivo.trim().length < 3) {
      setMsg("Escreve o motivo em pelo menos 3 letras.");
      return;
    }
    const { error } = await supabase
      .from("track_reports")
      .insert({ user_id: u.id, track_id: trackId, motivo: motivo.trim() });
    if (error) {
      setMsg(error.message.includes("duplicate") ? "Já denunciaste esta publicação." : error.message);
      return;
    }
    setMsg("Denúncia enviada. Obrigado.");
    setMotivo("");
    setAberto(false);
  }

  return (
    <div className="space-y-2">
      <button onClick={() => setAberto(!aberto)} className="text-xs text-purple-200/60 underline">
        Denunciar
      </button>
      {aberto && (
        <div className="space-y-2 rounded-xl border border-white/10 bg-white/5 p-3">
          <input
            className="w-full rounded-lg bg-white/10 p-2 text-sm"
            placeholder="Qual é o problema?"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
          />
          <button onClick={enviar} className="w-full rounded-lg bg-red-700 p-2 text-sm font-bold">
            Enviar denúncia
          </button>
        </div>
      )}
      {msg && <p className="text-xs text-amber-300">{msg}</p>}
    </div>
  );
               }
