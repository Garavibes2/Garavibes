import { useEffect, useState } from "react";
import { supabase } from "../supabase";

type Item = {
  id: string;
  title: string;
  kind: "audio" | "video";
  created_at: string;
  artists: { name: string } | null;
};

type Denuncia = {
  id: number;
  motivo: string;
  track_id: string;
  tracks: { title: string } | null;
};

type ArtistaAdmin = {
  id: string;
  name: string;
  verificado: boolean;
};

export default function PainelAdmin() {
  const [itens, setItens] = useState<Item[]>([]);
  const [denuncias, setDenuncias] = useState<Denuncia[]>([]);
  const [artistas, setArtistas] = useState<ArtistaAdmin[]>([]);
  const [msg, setMsg] = useState("");

  async function carregar() {
    const { data, error } = await supabase
      .from("tracks")
      .select("id,title,kind,created_at,artists(name)")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) setMsg(error.message);
    else setItens((data as unknown as Item[]) ?? []);

    const d = await supabase
      .from("track_reports")
      .select("id,motivo,track_id,tracks(title)")
      .order("created_at", { ascending: false })
      .limit(100);
    if (!d.error) setDenuncias((d.data as unknown as Denuncia[]) ?? []);

    const a = await supabase.from("artists").select("id,name,verificado").order("name");
    if (!a.error) setArtistas((a.data as ArtistaAdmin[]) ?? []);
  }

  useEffect(() => {
    carregar();
  }, []);

  async function apagar(id: string, titulo: string) {
    if (!window.confirm(`Apagar "${titulo}"? Não se pode desfazer.`)) return;
    setMsg("");
    const { error } = await supabase.from("tracks").delete().eq("id", id);
    if (error) setMsg("Erro ao apagar: " + error.message);
    else {
      setMsg("Apagado.");
      carregar();
    }
  }

  async function arquivar(id: number) {
    setMsg("");
    const { error } = await supabase.from("track_reports").delete().eq("id", id);
    if (error) setMsg("Erro ao arquivar: " + error.message);
    else carregar();
  }

  async function alternarSelo(a: ArtistaAdmin) {
    setMsg("");
    const { error } = await supabase.from("artists").update({ verificado: !a.verificado }).eq("id", a.id);
    if (error) setMsg("Erro no selo: " + error.message);
    else {
      setMsg(a.verificado ? "Selo retirado." : "Selo dado a " + a.name + ".");
      carregar();
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-amber-300/30 bg-[#120b1d] p-4">
      <p className="font-bold text-amber-300">Painel do administrador</p>

      <div className="space-y-2">
        <p className="text-sm font-bold">Denúncias ({denuncias.length})</p>
        {denuncias.length === 0 && <p className="text-xs text-purple-200/60">Nenhuma denúncia.</p>}
        {denuncias.map((d) => (
          <div key={d.id} className="space-y-2 rounded-xl bg-red-950/40 p-3">
            <p className="text-sm font-bold">{d.tracks?.title ?? "Publicação removida"}</p>
            <p className="text-xs text-purple-100/80">Motivo: {d.motivo}</p>
            <div className="flex gap-2">
              <button
                onClick={() => apagar(d.track_id, d.tracks?.title ?? "esta publicação")}
                className="rounded-lg bg-red-700 px-3 py-2 text-xs font-bold"
              >
                Apagar publicação
              </button>
              <button onClick={() => arquivar(d.id)} className="rounded-lg bg-white/10 px-3 py-2 text-xs font-bold">
                Arquivar denúncia
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <p className="text-sm font-bold">Artistas ({artistas.length})</p>
        {artistas.map((a) => (
          <div key={a.id} className="flex items-center justify-between gap-3 rounded-xl bg-white/5 p-3">
            <p className="truncate text-sm font-bold">{a.name}</p>
            <button
              onClick={() => alternarSelo(a)}
              className={`flex-none rounded-lg px-3 py-2 text-xs font-bold ${a.verificado ? "bg-amber-300 text-black" : "bg-white/10"}`}
            >
              {a.verificado ? "Verificado ✓" : "Dar selo"}
            </button>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <p className="text-sm font-bold">Todas as publicações ({itens.length})</p>
        {itens.map((i) => (
          <div key={i.id} className="flex items-center justify-between gap-3 rounded-xl bg-white/5 p-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{i.title}</p>
              <p className="text-xs text-purple-200/60">
                {i.artists?.name ?? "Artista"} · {i.kind === "video" ? "Vídeo" : "Áudio"}
              </p>
            </div>
            <button onClick={() => apagar(i.id, i.title)} className="flex-none rounded-lg bg-red-700 px-3 py-2 text-xs font-bold">
              Apagar
            </button>
          </div>
        ))}
      </div>

      {msg && <p className="text-sm text-amber-300">{msg}</p>}
    </div>
  );
  }
