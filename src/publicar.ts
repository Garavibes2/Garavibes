import { supabase } from "./supabase";

export async function criarConta(nome: string, email: string, senha: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password: senha,
    options: { data: { name: nome } },
  });
  if (error) throw new Error(error.message);
  return data.session !== null;
}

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

export async function meuPerfil() {
  const user = await utilizadorAtual();
  if (!user) return null;
  const { data } = await supabase
    .from("artists")
    .select("id,name,bio,photo_url")
    .eq("id", user.id)
    .maybeSingle();
  return data;
}

export async function enviarFotoPerfil(ficheiro: File): Promise<string> {
  const user = await utilizadorAtual();
  if (!user) throw new Error("Entra primeiro.");
  if (!ficheiro.type.startsWith("image/")) throw new Error("Escolhe uma imagem (JPG, PNG ou WEBP).");
  if (ficheiro.size > 5242880) throw new Error("A foto tem de ter até 5 MB.");

  const seguro = ficheiro.name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9.]/g, "_");
  const caminho = `${user.id}/perfil-${Date.now()}-${seguro}`;

  const envio = await supabase.storage
    .from("media")
    .upload(caminho, ficheiro, { contentType: ficheiro.type });
  if (envio.error) throw new Error("Erro ao enviar a foto: " + envio.error.message);

  return supabase.storage.from("media").getPublicUrl(caminho).data.publicUrl;
}

export async function guardarPerfil(opcoes: { nome: string; bio: string; foto: string }) {
  const user = await utilizadorAtual();
  if (!user) throw new Error("Entra primeiro.");
  const nome = opcoes.nome.trim();
  const bio = opcoes.bio.trim();
  const foto = opcoes.foto.trim();
  if (!nome) throw new Error("Põe o nome artístico.");
  if (nome.length > 80) throw new Error("Nome muito longo (máximo 80 letras).");
  if (bio.length > 500) throw new Error("Bio muito longa (máximo 500 letras).");

  const { error } = await supabase
    .from("artists")
    .update({ name: nome, bio: bio || null, photo_url: foto || null })
    .eq("id", user.id);
  if (error) throw new Error(error.message);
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
