import { supabase } from "./supabase";
import { utilizadorAtual } from "./publicar";

export async function definirUsername(username: string) {
  const user = await utilizadorAtual();
  if (!user) throw new Error("Entra primeiro.");
  const limpo = username.trim().toLowerCase().replace(/^@/, "");
  if (!/^[a-z0-9_]{3,20}$/.test(limpo)) {
    throw new Error("O @nome deve ter entre 3 e 20 caracteres: letras, números ou _.");
  }
  const { error } = await supabase.from("artists").update({ username: limpo }).eq("id", user.id);
  if (error) {
    if (error.message.includes("duplicate")) throw new Error("Esse @nome já existe. Escolhe outro.");
    throw new Error(error.message);
  }
  return limpo;
}

export async function perfilPorUsername(username: string) {
  const { data, error } = await supabase
    .from("artists")
    .select("id,name,bio,photo_url,username")
    .eq("username", username.toLowerCase())
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}
