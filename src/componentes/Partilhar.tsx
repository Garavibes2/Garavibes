const SITE = "https://garavibes-854u.vercel.app";

export default function Partilhar({ titulo, artista }: { titulo: string; artista: string }) {
  const texto = `Ouve "${titulo}" de ${artista} na Gara Vibes: ${SITE}`;
  const link = `https://wa.me/?text=${encodeURIComponent(texto)}`;

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-4 py-2 text-sm font-bold text-white"
    >
      Partilhar no WhatsApp
    </a>
  );
}
