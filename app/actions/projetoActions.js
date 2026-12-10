"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

function dataISOValida(data) {
  if (typeof data !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    return false;
  }

  const [ano, mes, dia] = data.split("-").map(Number);
  const dataUTC = new Date(Date.UTC(ano, mes - 1, dia));

  return (
    dataUTC.getUTCFullYear() === ano &&
    dataUTC.getUTCMonth() === mes - 1 &&
    dataUTC.getUTCDate() === dia
  );
}

export async function atualizarProgressoProjeto(projetoId, estadoAnterior, formData) {
  const progressoRecebido = formData.get("progresso");

  if (
    typeof projetoId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(projetoId) ||
    typeof progressoRecebido !== "string" ||
    !/^(100|[1-9]?[0-9])$/.test(progressoRecebido)
  ) {
    return {
      success: false,
      message: "Informe um progresso válido entre 0 e 100.",
    };
  }

  const progresso = Number(progressoRecebido);
  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return {
      success: false,
      message: "Você precisa estar autenticado.",
    };
  }

  const { data: projeto, error: erroConsulta } = await supabase
    .from("projetos")
    .select("id")
    .eq("id", projetoId)
    .eq("usuario_id", user.id)
    .single();

  if (erroConsulta || !projeto) {
    return {
      success: false,
      message: "Projeto não encontrado ou acesso não autorizado.",
    };
  }

  const { error } = await supabase
    .from("projetos")
    .update({ progresso })
    .eq("id", projetoId)
    .eq("usuario_id", user.id);

  if (error) {
    console.error("Erro ao atualizar progresso:", error.message);

    return {
      success: false,
      message: "Não foi possível atualizar o progresso.",
    };
  }

  revalidatePath(`/inicio/projetos/${projetoId}`);

  return {
    success: true,
    message: "Progresso atualizado com sucesso!",
  };
}

export async function adicionarEtapaProjeto(projetoId, estadoAnterior, formData) {
  const nomeRecebido = formData.get("nome");
  const descricaoRecebida = formData.get("descricao");

  if (
    typeof projetoId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(projetoId) ||
    typeof nomeRecebido !== "string" ||
    !nomeRecebido.trim() ||
    typeof descricaoRecebida !== "string"
  ) {
    return {
      success: false,
      message: "Informe um nome válido para a etapa.",
    };
  }

  const nome = nomeRecebido.trim();
  const descricao = descricaoRecebida.trim() || null;
  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return {
      success: false,
      message: "Você precisa estar autenticado.",
    };
  }

  const { data: projeto, error: erroConsulta } = await supabase
    .from("projetos")
    .select("id")
    .eq("id", projetoId)
    .eq("usuario_id", user.id)
    .single();

  if (erroConsulta || !projeto) {
    return {
      success: false,
      message: "Projeto não encontrado ou acesso não autorizado.",
    };
  }

  const { data: ultimaEtapa, error: erroEtapas } = await supabase
    .from("etapas_projeto")
    .select("ordem")
    .eq("projeto_id", projetoId)
    .order("ordem", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (erroEtapas) {
    return {
      success: false,
      message: "Não foi possível consultar as etapas.",
    };
  }

  const { error } = await supabase.from("etapas_projeto").insert({
    projeto_id: projetoId,
    nome,
    descricao,
    ordem: (ultimaEtapa?.ordem ?? -1) + 1,
  });

  if (error) {
    console.error("Erro ao adicionar etapa:", error.message);

    return {
      success: false,
      message: "Não foi possível adicionar a etapa.",
    };
  }

  revalidatePath(`/inicio/projetos/${projetoId}`);

  return {
    success: true,
    message: "Etapa adicionada com sucesso!",
  };
}

export async function atualizarEtapaProjeto(projetoId, etapaId, formData) {
  const concluidaRecebida = formData.get("concluida");

  const uuidValido = (valor) =>
    typeof valor === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valor);

  if (
    !uuidValido(projetoId) ||
    !uuidValido(etapaId) ||
    !["true", "false"].includes(concluidaRecebida)
  ) {
    return {
      success: false,
      message: "Dados inválidos para atualizar a etapa.",
    };
  }

  const concluida = concluidaRecebida === "true";
  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return {
      success: false,
      message: "Você precisa estar autenticado.",
    };
  }

  const { data: projeto, error: erroConsulta } = await supabase
    .from("projetos")
    .select("id")
    .eq("id", projetoId)
    .eq("usuario_id", user.id)
    .single();

  if (erroConsulta || !projeto) {
    return {
      success: false,
      message: "Projeto não encontrado ou acesso não autorizado.",
    };
  }

  const { data: etapa, error: erroEtapa } = await supabase
    .from("etapas_projeto")
    .update({ concluida })
    .eq("id", etapaId)
    .eq("projeto_id", projetoId)
    .select("id")
    .maybeSingle();

  if (erroEtapa || !etapa) {
    return {
      success: false,
      message: "Não foi possível atualizar a etapa.",
    };
  }

  revalidatePath(`/inicio/projetos/${projetoId}`);

  return {
    success: true,
    message: concluida
      ? "Etapa marcada como concluída!"
      : "Etapa marcada como pendente!",
  };
}

