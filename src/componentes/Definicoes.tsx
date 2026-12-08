import { useState } from "react";

type Idioma = "pt" | "en" | "fr";
type Tema = "escuro" | "claro";

const IDIOMAS: { id: Idioma; nome: string }[] = [
  { id: "pt", nome: "Português" },
  { id: "en", nome: "English" },
  { id: "fr", nome: "Français" },
];

export default function Definicoes({ onSair }: { onSair: () => void }) {
  const [idioma, setIdioma] = useState<Idioma>("pt");
  const [tema, setTema] = useState<Tema>("escuro");
  const [aviso, setAviso] = useState("");

  function mudarTema(t: Tema) {
    setTema(t);
    document.documentElement.classList.toggle("claro", t === "claro");
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-black">Definições</h2>

      <div className="space-y-3 rounded-2xl border border-white/10 bg-[#120b1d] p-4">
        <p className="font-bold">Idioma</p>
        <div className="flex gap-2">
          {IDIOMAS.map((i) => (
            <button
              key={i.id}
              onClick={() => setIdioma(i.id)}
              className={`flex-1 rounded-xl p-3 text-sm font-bold ${idioma === i.id ? "bg-purple-600" : "bg-white/10"}`}
            >
              {i.nome}
            </button>
          ))}
        </div>
        <p className="text-xs text-purple-200/60">A tradução completa do site chega numa fase seguinte.</p>
      </div>

      <div className="space-y-3 rounded-2xl border border-white/10 bg-[#120b1d] p-4">
        <p className="font-bold">Tema</p>
        <div className="flex gap-2">
          <button onClick={() => mudarTema("escuro")} className={`flex-1 rounded-xl p-3 text-sm font-bold ${tema === "escuro" ? "bg-purple-600" : "bg-white/10"}`}>
            Escuro
          </button>
          <button onClick={() => mudarTema("claro")} className={`flex-1 rounded-xl p-3 text-sm font-bold ${tema === "claro" ? "bg-purple-600" : "bg-white/10"}`}>
            Claro
          </button>
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-white/10 bg-[#120b1d] p-4">
        <p className="font-bold">Conta</p>
        <button
          onClick={() => {
            setAviso("");
            onSair();
          }}
          className="w-full rounded-xl border border-red-400/40 p-3 text-sm font-bold text-red-300"
        >
          Terminar sessão
        </button>
        {aviso && <p className="text-sm text-amber-300">{aviso}</p>}
      </div>
    </div>
  );
                                                }
