"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import {
  BUCKET_ARQUIVOS_BIBLIOTECA,
  BUCKET_IMAGENS_BIBLIOTECA,
  LIMITE_CONTEUDO_ANOTACAO,
  LIMITE_LEGENDA,
  LIMITE_TITULO,
  normalizarCategoriaBiblioteca,
  validarArquivoBiblioteca,
  validarLoteImagensBiblioteca,
  validarUrlReferencia,
} from "@/lib/bibliotecaValidacoes.mjs";

const CAMINHO_BIBLIOTECA = "/inicio/biblioteca";

function uuidValido(valor) {
  return (
    typeof valor === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valor)
  );
}

function limparTextoOpcional(valor, limite) {
  if (typeof valor !== "string") return { valor: null };
  const limpo = valor.trim();
  if (!limpo) return { valor: null };
  if (limpo.length > limite) {
    return { erro: `O texto deve ter no máximo ${limite} caracteres.` };
  }
  return { valor: limpo };
}

function limparTextoObrigatorio(valor, limite, nomeCampo) {
  if (typeof valor !== "string" || !valor.trim()) {
    return { erro: `Informe ${nomeCampo}.` };
  }
  const limpo = valor.trim();
  if (limpo.length > limite) {
    return { erro: `${nomeCampo} deve ter no máximo ${limite} caracteres.` };
  }
  return { valor: limpo };
}

function tituloPadraoArquivo(nomeArquivo) {
  if (typeof nomeArquivo !== "string" || !nomeArquivo.trim()) return "Arquivo";
  const semExtensao = nomeArquivo.trim().replace(/\.[^/.]+$/, "").trim();
  return (semExtensao || nomeArquivo.trim()).slice(0, LIMITE_TITULO);
}

async function obterUsuarioAutenticado() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { erro: "Faça login para continuar." };
  }

  return { supabase, user };
}

export async function adicionarFotosBiblioteca(estadoAnterior, formData) {
  const arquivos = formData
    .getAll("fotos")
    .filter((arquivo) => arquivo instanceof File && arquivo.size > 0);

  const validacaoLote = validarLoteImagensBiblioteca(arquivos);
  if (validacaoLote.erro) {
    return { success: false, message: validacaoLote.erro };
  }

  const categoriaValidada = normalizarCategoriaBiblioteca(formData.get("categoria"));
  if (categoriaValidada.erro) {
    return { success: false, message: categoriaValidada.erro };
  }

  const titulosLista = formData.getAll("titulos");
  const legendasLista = formData.getAll("legendas");
  const tituloUnico = formData.get("titulo");
  const legendaUnica = formData.get("legenda");

  const metadados = [];
  for (let i = 0; i < validacaoLote.itens.length; i += 1) {
    const brutoTitulo =
      titulosLista.length > i ? titulosLista[i] : validacaoLote.itens.length === 1 ? tituloUnico : "";
    const brutoLegenda =
      legendasLista.length > i ? legendasLista[i] : legendaUnica;

    const tituloLimpo = limparTextoOpcional(brutoTitulo, LIMITE_TITULO);
    if (tituloLimpo.erro) {
      return { success: false, message: `Título inválido: ${tituloLimpo.erro}` };
    }

    const legendaLimpa = limparTextoOpcional(brutoLegenda, LIMITE_LEGENDA);
    if (legendaLimpa.erro) {
      return { success: false, message: `Legenda inválida: ${legendaLimpa.erro}` };
    }

    metadados.push({
      titulo: tituloLimpo.valor,
      legenda: legendaLimpa.valor,
    });
  }

  const auth = await obterUsuarioAutenticado();
  if (auth.erro) return { success: false, message: auth.erro };
  const { supabase, user } = auth;

  const arquivosEnviados = [];
  const registros = [];

  for (let i = 0; i < validacaoLote.itens.length; i += 1) {
    const item = validacaoLote.itens[i];
    const caminhoArquivo = `${user.id}/biblioteca/${crypto.randomUUID()}.${item.extensao}`;

    const { error } = await supabase.storage
      .from(BUCKET_IMAGENS_BIBLIOTECA)
      .upload(caminhoArquivo, item.arquivo, {
        contentType: item.arquivo.type,
        upsert: false,
      });

    if (error) {
      if (arquivosEnviados.length > 0) {
        await supabase.storage.from(BUCKET_IMAGENS_BIBLIOTECA).remove(arquivosEnviados);
      }
      console.error("Erro ao enviar imagem para a Biblioteca:", error.message);
      return {
        success: false,
        message: "Não foi possível enviar todas as imagens. Tente novamente.",
      };
    }

    arquivosEnviados.push(caminhoArquivo);
    registros.push({
      usuario_id: user.id,
      tipo: "imagem",
      bucket_arquivo: BUCKET_IMAGENS_BIBLIOTECA,
      caminho_arquivo: caminhoArquivo,
      nome_arquivo:
        typeof item.arquivo.name === "string"
          ? item.arquivo.name.trim().slice(0, 255) || null
          : null,
      tipo_mime: item.arquivo.type,
      tamanho_bytes: item.arquivo.size,
      titulo: metadados[i].titulo,
      legenda: metadados[i].legenda,
      categoria: categoriaValidada.categoria,
    });
  }

  const { error: erroCadastro } = await supabase
    .from("fotos_biblioteca")
    .insert(registros);

  if (erroCadastro) {
    await supabase.storage.from(BUCKET_IMAGENS_BIBLIOTECA).remove(arquivosEnviados);
    console.error("Erro ao registrar imagens da Biblioteca:", erroCadastro.message);
    return {
      success: false,
      message: "As imagens foram enviadas, mas não foi possível salvá-las na Biblioteca.",
    };
  }

  revalidatePath(CAMINHO_BIBLIOTECA);
  return {
    success: true,
    message:
      arquivos.length === 1
        ? "Imagem adicionada à Biblioteca com sucesso."
        : `${arquivos.length} imagens adicionadas à Biblioteca com sucesso.`,
  };
}

