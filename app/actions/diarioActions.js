"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

const uuidValido = (valor) =>
  typeof valor === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valor);

function validarData(data) {
  if (typeof data !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    return false;
  }

  const dataObjeto = new Date(`${data}T00:00:00.000Z`);
  return (
    !Number.isNaN(dataObjeto.getTime()) &&
    dataObjeto.toISOString().slice(0, 10) === data
  );
}

async function verificarAcessoProjeto(supabase, projetoId) {
  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return { error: "Você precisa estar autenticado." };
  }

  const { data: projeto, error } = await supabase
    .from("projetos")
    .select("id")
    .eq("id", projetoId)
    .eq("usuario_id", user.id)
    .single();

  if (error || !projeto) {
    return {
      error: "Projeto não encontrado ou acesso não autorizado.",
    };
  }

  return { user };
}

export async function adicionarRegistroDiario(
  projetoId,
  estadoAnterior,
  formData
) {
  const tituloRecebido = formData.get("titulo");
  const descricaoRecebida = formData.get("descricao");
  const dataRecebida = formData.get("data_registro");

  if (
    !uuidValido(projetoId) ||
    typeof tituloRecebido !== "string" ||
    typeof descricaoRecebida !== "string" ||
    typeof dataRecebida !== "string"
  ) {
    return {
      success: false,
      message: "Preencha os campos corretamente.",
    };
  }

  const titulo = tituloRecebido.trim();
  const descricao = descricaoRecebida.trim();

  if (!titulo || titulo.length > 100) {
    return {
      success: false,
      message: "O título deve ter entre 1 e 100 caracteres.",
    };
  }

  if (!descricao || descricao.length > 5000) {
    return {
      success: false,
      message: "A descrição deve ter entre 1 e 5.000 caracteres.",
    };
  }

  if (!validarData(dataRecebida)) {
    return {
      success: false,
      message: "Informe uma data válida.",
    };
  }

  const supabase = await createClient();
  const acesso = await verificarAcessoProjeto(supabase, projetoId);

  if (acesso.error) {
    return { success: false, message: acesso.error };
  }

  const { error } = await supabase.from("diario_projeto").insert({
    projeto_id: projetoId,
    titulo,
    descricao,
    data_registro: dataRecebida,
  });

  if (error) {
    console.error("Erro ao adicionar registro ao diário:", error.message);
    return {
      success: false,
      message: "Não foi possível adicionar o registro ao diário.",
    };
  }

  revalidatePath(`/inicio/projetos/${projetoId}`);

  return {
    success: true,
    message: "Registro adicionado ao diário com sucesso!",
  };
}

export async function editarRegistroDiario(
  projetoId,
  registroId,
  estadoAnterior,
  formData
) {
  const tituloRecebido = formData.get("titulo");
  const descricaoRecebida = formData.get("descricao");
  const dataRecebida = formData.get("data_registro");

  if (
    !uuidValido(projetoId) ||
    !uuidValido(registroId) ||
    typeof tituloRecebido !== "string" ||
    typeof descricaoRecebida !== "string" ||
    typeof dataRecebida !== "string"
  ) {
    return {
      success: false,
      message: "Preencha os campos corretamente.",
    };
  }

  const titulo = tituloRecebido.trim();
  const descricao = descricaoRecebida.trim();

  if (!titulo || titulo.length > 100) {
    return {
      success: false,
      message: "O título deve ter entre 1 e 100 caracteres.",
    };
  }

  if (!descricao || descricao.length > 5000) {
    return {
      success: false,
      message: "A descrição deve ter entre 1 e 5.000 caracteres.",
    };
  }

  if (!validarData(dataRecebida)) {
    return {
      success: false,
      message: "Informe uma data válida.",
    };
  }

  const supabase = await createClient();
  const acesso = await verificarAcessoProjeto(supabase, projetoId);

  if (acesso.error) {
    return { success: false, message: acesso.error };
  }

  const { data: registro, error } = await supabase
    .from("diario_projeto")
    .update({
      titulo,
      descricao,
      data_registro: dataRecebida,
      atualizado_em: new Date().toISOString(),
    })
    .eq("id", registroId)
    .eq("projeto_id", projetoId)
    .select("id")
    .maybeSingle();

  if (error || !registro) {
    console.error("Erro ao editar registro do diário:", error?.message);
    return {
      success: false,
      message: "Não foi possível editar o registro.",
    };
  }

  revalidatePath(`/inicio/projetos/${projetoId}`);

  return {
    success: true,
    message: "Registro atualizado com sucesso!",
  };
}

export async function excluirRegistroDiario(projetoId, registroId) {
  if (!uuidValido(projetoId) || !uuidValido(registroId)) {
    return {
      success: false,
      message: "Identificadores inválidos.",
    };
  }

  const supabase = await createClient();
  const acesso = await verificarAcessoProjeto(supabase, projetoId);

  if (acesso.error) {
    return { success: false, message: acesso.error };
  }

  const { data: registro, error } = await supabase
    .from("diario_projeto")
    .delete()
    .eq("id", registroId)
    .eq("projeto_id", projetoId)
    .select("id")
    .maybeSingle();

  if (error || !registro) {
    console.error("Erro ao excluir registro do diário:", error?.message);
    return {
      success: false,
      message: "Não foi possível excluir o registro.",
    };
  }

  revalidatePath(`/inicio/projetos/${projetoId}`);

  return {
    success: true,
    message: "Registro excluído com sucesso!",
  };
}
