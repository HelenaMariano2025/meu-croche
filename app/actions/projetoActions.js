"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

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

  const { data: etapa, error } = await supabase
    .from("etapas_projeto")
    .delete()
    .eq("id", etapaId)
    .eq("projeto_id", projetoId)
    .select("id")
    .maybeSingle();

  if (error || !etapa) {
    return {
      success: false,
      message: "Não foi possível excluir a etapa.",
    };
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