export async function editarEtapaProjeto(projetoId, etapaId, estadoAnterior, formData) {
  const nomeRecebido = formData.get("nome");
  const descricaoRecebida = formData.get("descricao");

  const uuidValido = (valor) =>
    typeof valor === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valor);

  if (
    !uuidValido(projetoId) ||
    !uuidValido(etapaId) ||
    typeof nomeRecebido !== "string" ||
    !nomeRecebido.trim() ||
    typeof descricaoRecebida !== "string"
  ) {
    return {
      success: false,
      message: "Informe um nome válido para a etapa.",
    };
  }

  const nome = nomeRecebido.trim();
  const descricao = descricaoRecebida.trim() || null;
  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return {
      success: false,
      message: "Você precisa estar autenticado.",
    };
  }

  const { data: projeto, error: erroConsulta } = await supabase
    .from("projetos")
    .select("id")
    .eq("id", projetoId)
    .eq("usuario_id", user.id)
    .single();

  if (erroConsulta || !projeto) {
    return {
      success: false,
      message: "Projeto não encontrado ou acesso não autorizado.",
    };
  }

  const { data: etapa, error } = await supabase
    .from("etapas_projeto")
    .update({ nome, descricao })
    .eq("id", etapaId)
    .eq("projeto_id", projetoId)
    .select("id")
    .maybeSingle();

  if (error || !etapa) {
    return {
      success: false,
      message: "Não foi possível editar a etapa.",
    };
  }

  revalidatePath(`/inicio/projetos/${projetoId}`);

  return {
    success: true,
    message: "Etapa atualizada com sucesso!",
  };
}

export async function excluirEtapaProjeto(projetoId, etapaId) {
  const uuidValido = (valor) =>
    typeof valor === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valor);

  if (!uuidValido(projetoId) || !uuidValido(etapaId)) {
    return {
      success: false,
      message: "Identificadores inválidos.",
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return {
      success: false,
      message: "Você precisa estar autenticado.",
    };
  }

  const { data: projeto, error: erroConsulta } = await supabase
    .from("projetos")
    .select("id")
    .eq("id", projetoId)
    .eq("usuario_id", user.id)
    .single();

  if (erroConsulta || !projeto) {
    return {
      success: false,
      message: "Projeto não encontrado ou acesso não autorizado.",
    };
  }

  const { data: etapa, error: erroEtapa } = await supabase
    .from("etapas_projeto")
    .select("id, foto_url")
    .eq("id", etapaId)
    .eq("projeto_id", projetoId)
    .single();

  if (erroEtapa || !etapa) {
    return {
      success: false,
      message: "Etapa não encontrada.",
    };
  }

  const { error: erroExclusao } = await supabase
    .from("etapas_projeto")
    .delete()
    .eq("id", etapaId)
    .eq("projeto_id", projetoId);

  if (erroExclusao) {
    return {
      success: false,
      message: "Não foi possível excluir a etapa.",
    };
  }

  if (etapa.foto_url) {
    const { error: erroRemocao } = await supabase.storage
      .from("fotos-projetos")
      .remove([etapa.foto_url]);

    if (erroRemocao) {
      console.error("Erro ao remover foto da etapa:", erroRemocao.message);
    }
  }

  revalidatePath(`/inicio/projetos/${projetoId}`);

  return {
    success: true,
    message: "Etapa excluída com sucesso!",
  };
}