export async function adicionarLinkBiblioteca(estadoAnterior, formData) {
  const tituloValidado = limparTextoObrigatorio(
    formData.get("titulo"),
    LIMITE_TITULO,
    "o título do link"
  );
  if (tituloValidado.erro) {
    return { success: false, message: tituloValidado.erro };
  }

  const urlValidada = validarUrlReferencia(formData.get("url"));
  if (urlValidada.erro) {
    return { success: false, message: urlValidada.erro };
  }

  const legendaValidada = limparTextoOpcional(formData.get("legenda"), LIMITE_LEGENDA);
  if (legendaValidada.erro) {
    return { success: false, message: `Descrição inválida: ${legendaValidada.erro}` };
  }

  const categoriaValidada = normalizarCategoriaBiblioteca(formData.get("categoria"));
  if (categoriaValidada.erro) {
    return { success: false, message: categoriaValidada.erro };
  }

  const auth = await obterUsuarioAutenticado();
  if (auth.erro) return { success: false, message: auth.erro };
  const { supabase, user } = auth;

  const { error } = await supabase.from("fotos_biblioteca").insert({
    usuario_id: user.id,
    tipo: "link",
    titulo: tituloValidado.valor,
    url: urlValidada.url,
    legenda: legendaValidada.valor,
    categoria: categoriaValidada.categoria,
  });

  if (error) {
    console.error("Erro ao cadastrar link na Biblioteca:", error.message);
    return {
      success: false,
      message: "Não foi possível salvar o link na Biblioteca.",
    };
  }

  revalidatePath(CAMINHO_BIBLIOTECA);
  return { success: true, message: "Link adicionado à Biblioteca com sucesso." };
}

export async function adicionarArquivoBiblioteca(estadoAnterior, formData) {
  const arquivo = formData.get("arquivo");
  if (!(arquivo instanceof File) || arquivo.size <= 0) {
    return { success: false, message: "Selecione um arquivo para enviar." };
  }

  const validacaoArquivo = validarArquivoBiblioteca(arquivo);
  if (validacaoArquivo.erro) {
    return { success: false, message: validacaoArquivo.erro };
  }

  const tituloBruto = formData.get("titulo");
  const tituloOpcional = limparTextoOpcional(tituloBruto, LIMITE_TITULO);
  if (tituloOpcional.erro) {
    return { success: false, message: `Título inválido: ${tituloOpcional.erro}` };
  }

  const legendaValidada = limparTextoOpcional(formData.get("legenda"), LIMITE_LEGENDA);
  if (legendaValidada.erro) {
    return { success: false, message: `Descrição inválida: ${legendaValidada.erro}` };
  }

  const categoriaValidada = normalizarCategoriaBiblioteca(formData.get("categoria"));
  if (categoriaValidada.erro) {
    return { success: false, message: categoriaValidada.erro };
  }

  const auth = await obterUsuarioAutenticado();
  if (auth.erro) return { success: false, message: auth.erro };
  const { supabase, user } = auth;

  const caminhoArquivo = `${user.id}/biblioteca/${crypto.randomUUID()}.${validacaoArquivo.extensao}`;

  const { error: erroUpload } = await supabase.storage
    .from(BUCKET_ARQUIVOS_BIBLIOTECA)
    .upload(caminhoArquivo, arquivo, {
      contentType: validacaoArquivo.tipoMime,
      upsert: false,
    });

  if (erroUpload) {
    console.error("Erro ao enviar arquivo para a Biblioteca:", erroUpload.message);
    return {
      success: false,
      message:
        "Não foi possível enviar o arquivo. Verifique se o bucket arquivos-biblioteca está configurado no Supabase Storage.",
    };
  }

  const tituloFinal =
    tituloOpcional.valor || tituloPadraoArquivo(validacaoArquivo.nomeArquivo);

  const { error: erroCadastro } = await supabase.from("fotos_biblioteca").insert({
    usuario_id: user.id,
    tipo: "arquivo",
    bucket_arquivo: BUCKET_ARQUIVOS_BIBLIOTECA,
    caminho_arquivo: caminhoArquivo,
    nome_arquivo: validacaoArquivo.nomeArquivo,
    tipo_mime: validacaoArquivo.tipoMime,
    tamanho_bytes: arquivo.size,
    titulo: tituloFinal,
    legenda: legendaValidada.valor,
    categoria: categoriaValidada.categoria,
  });

  if (erroCadastro) {
    await supabase.storage.from(BUCKET_ARQUIVOS_BIBLIOTECA).remove([caminhoArquivo]);
    console.error("Erro ao registrar arquivo na Biblioteca:", erroCadastro.message);
    return {
      success: false,
      message: "O arquivo foi enviado, mas não foi possível salvá-lo na Biblioteca.",
    };
  }

  revalidatePath(CAMINHO_BIBLIOTECA);
  return {
    success: true,
    message: "Arquivo adicionado à Biblioteca com sucesso.",
  };
}

