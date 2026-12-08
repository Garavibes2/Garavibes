import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import { pedirRecuperacao, definirNovaSenha } from "../recuperar";

export default function Recuperar({ onVoltar }: { onVoltar: () => void }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [modoNovaSenha, setModoNovaSenha] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((evento) => {
      if (evento === "PASSWORD_RECOVERY") setModoNovaSenha(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function enviarLink() {
    setMsg("");
    try {
      await pedirRecuperacao(email);
      setMsg("Enviámos um link para o teu e-mail. Abre-o e segue as instruções.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Erro ao pedir o link.");
    }
  }

  async function guardarSenha() {
    setMsg("");
    try {
      await definirNovaSenha(senha);
      setMsg("Senha alterada! Já podes entrar com a nova senha.");
      setModoNovaSenha(false);
      setSenha("");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Erro ao guardar a senha.");
    }
  }

  if (modoNovaSenha) {
    return (
      <div className="space-y-3 rounded-2xl border border-white/10 bg-[#120b1d] p-4">
        <p className="font-bold">Escolhe a nova senha</p>
        <input
          className="w-full rounded-xl bg-white/10 p-3"
          type="password"
          placeholder="Nova senha (mínimo 6 caracteres)"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />
        <button onClick={guardarSenha} className="w-full rounded-xl bg-purple-600 p-3 font-bold">Guardar nova senha</button>
        {msg && <p className="text-sm text-amber-300">{msg}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl border border-white/10 bg-[#120b1d] p-4">
      <p className="font-bold">Esqueceste a senha?</p>
      <p className="text-xs text-purple-200/60">Escreve o teu e-mail e enviamos um link para definires uma nova senha.</p>
      <input
        className="w-full rounded-xl bg-white/10 p-3"
        placeholder="E-mail"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <button onClick={enviarLink} className="w-full rounded-xl bg-purple-600 p-3 font-bold">Enviar link</button>
      <button onClick={onVoltar} className="w-full text-sm text-purple-200/70">← Voltar</button>
      {msg && <p className="text-sm text-amber-300">{msg}</p>}
    </div>
  );
  }