export async function calcularProgressoPelasEtapas(
  projetoId,
  estadoAnterior,
  formData
) {
  const uuidValido =
    typeof projetoId === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(projetoId);

  if (!uuidValido) {
    return {
      success: false,
      message: "Identificador do projeto inválido.",
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return {
      success: false,
      message: "Você precisa estar autenticado.",
    };
  }

  const { data: projeto, error: erroConsulta } = await supabase
    .from("projetos")
    .select("id")
    .eq("id", projetoId)
    .eq("usuario_id", user.id)
    .single();

  if (erroConsulta || !projeto) {
    return {
      success: false,
      message: "Projeto não encontrado ou acesso não autorizado.",
    };
  }

  const { data: etapas, error: erroEtapas } = await supabase
    .from("etapas_projeto")
    .select("concluida")
    .eq("projeto_id", projetoId);

  if (erroEtapas) {
    return {
      success: false,
      message: "Não foi possível consultar as etapas.",
    };
  }

  if (!etapas || etapas.length === 0) {
    return {
      success: false,
      message: "Adicione pelo menos uma etapa antes de calcular o progresso.",
    };
  }

  const totalEtapas = etapas.length;
  const etapasConcluidas = etapas.filter(
    (etapa) => etapa.concluida
  ).length;

  const progresso = Math.round(
    (etapasConcluidas / totalEtapas) * 100
  );

  const { error } = await supabase
    .from("projetos")
    .update({ progresso })
    .eq("id", projetoId)
    .eq("usuario_id", user.id);

  if (error) {
    console.error("Erro ao calcular progresso:", error.message);

    return {
      success: false,
      message: "Não foi possível atualizar o progresso.",
    };
  }

  revalidatePath(`/inicio/projetos/${projetoId}`);

  return {
    success: true,
    message: `Progresso calculado: ${progresso}% (${etapasConcluidas} de ${totalEtapas} etapas concluídas).`,
  };
}

function validarFotoProjeto(foto) {
  const tiposPermitidos = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };

  if (!(foto instanceof File) || foto.size === 0) {
    return {
      erro: "Selecione uma foto.",
    };
  }

  if (!tiposPermitidos[foto.type]) {
    return {
      erro: "Envie uma foto JPG, PNG ou WebP.",
    };
  }

  if (foto.size > 5 * 1024 * 1024) {
    return {
      erro: "A foto deve ter no máximo 5 MB.",
    };
  }

  return {
    extensao: tiposPermitidos[foto.type],
  };
}

async function obterProjetoDoUsuario(supabase, projetoId, usuarioId) {
  return await supabase
    .from("projetos")
    .select("id, foto_url")
    .eq("id", projetoId)
    .eq("usuario_id", usuarioId)
    .single();
}

export async function atualizarFotoProjeto(
  projetoId,
  estadoAnterior,
  formData
) {
  const foto = formData.get("foto");

  if (
    typeof projetoId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(projetoId)
  ) {
    return { success: false, message: "Projeto inválido." };
  }

  const validacao = validarFotoProjeto(foto);

  if (validacao.erro) {
    return { success: false, message: validacao.erro };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return { success: false, message: "Faça login para continuar." };
  }

  const { data: projeto, error: erroProjeto } =
    await obterProjetoDoUsuario(supabase, projetoId, user.id);

  if (erroProjeto || !projeto) {
    return {
      success: false,
      message: "Projeto não encontrado ou acesso não autorizado.",
    };
  }

  const caminhoNovo = `${user.id}/${projetoId}/capa/${crypto.randomUUID()}.${validacao.extensao}`;

  const { error: erroUpload } = await supabase.storage
    .from("fotos-projetos")
    .upload(caminhoNovo, foto, {
      contentType: foto.type,
      upsert: false,
    });

  if (erroUpload) {
    console.error("Erro ao enviar foto do projeto:", erroUpload.message);

    return {
      success: false,
      message: "Não foi possível enviar a foto.",
    };
  }

  const { error: erroAtualizacao } = await supabase
    .from("projetos")
    .update({ foto_url: caminhoNovo })
    .eq("id", projetoId)
    .eq("usuario_id", user.id);

  if (erroAtualizacao) {
    await supabase.storage.from("fotos-projetos").remove([caminhoNovo]);

    console.error("Erro ao atualizar foto do projeto:", erroAtualizacao.message);

    return {
      success: false,
      message: "Não foi possível salvar a foto.",
    };
  }

  if (projeto.foto_url) {
    const { error: erroRemocao } = await supabase.storage
      .from("fotos-projetos")
      .remove([projeto.foto_url]);

    if (erroRemocao) {
      console.error("Erro ao remover foto anterior:", erroRemocao.message);
    }
  }

  revalidatePath(`/inicio/projetos/${projetoId}`);
  revalidatePath("/inicio/projetos");

  return {
    success: true,
    message: "Foto do projeto atualizada com sucesso.",
  };
}