export async function adicionarAnotacaoBiblioteca(estadoAnterior, formData) {
  const tituloValidado = limparTextoObrigatorio(
    formData.get("titulo"),
    LIMITE_TITULO,
    "o título da anotação"
  );
  if (tituloValidado.erro) {
    return { success: false, message: tituloValidado.erro };
  }

  const conteudoValidado = limparTextoObrigatorio(
    formData.get("conteudo"),
    LIMITE_CONTEUDO_ANOTACAO,
    "o texto da anotação"
  );
  if (conteudoValidado.erro) {
    return { success: false, message: conteudoValidado.erro };
  }

  const categoriaValidada = normalizarCategoriaBiblioteca(formData.get("categoria"));
  if (categoriaValidada.erro) {
    return { success: false, message: categoriaValidada.erro };
  }

  const auth = await obterUsuarioAutenticado();
  if (auth.erro) return { success: false, message: auth.erro };
  const { supabase, user } = auth;

  const { error } = await supabase.from("fotos_biblioteca").insert({
    usuario_id: user.id,
    tipo: "anotacao",
    titulo: tituloValidado.valor,
    conteudo: conteudoValidado.valor,
    categoria: categoriaValidada.categoria,
  });

  if (error) {
    console.error("Erro ao cadastrar anotação na Biblioteca:", error.message);
    return {
      success: false,
      message: "Não foi possível salvar a anotação na Biblioteca.",
    };
  }

  revalidatePath(CAMINHO_BIBLIOTECA);
  return {
    success: true,
    message: "Anotação adicionada à Biblioteca com sucesso.",
  };
}

