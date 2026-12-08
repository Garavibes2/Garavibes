import { useState } from "react";

type Page = "inicio" | "musica" | "videos" | "shorts" | "artistas" | "servicos" | "perfil";

const pages: { id: Page; label: string }[] = [
  { id: "inicio", label: "Início" },
  { id: "musica", label: "Música" },
  { id: "videos", label: "Vídeos" },
  { id: "shorts", label: "Shorts" },
  { id: "artistas", label: "Artistas" },
  { id: "servicos", label: "Serviços" },
  { id: "perfil", label: "Perfil" },
];

function EmBreve({ titulo }: { titulo: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
      <h2 className="text-lg font-semibold text-amber-300">{titulo}</h2>
      <p className="mt-2 text-sm text-purple-200/70">Conteúdo em breve.</p>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>("inicio");

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-10 border-b border-white/10 bg-[#07050c]/90 px-4 py-3 backdrop-blur">
        <h1 className="text-xl font-extrabold tracking-tight">
          Gara <span className="text-amber-300">Vibes</span>
        </h1>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 p-4">
        {page === "inicio" && (
          <>
            <section className="rounded-3xl bg-gradient-to-br from-purple-700 to-purple-950 p-6">
              <p className="text-xs uppercase tracking-widest text-amber-300">De Angola para África e para o mundo</p>
              <h2 className="mt-2 text-3xl font-bold">Descobre novos talentos</h2>
              <p className="mt-2 text-purple-100/80">A casa da música e do entretenimento angolano.</p>
            </section>
            <EmBreve titulo="Destaques musicais" />
            <EmBreve titulo="Artistas em evidência" />
            <EmBreve titulo="Novos lançamentos" />
            <EmBreve titulo="Vídeos e Shorts" />
            <EmBreve titulo="Podcasts" />
            <EmBreve titulo="Serviços de promoção" />
          </>
        )}
        {page !== "inicio" && (
          <EmBreve titulo={pages.find((p) => p.id === page)?.label ?? ""} />
        )}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-white/10 bg-[#07050c] text-xs">
        {pages.slice(0, 5).map((p) => (
          <button
            key={p.id}
            onClick={() => setPage(p.id)}
            className={`flex-1 py-3 ${page === p.id ? "font-bold text-amber-300" : "text-purple-200/70"}`}
          >
            {p.label}
          </button>
        ))}
      </nav>
    </div>
  );
      }