export async function excluirFotoProjeto(projetoId) {
  if (
    typeof projetoId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(projetoId)
  ) {
    return { success: false, message: "Projeto inválido." };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return { success: false, message: "Faça login para continuar." };
  }

  const { data: projeto, error: erroProjeto } =
    await obterProjetoDoUsuario(supabase, projetoId, user.id);

  if (erroProjeto || !projeto) {
    return {
      success: false,
      message: "Projeto não encontrado ou acesso não autorizado.",
    };
  }

  if (!projeto.foto_url) {
    return {
      success: false,
      message: "Este projeto não possui uma foto.",
    };
  }

  const { error: erroAtualizacao } = await supabase
    .from("projetos")
    .update({ foto_url: null })
    .eq("id", projetoId)
    .eq("usuario_id", user.id);

  if (erroAtualizacao) {
    return {
      success: false,
      message: "Não foi possível excluir a foto.",
    };
  }

  const { error: erroRemocao } = await supabase.storage
    .from("fotos-projetos")
    .remove([projeto.foto_url]);

  if (erroRemocao) {
    console.error("Erro ao remover foto do armazenamento:", erroRemocao.message);
  }

  revalidatePath(`/inicio/projetos/${projetoId}`);
  revalidatePath("/inicio/projetos");

  return {
    success: true,
    message: erroRemocao
      ? "A foto foi desvinculada, mas não foi possível remover o arquivo."
      : "Foto do projeto excluída com sucesso.",
  };
}

export async function atualizarFotoEtapa(
  projetoId,
  etapaId,
  estadoAnterior,
  formData
) {
  const foto = formData.get("foto");

  const uuidValido = (valor) =>
    typeof valor === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valor);

  if (!uuidValido(projetoId) || !uuidValido(etapaId)) {
    return { success: false, message: "Projeto ou etapa inválidos." };
  }

  const validacao = validarFotoProjeto(foto);

  if (validacao.erro) {
    return { success: false, message: validacao.erro };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return { success: false, message: "Faça login para continuar." };
  }

  const { data: projeto, error: erroProjeto } =
    await obterProjetoDoUsuario(supabase, projetoId, user.id);

  if (erroProjeto || !projeto) {
    return {
      success: false,
      message: "Projeto não encontrado ou acesso não autorizado.",
    };
  }

  const { data: etapa, error: erroEtapa } = await supabase
    .from("etapas_projeto")
    .select("id, foto_url")
    .eq("id", etapaId)
    .eq("projeto_id", projetoId)
    .single();

  if (erroEtapa || !etapa) {
    return {
      success: false,
      message: "Etapa não encontrada.",
    };
  }

  const caminhoNovo = `${user.id}/${projetoId}/etapas/${etapaId}/${crypto.randomUUID()}.${validacao.extensao}`;

  const { error: erroUpload } = await supabase.storage
    .from("fotos-projetos")
    .upload(caminhoNovo, foto, {
      contentType: foto.type,
      upsert: false,
    });

  if (erroUpload) {
    console.error("Erro ao enviar foto da etapa:", erroUpload.message);

    return {
      success: false,
      message: "Não foi possível enviar a foto da etapa.",
    };
  }

  const { error: erroAtualizacao } = await supabase
    .from("etapas_projeto")
    .update({ foto_url: caminhoNovo })
    .eq("id", etapaId)
    .eq("projeto_id", projetoId);

  if (erroAtualizacao) {
    await supabase.storage.from("fotos-projetos").remove([caminhoNovo]);

    console.error("Erro ao atualizar foto da etapa:", erroAtualizacao.message);

    return {
      success: false,
      message: "Não foi possível salvar a foto da etapa.",
    };
  }

  if (etapa.foto_url) {
    const { error: erroRemocao } = await supabase.storage
      .from("fotos-projetos")
      .remove([etapa.foto_url]);

    if (erroRemocao) {
      console.error("Erro ao remover foto anterior da etapa:", erroRemocao.message);
    }
  }

  revalidatePath(`/inicio/projetos/${projetoId}`);

  return {
    success: true,
    message: "Foto da etapa atualizada com sucesso.",
  };
}

