"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

const BUCKET_IMAGENS = "fotos-projetos";
const CAMINHO_BIBLIOTECA = "/inicio/biblioteca";
const TAMANHO_MAXIMO = 5 * 1024 * 1024;

function validarImagem(arquivo) {
  const extensoes = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };

  if (!extensoes[arquivo.type]) return { erro: "Envie imagens nos formatos JPG, PNG ou WebP." };
  if (arquivo.size > TAMANHO_MAXIMO) return { erro: "Cada imagem deve ter no máximo 5 MB." };
  return { extensao: extensoes[arquivo.type] };
}

export async function adicionarFotosBiblioteca(estadoAnterior, formData) {
  const arquivos = formData.getAll("fotos").filter((arquivo) => arquivo instanceof File && arquivo.size > 0);
  if (arquivos.length === 0) return { success: false, message: "Selecione pelo menos uma imagem." };

  const imagensValidadas = arquivos.map((arquivo) => ({ arquivo, validacao: validarImagem(arquivo) }));
  const imagemInvalida = imagensValidadas.find((item) => item.validacao.erro);
  if (imagemInvalida) return { success: false, message: imagemInvalida.validacao.erro };

  const supabase = await createClient();
  const { data: { user }, error: erroAutenticacao } = await supabase.auth.getUser();
  if (erroAutenticacao || !user) return { success: false, message: "Faça login para continuar." };

  const arquivosEnviados = [];
  const registros = [];
  for (const item of imagensValidadas) {
    const caminhoArquivo = `${user.id}/biblioteca/${crypto.randomUUID()}.${item.validacao.extensao}`;
    const { error } = await supabase.storage.from(BUCKET_IMAGENS).upload(caminhoArquivo, item.arquivo, {
      contentType: item.arquivo.type,
      upsert: false,
    });
    if (error) {
      if (arquivosEnviados.length) await supabase.storage.from(BUCKET_IMAGENS).remove(arquivosEnviados);
      console.error("Erro ao enviar imagem para a Biblioteca:", error.message);
      return { success: false, message: "Não foi possível enviar todas as imagens. Tente novamente." };
    }
    arquivosEnviados.push(caminhoArquivo);
    registros.push({ usuario_id: user.id, caminho_arquivo: caminhoArquivo });
  }

  const { error: erroCadastro } = await supabase.from("fotos_biblioteca").insert(registros);
  if (erroCadastro) {
    await supabase.storage.from(BUCKET_IMAGENS).remove(arquivosEnviados);
    console.error("Erro ao registrar imagens da Biblioteca:", erroCadastro.message);
    return { success: false, message: "As imagens foram enviadas, mas não foi possível salvá-las na Biblioteca." };
  }

  revalidatePath(CAMINHO_BIBLIOTECA);
  return { success: true, message: arquivos.length === 1 ? "Imagem adicionada à Biblioteca com sucesso." : `${arquivos.length} imagens adicionadas à Biblioteca com sucesso.` };
}

export async function excluirFotoBiblioteca(fotoId) {
  if (typeof fotoId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(fotoId)) {
    return { success: false, message: "Imagem inválida." };
  }

  const supabase = await createClient();
  const { data: { user }, error: erroAutenticacao } = await supabase.auth.getUser();
  if (erroAutenticacao || !user) return { success: false, message: "Faça login para continuar." };

  const { data: foto, error: erroFoto } = await supabase.from("fotos_biblioteca")
    .select("id, caminho_arquivo").eq("id", fotoId).eq("usuario_id", user.id).single();
  if (erroFoto || !foto) return { success: false, message: "Imagem não encontrada." };

  const { error: erroExclusao } = await supabase.from("fotos_biblioteca")
    .delete().eq("id", fotoId).eq("usuario_id", user.id);
  if (erroExclusao) {
    console.error("Erro ao excluir imagem da Biblioteca:", erroExclusao.message);
    return { success: false, message: "Não foi possível excluir a imagem." };
  }

  const { error: erroRemocao } = await supabase.storage.from(BUCKET_IMAGENS).remove([foto.caminho_arquivo]);
  if (erroRemocao) console.error("Erro ao remover arquivo da Biblioteca:", erroRemocao.message);
  revalidatePath(CAMINHO_BIBLIOTECA);
  return {
    success: true,
    message: erroRemocao ? "Imagem removida da Biblioteca, mas o arquivo não pôde ser removido do armazenamento." : "Imagem excluída da Biblioteca com sucesso.",
  };
}
