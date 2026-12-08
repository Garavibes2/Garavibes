import { supabase } from "./supabase";

export async function entrar(email: string, senha: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
  if (error) throw new Error(error.message);
}

export async function sair() {
  await supabase.auth.signOut();
}

export async function utilizadorAtual() {
  const { data } = await supabase.auth.getUser();
  return data.user;
}

export async function ehAdmin(): Promise<boolean> {
  const user = await utilizadorAtual();
  if (!user) return false;
  const { data, error } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id);
  if (error) return false;
  return !!data && data.length > 0;
}

export async function publicar(opcoes: {
  titulo: string;
  tipo: "audio" | "video";
  ficheiro: File;
}) {
  const user = await utilizadorAtual();
  if (!user) throw new Error("Entra primeiro.");
  if (!(await ehAdmin())) throw new Error("Esta conta não é administradora.");

  const { titulo, tipo, ficheiro } = opcoes;
  if (!titulo.trim()) throw new Error("Põe o título.");
  if (ficheiro.size > 52428800) throw new Error("Ficheiro acima de 50 MB.");

  const seguro = ficheiro.name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9.]/g, "_");
  const caminho = `${user.id}/${Date.now()}-${seguro}`;

  const envio = await supabase.storage
    .from("media")
    .upload(caminho, ficheiro, { contentType: ficheiro.type || undefined });
  if (envio.error) throw new Error("Erro no ficheiro: " + envio.error.message);

  const url = supabase.storage.from("media").getPublicUrl(caminho).data.publicUrl;

  const gravacao = await supabase.from("tracks").insert({
    artist_id: user.id,
    title: titulo.trim(),
    kind: tipo,
    media_url: url,
  });
  if (gravacao.error) {
    await supabase.storage.from("media").remove([caminho]);
    throw new Error("Erro ao gravar: " + gravacao.error.message);
  }
    }