export async function excluirFotoEtapa(projetoId, etapaId) {
  const uuidValido = (valor) =>
    typeof valor === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valor);

  if (!uuidValido(projetoId) || !uuidValido(etapaId)) {
    return { success: false, message: "Projeto ou etapa inválidos." };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return { success: false, message: "Faça login para continuar." };
  }

  const { data: projeto, error: erroProjeto } =
    await obterProjetoDoUsuario(supabase, projetoId, user.id);

  if (erroProjeto || !projeto) {
    return {
      success: false,
      message: "Projeto não encontrado ou acesso não autorizado.",
    };
  }

  const { data: etapa, error: erroEtapa } = await supabase
    .from("etapas_projeto")
    .select("id, foto_url")
    .eq("id", etapaId)
    .eq("projeto_id", projetoId)
    .single();

  if (erroEtapa || !etapa) {
    return {
      success: false,
      message: "Etapa não encontrada.",
    };
  }

  if (!etapa.foto_url) {
    return {
      success: false,
      message: "Esta etapa não possui uma foto.",
    };
  }

  const { error: erroAtualizacao } = await supabase
    .from("etapas_projeto")
    .update({ foto_url: null })
    .eq("id", etapaId)
    .eq("projeto_id", projetoId);

  if (erroAtualizacao) {
    return {
      success: false,
      message: "Não foi possível excluir a foto da etapa.",
    };
  }

  const { error: erroRemocao } = await supabase.storage
    .from("fotos-projetos")
    .remove([etapa.foto_url]);

  if (erroRemocao) {
    console.error("Erro ao remover foto da etapa:", erroRemocao.message);
  }

  revalidatePath(`/inicio/projetos/${projetoId}`);

  return {
    success: true,
    message: erroRemocao
      ? "A foto foi desvinculada, mas não foi possível remover o arquivo."
      : "Foto da etapa excluída com sucesso.",
  };
}