export async function editarReferenciaBiblioteca(referenciaId, estadoAnterior, formData) {
  if (!uuidValido(referenciaId)) {
    return { success: false, message: "Referência inválida." };
  }

  const auth = await obterUsuarioAutenticado();
  if (auth.erro) return { success: false, message: auth.erro };
  const { supabase, user } = auth;

  const { data: existente, error: erroBusca } = await supabase
    .from("fotos_biblioteca")
    .select("id, tipo, nome_arquivo")
    .eq("id", referenciaId)
    .eq("usuario_id", user.id)
    .single();

  if (erroBusca || !existente) {
    return { success: false, message: "Referência não encontrada." };
  }

  const categoriaValidada = normalizarCategoriaBiblioteca(formData.get("categoria"));
  if (categoriaValidada.erro) {
    return { success: false, message: categoriaValidada.erro };
  }

  const atualizacao = {
    categoria: categoriaValidada.categoria,
    atualizado_em: new Date().toISOString(),
  };

  if (existente.tipo === "imagem") {
    const tituloLimpo = limparTextoOpcional(formData.get("titulo"), LIMITE_TITULO);
    if (tituloLimpo.erro) {
      return { success: false, message: `Título inválido: ${tituloLimpo.erro}` };
    }
    const legendaLimpa = limparTextoOpcional(formData.get("legenda"), LIMITE_LEGENDA);
    if (legendaLimpa.erro) {
      return { success: false, message: `Legenda inválida: ${legendaLimpa.erro}` };
    }
    atualizacao.titulo = tituloLimpo.valor;
    atualizacao.legenda = legendaLimpa.valor;
  } else if (existente.tipo === "link") {
    const tituloValidado = limparTextoObrigatorio(
      formData.get("titulo"),
      LIMITE_TITULO,
      "o título do link"
    );
    if (tituloValidado.erro) {
      return { success: false, message: tituloValidado.erro };
    }
    const urlValidada = validarUrlReferencia(formData.get("url"));
    if (urlValidada.erro) {
      return { success: false, message: urlValidada.erro };
    }
    const legendaLimpa = limparTextoOpcional(formData.get("legenda"), LIMITE_LEGENDA);
    if (legendaLimpa.erro) {
      return { success: false, message: `Descrição inválida: ${legendaLimpa.erro}` };
    }
    atualizacao.titulo = tituloValidado.valor;
    atualizacao.url = urlValidada.url;
    atualizacao.legenda = legendaLimpa.valor;
  } else if (existente.tipo === "arquivo") {
    const tituloBruto = formData.get("titulo");
    const tituloOpcional = limparTextoOpcional(tituloBruto, LIMITE_TITULO);
    if (tituloOpcional.erro) {
      return { success: false, message: `Título inválido: ${tituloOpcional.erro}` };
    }
    const legendaLimpa = limparTextoOpcional(formData.get("legenda"), LIMITE_LEGENDA);
    if (legendaLimpa.erro) {
      return { success: false, message: `Descrição inválida: ${legendaLimpa.erro}` };
    }
    atualizacao.titulo =
      tituloOpcional.valor || tituloPadraoArquivo(existente.nome_arquivo);
    atualizacao.legenda = legendaLimpa.valor;
  } else if (existente.tipo === "anotacao") {
    const tituloValidado = limparTextoObrigatorio(
      formData.get("titulo"),
      LIMITE_TITULO,
      "o título da anotação"
    );
    if (tituloValidado.erro) {
      return { success: false, message: tituloValidado.erro };
    }
    const conteudoValidado = limparTextoObrigatorio(
      formData.get("conteudo"),
      LIMITE_CONTEUDO_ANOTACAO,
      "o texto da anotação"
    );
    if (conteudoValidado.erro) {
      return { success: false, message: conteudoValidado.erro };
    }
    atualizacao.titulo = tituloValidado.valor;
    atualizacao.conteudo = conteudoValidado.valor;
  } else {
    return { success: false, message: "Tipo de referência inválido." };
  }

  const { data: atualizado, error: erroUpdate } = await supabase
    .from("fotos_biblioteca")
    .update(atualizacao)
    .eq("id", referenciaId)
    .eq("usuario_id", user.id)
    .select("id")
    .maybeSingle();

  if (erroUpdate || !atualizado) {
    console.error("Erro ao atualizar referência da Biblioteca:", erroUpdate?.message);
    return {
      success: false,
      message: "Não foi possível atualizar esta referência.",
    };
  }

  revalidatePath(CAMINHO_BIBLIOTECA);
  return {
    success: true,
    message: "Referência atualizada com sucesso.",
  };
}

export async function excluirReferenciaBiblioteca(referenciaId) {
  if (!uuidValido(referenciaId)) {
    return { success: false, message: "Referência inválida." };
  }

  const auth = await obterUsuarioAutenticado();
  if (auth.erro) return { success: false, message: auth.erro };
  const { supabase, user } = auth;

  const { data: referencia, error: erroConsulta } = await supabase
    .from("fotos_biblioteca")
    .select("id, tipo, caminho_arquivo, bucket_arquivo")
    .eq("id", referenciaId)
    .eq("usuario_id", user.id)
    .single();

  if (erroConsulta || !referencia) {
    return { success: false, message: "Referência não encontrada." };
  }

  const { error: erroExclusao } = await supabase
    .from("fotos_biblioteca")
    .delete()
    .eq("id", referenciaId)
    .eq("usuario_id", user.id);

  if (erroExclusao) {
    console.error("Erro ao excluir referência da Biblioteca:", erroExclusao.message);
    return {
      success: false,
      message: "Não foi possível excluir a referência.",
    };
  }

  if (referencia.caminho_arquivo) {
    const bucket = referencia.bucket_arquivo || BUCKET_IMAGENS_BIBLIOTECA;
    const { error: erroRemocao } = await supabase.storage
      .from(bucket)
      .remove([referencia.caminho_arquivo]);

    if (erroRemocao) {
      console.error("Erro ao remover arquivo da Biblioteca:", erroRemocao.message);
      revalidatePath(CAMINHO_BIBLIOTECA);
      return {
        success: true,
        message:
          "Referência removida da Biblioteca, mas o arquivo não pôde ser removido do armazenamento.",
      };
    }
  }

  revalidatePath(CAMINHO_BIBLIOTECA);
  return {
    success: true,
    message: "Referência excluída da Biblioteca com sucesso.",
  };
}

export async function excluirFotoBiblioteca(referenciaId) {
  return excluirReferenciaBiblioteca(referenciaId);
}
