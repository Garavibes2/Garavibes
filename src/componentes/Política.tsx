const POLITICA = [
  { t: "1. Criar conta e perfil", x: "Criar conta de artista e perfil é gratuito. Podes seguir outros artistas e ser seguido por fãs." },
  { t: "2. Quem publica", x: "Só a administração da Gara Vibes publica músicas e vídeos. Os artistas gerem o próprio perfil." },
  { t: "3. Os teus direitos", x: "Continuas a ser o dono das tuas músicas e dos teus vídeos. Ao enviar material, autorizas apenas que ele seja exibido no site, sem transferir os teus direitos." },
  { t: "4. Seguidores e contagens", x: "Os seguidores e as visualizações são contados pela plataforma. Contas falsas ou manipulação podem ser removidas, e a contagem ajustada." },
  { t: "5. Quando há pagamento", x: "Só recebe quem chegar a 5000 seguidores. Antes disso, o campo de recebimento por Express ou IBAN não aparece. A regra incide apenas sobre as visualizações que geram receita: a plataforma fica com 30% e o artista recebe 70%. Os pagamentos só acontecem quando o valor acumulado chegar ao mínimo de 15.000 Kz. Valor provisório, sujeito a revisão. A plataforma não garante rendimentos." },
  { t: "6. Conteúdo", x: "Não envies conteúdo sem autorização dos direitos, nem conteúdo ilegal ou ofensivo. A administração pode remover conteúdo que viole estas regras." },
];

export default function Politica({ onVoltar }: { onVoltar: () => void }) {
  return (
    <div className="space-y-4">
      <button onClick={onVoltar} className="text-sm text-purple-200/70">← Voltar</button>
      <h2 className="text-2xl font-black">Política da Gara Vibes</h2>
      {POLITICA.map((s) => (
        <div key={s.t} className="rounded-2xl border border-white/10 bg-[#120b1d] p-4">
          <p className="font-bold text-amber-300">{s.t}</p>
          <p className="mt-2 text-sm leading-relaxed text-purple-100/80">{s.x}</p>
        </div>
      ))}
      <p className="text-center text-xs text-purple-200/60">
        Em revisão jurídica. Os termos finais serão publicados aqui antes de qualquer pagamento.
      </p>
    </div>
  );
                                                                                  }
