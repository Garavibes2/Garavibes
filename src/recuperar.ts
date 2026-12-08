import { supabase } from "./supabase";

const SITE = "https://garavibes-854u.vercel.app";

export async function pedirRecuperacao(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: SITE,
  });
  if (error) throw new Error(error.message);
}

export async function definirNovaSenha(senha: string) {
  if (senha.length < 6) throw new Error("A senha tem de ter pelo menos 6 caracteres.");
  const { error } = await supabase.auth.updateUser({ password: senha });
  if (error) throw new Error(error.message);
    }