export async function editarProjeto(projetoId, estadoAnterior, formData) {
  if (
    typeof projetoId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(projetoId)
  ) {
    return { success: false, message: "Projeto inválido." };
  }

  const nome = formData.get("nome");
  const categoria = formData.get("categoria");
  const status = formData.get("status");
  const dataInicio = formData.get("data_inicio");
  const dataConclusao = formData.get("data_conclusao");
  const diasManualRecebidos = formData.get("dias_trabalho_manual");
  const observacoes = formData.get("observacoes");
  const foto = formData.get("foto");
  const removerFoto = formData.get("remover_foto") === "true";

  if (
    typeof nome !== "string" ||
    typeof categoria !== "string" ||
    typeof status !== "string" ||
    typeof dataInicio !== "string" ||
    (dataConclusao !== null && typeof dataConclusao !== "string") ||
    (diasManualRecebidos !== null && typeof diasManualRecebidos !== "string") ||
    typeof observacoes !== "string"
  ) {
    return { success: false, message: "Dados inválidos." };
  }

  const nomeLimpo = nome.trim();
  const categoriaLimpa = categoria.trim();
  const observacoesLimpas = observacoes.trim();

  if (!nomeLimpo || !categoriaLimpa) {
    return {
      success: false,
      message: "Preencha o nome e a categoria do projeto.",
    };
  }

  if (nomeLimpo.length > 100 || categoriaLimpa.length > 50) {
    return {
      success: false,
      message: "Verifique o tamanho dos campos informados.",
    };
  }

  if (observacoesLimpas.length > 1000) {
    return {
      success: false,
      message: "As observações devem ter no máximo 1000 caracteres.",
    };
  }

  const statusPermitidos = [
    "nao_iniciado",
    "em_andamento",
    "concluido",
  ];

  if (!statusPermitidos.includes(status)) {
    return { success: false, message: "Selecione um status válido." };
  }

  const dataInicioLimpa = dataInicio.trim();
  const dataConclusaoLimpa =
    typeof dataConclusao === "string" ? dataConclusao.trim() : "";
  const diasManualTexto =
    typeof diasManualRecebidos === "string"
      ? diasManualRecebidos.trim()
      : "";

  if (dataInicioLimpa && !dataISOValida(dataInicioLimpa)) {
    return { success: false, message: "Informe uma data de início válida." };
  }

  if (dataConclusaoLimpa && !dataISOValida(dataConclusaoLimpa)) {
    return { success: false, message: "Informe uma data de conclusão válida." };
  }

  if (
    dataInicioLimpa &&
    dataConclusaoLimpa &&
    dataConclusaoLimpa < dataInicioLimpa
  ) {
    return {
      success: false,
      message: "A data de conclusão não pode ser anterior à data de início.",
    };
  }

  let diasTrabalhoManual = null;

  if (diasManualTexto !== "") {
    if (!/^\d+$/.test(diasManualTexto)) {
      return {
        success: false,
        message: "Informe uma quantidade inteira e não negativa de dias.",
      };
    }

    diasTrabalhoManual = Number(diasManualTexto);

    if (!Number.isSafeInteger(diasTrabalhoManual)) {
      return {
        success: false,
        message: "A quantidade de dias informada é inválida.",
      };
    }
  }

  const dataConclusaoFinal =
    status === "concluido" ? dataConclusaoLimpa || null : null;

  if (foto !== null && !(foto instanceof File)) {
    return { success: false, message: "Arquivo de foto inválido." };
  }

  const temNovaFoto = foto instanceof File && foto.size > 0;
  let validacaoFoto = null;

  if (temNovaFoto) {
    validacaoFoto = validarFotoProjeto(foto);

    if (validacaoFoto.erro) {
      return { success: false, message: validacaoFoto.erro };
    }
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return { success: false, message: "Faça login para continuar." };
  }

  const { data: projeto, error: erroProjeto } =
    await obterProjetoDoUsuario(supabase, projetoId, user.id);

  if (erroProjeto || !projeto) {
    return {
      success: false,
      message: "Projeto não encontrado ou acesso não autorizado.",
    };
  }

  let caminhoFoto = projeto.foto_url;
  let caminhoNovaFoto = null;

    if (temNovaFoto) {
    caminhoNovaFoto = `${user.id}/${projetoId}/capa/${crypto.randomUUID()}.${validacaoFoto.extensao}`;

    const { error: erroUpload } = await supabase.storage
      .from("fotos-projetos")
      .upload(caminhoNovaFoto, foto, {
        contentType: foto.type,
        upsert: false,
      });

    if (erroUpload) {
      console.error("Erro ao enviar nova foto:", erroUpload.message);

      return {
        success: false,
        message: "Não foi possível enviar a nova foto.",
      };
    }

    caminhoFoto = caminhoNovaFoto;
  } else if (removerFoto) {
    caminhoFoto = null;
  }

  const dadosAtualizados = {
    nome: nomeLimpo,
    categoria: categoriaLimpa,
    status,
    data_inicio: dataInicioLimpa || null,
    data_conclusao: dataConclusaoFinal,
    dias_trabalho_manual: diasTrabalhoManual,
    observacoes: observacoesLimpas || null,
  };

  if (temNovaFoto || removerFoto) {
    dadosAtualizados.foto_url = caminhoFoto;
  }

  const { error: erroAtualizacao } = await supabase
    .from("projetos")
    .update(dadosAtualizados)
    .eq("id", projetoId)
    .eq("usuario_id", user.id);

  if (erroAtualizacao) {
    if (caminhoNovaFoto) {
      await supabase.storage.from("fotos-projetos").remove([caminhoNovaFoto]);
    }

    console.error("Erro ao editar projeto:", erroAtualizacao.message);

    return {
      success: false,
      message: "Não foi possível salvar as alterações do projeto.",
    };
  }

  if (projeto.foto_url && (temNovaFoto || removerFoto)) {
    const { error: erroRemocao } = await supabase.storage
      .from("fotos-projetos")
      .remove([projeto.foto_url]);

    if (erroRemocao) {
      console.error("Erro ao remover foto anterior:", erroRemocao.message);
    }
  }

  revalidatePath("/inicio/projetos");
  revalidatePath("/inicio");
  revalidatePath(`/inicio/projetos/${projetoId}`);

  return {
    success: true,
    message: "Projeto atualizado com sucesso!",
  };
}

export async function excluirProjeto(projetoId) {
  const uuidValido =
    typeof projetoId === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      projetoId
    );

  if (!uuidValido) {
    return {
      success: false,
      message: "Identificador do projeto inválido.",
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return {
      success: false,
      message: "Você precisa estar autenticado.",
    };
  }

  const { data: projeto, error: erroProjeto } = await supabase
    .from("projetos")
    .select("id, foto_url")
    .eq("id", projetoId)
    .eq("usuario_id", user.id)
    .single();

  if (erroProjeto || !projeto) {
    return {
      success: false,
      message: "Projeto não encontrado ou acesso não autorizado.",
    };
  }

  const { data: etapas, error: erroEtapas } = await supabase
    .from("etapas_projeto")
    .select("foto_url")
    .eq("projeto_id", projetoId);

  if (erroEtapas) {
    console.error("Erro ao buscar fotos das etapas:", erroEtapas.message);

    return {
      success: false,
      message: "Não foi possível preparar a exclusão do projeto.",
    };
  }

  const { data: fotosGaleria, error: erroGaleria } = await supabase
    .from("fotos_galeria")
    .select("caminho_arquivo")
    .eq("projeto_id", projetoId);

  if (erroGaleria) {
    console.error("Erro ao buscar fotos da galeria:", erroGaleria.message);

    return {
      success: false,
      message: "Não foi possível preparar a exclusão do projeto.",
    };
  }

  const caminhosFotos = [
    projeto.foto_url,
    ...(etapas || []).map((etapa) => etapa.foto_url),
    ...(fotosGaleria || []).map((foto) => foto.caminho_arquivo),
  ].filter(Boolean);

  const { error: erroExclusao } = await supabase
    .from("projetos")
    .delete()
    .eq("id", projetoId)
    .eq("usuario_id", user.id);

  if (erroExclusao) {
    console.error("Erro ao excluir projeto:", erroExclusao.message);

    return {
      success: false,
      message: "Não foi possível excluir o projeto.",
    };
  }

  if (caminhosFotos.length > 0) {
    const { error: erroRemocao } = await supabase.storage
      .from("fotos-projetos")
      .remove(caminhosFotos);

    if (erroRemocao) {
      console.error("Erro ao remover fotos do projeto:", erroRemocao.message);
    }
  }

  revalidatePath("/inicio/projetos");
  revalidatePath("/inicio");

  return {
    success: true,
    message: "Projeto excluído com sucesso!",
  };
}

