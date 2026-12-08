type Props = {
  nome: string;
  usuario: string;
  bio: string | null;
  foto: string | null;
  seguidores: number;
  verificado?: boolean;
  seguindo: boolean;
  onSeguir: () => void;
};

export default function Perfil({ nome, usuario, bio, foto, seguidores, verificado = false, seguindo, onSeguir }: Props) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-gradient-to-br from-purple-700 via-purple-900 to-[#07050c] p-6 text-center">
        {foto ? (
          <img src={foto} alt="" className="h-24 w-24 rounded-full border-2 border-amber-300 object-cover" />
        ) : (
          <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-amber-300 bg-purple-600 text-3xl font-black">
            {(nome || "?").charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <p className="flex items-center justify-center gap-2 text-xl font-black">
            {nome}
            {verificado && (
              <span className="rounded-full bg-amber-300 px-2 py-0.5 text-xs font-bold text-black">Verificado</span>
            )}
          </p>
          <p className="text-sm text-purple-200/80">@{usuario}</p>
        </div>
        {bio && <p className="max-w-sm text-sm text-purple-100/90">{bio}</p>}
        <div className="flex gap-6 pt-2 text-sm">
          <div>
            <p className="text-lg font-black">{seguidores}</p>
            <p className="text-xs text-purple-200/70">Seguidores</p>
          </div>
        </div>
        <button
          onClick={onSeguir}
          className={`rounded-xl px-6 py-3 text-sm font-bold ${seguindo ? "bg-white/10 text-white" : "bg-amber-300 text-black"}`}
        >
          {seguindo ? "A seguir" : "Seguir"}
        </button>
      </div>
    </div>
  );
            }
