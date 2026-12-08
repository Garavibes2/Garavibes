import Faixa from "./Faixa";

type Track = {
  id: string;
  title: string;
  kind: "audio" | "video";
  media_url: string;
  plays: number;
  artists: { name: string } | null;
};

export default function Destaques({ tracks }: { tracks: Track[] }) {
  const top = [...tracks]
    .filter((t) => t.plays > 0)
    .sort((a, b) => b.plays - a.plays)
    .slice(0, 10);

  if (top.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-purple-200/60">
        O Top 10 aparece quando as músicas começarem a ser ouvidas.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-black">Top 10 da plataforma</h2>
      <p className="text-xs text-purple-200/60">Ordenado pelas reproduções registadas na Gara Vibes.</p>
      {top.map((t, i) => (
        <div key={t.id} className="flex items-start gap-3">
          <span className="w-6 flex-none pt-4 text-center text-lg font-black text-amber-300">{i + 1}</span>
          <div className="min-w-0 flex-1">
            <Faixa track={t} />
          </div>
        </div>
      ))}
    </div>
  );
  }