export async function reordenarEtapasProjeto(projetoId, etapasIds) {
  const uuidValido = (valor) =>
    typeof valor === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valor);

  if (
    !uuidValido(projetoId) ||
    !Array.isArray(etapasIds) ||
    etapasIds.length === 0 ||
    !etapasIds.every(uuidValido) ||
    new Set(etapasIds).size !== etapasIds.length
  ) {
    return {
      success: false,
      message: "A sequência de etapas informada é inválida.",
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return {
      success: false,
      message: "Você precisa estar autenticado.",
    };
  }

  const { data: projeto, error: erroConsulta } = await supabase
    .from("projetos")
    .select("id")
    .eq("id", projetoId)
    .eq("usuario_id", user.id)
    .maybeSingle();

  if (erroConsulta || !projeto) {
    return {
      success: false,
      message: "Projeto não encontrado ou acesso não autorizado.",
    };
  }

  const { error: erroReordenacao } = await supabase.rpc(
    "reordenar_etapas_projeto",
    {
      p_projeto_id: projetoId,
      p_etapas_ids: etapasIds,
    }
  );

  if (erroReordenacao) {
    console.error("Erro ao reordenar etapas:", erroReordenacao.message);

    return {
      success: false,
      message: "Não foi possível salvar a nova ordem das etapas.",
    };
  }

  revalidatePath(`/inicio/projetos/${projetoId}`);

  return {
    success: true,
    message: "Ordem das etapas atualizada com sucesso!",
  };
}

export async function atualizarDiasTrabalhoProjeto(projetoId, diasRecebidos) {
  const uuidValido =
    typeof projetoId === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      projetoId
    );

  if (!uuidValido || typeof diasRecebidos !== "string") {
    return {
      success: false,
      message: "Informe dados válidos para atualizar os dias de trabalho.",
    };
  }

  const diasTexto = diasRecebidos.trim();
  let diasTrabalhoManual = null;

  if (diasTexto !== "") {
    if (!/^\d+$/.test(diasTexto)) {
      return {
        success: false,
        message: "Informe uma quantidade inteira e não negativa de dias.",
      };
    }

    diasTrabalhoManual = Number(diasTexto);

    if (
      !Number.isSafeInteger(diasTrabalhoManual) ||
      diasTrabalhoManual > 2147483647
    ) {
      return {
        success: false,
        message: "A quantidade de dias informada é inválida.",
      };
    }
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return {
      success: false,
      message: "Você precisa estar autenticado.",
    };
  }

  const { data: projeto, error } = await supabase
    .from("projetos")
    .update({ dias_trabalho_manual: diasTrabalhoManual })
    .eq("id", projetoId)
    .eq("usuario_id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !projeto) {
    console.error(
      "Erro ao atualizar dias de trabalho:",
      error?.message
    );

    return {
      success: false,
      message: "Não foi possível salvar os dias de trabalho.",
    };
  }

  revalidatePath(`/inicio/projetos/${projetoId}`);
  revalidatePath("/inicio/calculadoras");

  return {
    success: true,
    message:
      diasTrabalhoManual === null
        ? "Cálculo automático dos dias de trabalho restaurado."
        : "Dias de trabalho atualizados com sucesso!",
  };
}
export async function adicionarFotosGaleria(
  projetoId,
  estadoAnterior,
  formData
) {
  const uuidValido = (valor) =>
    typeof valor === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valor);

  if (!uuidValido(projetoId)) {
    return { success: false, message: "Projeto inválido." };
  }

  const fotos = formData
    .getAll("fotos")
    .filter((foto) => foto instanceof File && foto.size > 0);

  if (fotos.length === 0) {
    return { success: false, message: "Selecione pelo menos uma foto." };
  }

  const fotosValidadas = fotos.map((foto) => ({
    foto,
    validacao: validarFotoProjeto(foto),
  }));

  const fotoInvalida = fotosValidadas.find(
    (item) => item.validacao.erro
  );

  if (fotoInvalida) {
    return {
      success: false,
      message: fotoInvalida.validacao.erro,
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return {
      success: false,
      message: "Faça login para continuar.",
    };
  }

  const { data: projeto, error: erroProjeto } =
    await obterProjetoDoUsuario(supabase, projetoId, user.id);

  if (erroProjeto || !projeto) {
    return {
      success: false,
      message: "Projeto não encontrado ou acesso não autorizado.",
    };
  }

  const arquivosEnviados = [];
  const registros = [];

  for (const item of fotosValidadas) {
    const caminhoArquivo = `${user.id}/${projetoId}/galeria/${crypto.randomUUID()}.${item.validacao.extensao}`;

    const { error: erroUpload } = await supabase.storage
      .from("fotos-projetos")
      .upload(caminhoArquivo, item.foto, {
        contentType: item.foto.type,
        upsert: false,
      });

    if (erroUpload) {
      if (arquivosEnviados.length > 0) {
        await supabase.storage
          .from("fotos-projetos")
          .remove(arquivosEnviados);
      }

      console.error("Erro ao enviar foto para a galeria:", erroUpload.message);

      return {
        success: false,
        message: "Não foi possível enviar todas as fotos.",
      };
    }

    arquivosEnviados.push(caminhoArquivo);

    registros.push({
      projeto_id: projetoId,
      caminho_arquivo: caminhoArquivo,
    });
  }

  const { error: erroCadastro } = await supabase
    .from("fotos_galeria")
    .insert(registros);

  if (erroCadastro) {
    await supabase.storage
      .from("fotos-projetos")
      .remove(arquivosEnviados);

    console.error("Erro ao registrar fotos na galeria:", erroCadastro.message);

    return {
      success: false,
      message: "As fotos foram enviadas, mas não foi possível cadastrá-las.",
    };
  }

  revalidatePath(`/inicio/projetos/${projetoId}`);

  return {
    success: true,
    message:
      fotos.length === 1
        ? "Foto adicionada à galeria com sucesso."
        : `${fotos.length} fotos adicionadas à galeria com sucesso.`,
  };
}

export async function excluirFotoGaleria(projetoId, fotoId) {
  const uuidValido = (valor) =>
    typeof valor === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valor);

  if (!uuidValido(projetoId) || !uuidValido(fotoId)) {
    return {
      success: false,
      message: "Projeto ou foto inválidos.",
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return {
      success: false,
      message: "Faça login para continuar.",
    };
  }

  const { data: projeto, error: erroProjeto } =
    await obterProjetoDoUsuario(supabase, projetoId, user.id);

  if (erroProjeto || !projeto) {
    return {
      success: false,
      message: "Projeto não encontrado ou acesso não autorizado.",
    };
  }

  const { data: foto, error: erroFoto } = await supabase
    .from("fotos_galeria")
    .select("id, caminho_arquivo")
    .eq("id", fotoId)
    .eq("projeto_id", projetoId)
    .single();

  if (erroFoto || !foto) {
    return {
      success: false,
      message: "Foto não encontrada.",
    };
  }

  const { error: erroExclusao } = await supabase
    .from("fotos_galeria")
    .delete()
    .eq("id", fotoId)
    .eq("projeto_id", projetoId);

  if (erroExclusao) {
    console.error("Erro ao excluir foto da galeria:", erroExclusao.message);

    return {
      success: false,
      message: "Não foi possível excluir a foto.",
    };
  }

  const { error: erroRemocao } = await supabase.storage
    .from("fotos-projetos")
    .remove([foto.caminho_arquivo]);

  if (erroRemocao) {
    console.error("Erro ao remover arquivo da galeria:", erroRemocao.message);
  }

  revalidatePath(`/inicio/projetos/${projetoId}`);

  return {
    success: true,
    message: erroRemocao
      ? "Foto removida da galeria, mas não foi possível remover o arquivo do armazenamento."
      : "Foto excluída da galeria com sucesso.",
  };
}