"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

// Lista os materiais disponíveis no estoque do usuário.
export async function listarMateriaisDisponiveis() {
  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return {
      success: false,
      message: "Usuário não autenticado.",
    };
  }

  const { data, error } = await supabase
    .from("materiais")
    .select("id, nome, categoria, quantidade, unidade")
    .eq("usuario_id", user.id)
    .order("nome");

  if (error) {
    return {
      success: false,
      message: "Não foi possível carregar os materiais.",
    };
  }

  return {
    success: true,
    materiais: data,
  };
}


// Lista os materiais vinculados a um projeto.
export async function listarMateriaisProjeto(projetoId) {
  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return {
      success: false,
      message: "Usuário não autenticado.",
    };
  }

  const { data: projeto, error: erroProjeto } = await supabase
    .from("projetos")
    .select("id")
    .eq("id", projetoId)
    .eq("usuario_id", user.id)
    .single();

  if (erroProjeto || !projeto) {
    return {
      success: false,
      message: "Projeto não encontrado.",
    };
  }

  const { data, error } = await supabase
    .from("projeto_materiais")
    .select(`
      id,
      material_id,
      quantidade_usada,
      materiais (
        id,
        nome,
        categoria,
        quantidade,
        unidade
      )
    `)
    .eq("projeto_id", projetoId)
    .order("criado_em");

  if (error) {
    return {
      success: false,
      message: "Não foi possível carregar os materiais do projeto.",
    };
  }

  return {
    success: true,
    materiais: data,
  };
}


// Adiciona um material ao projeto e desconta do estoque.
export async function adicionarMaterialProjeto(
  projetoId,
  materialId,
  quantidade
) {
  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return {
      success: false,
      message: "Usuário não autenticado.",
    };
  }

  const { data, error } = await supabase.rpc(
    "adicionar_material_projeto",
    {
      p_projeto_id: projetoId,
      p_material_id: materialId,
      p_quantidade: Number(quantidade),
    }
  );

  if (error) {
    return {
      success: false,
      message: error.message || "Não foi possível adicionar o material.",
    };
  }

  revalidatePath("/inicio/materiais");
  revalidatePath("/inicio/projetos");
  revalidatePath(`/inicio/projetos/${projetoId}`);

  return {
    success: true,
    message: "Material adicionado ao projeto com sucesso!",
    vinculoId: data,
  };
}


// Atualiza a quantidade de material utilizada no projeto.
export async function atualizarQuantidadeMaterialProjeto(
  projetoId,
  materialId,
  novaQuantidade
) {
  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return {
      success: false,
      message: "Usuário não autenticado.",
    };
  }

  const { error } = await supabase.rpc(
    "atualizar_quantidade_material_projeto",
    {
      p_projeto_id: projetoId,
      p_material_id: materialId,
      p_nova_quantidade: Number(novaQuantidade),
    }
  );

  if (error) {
    return {
      success: false,
      message: error.message || "Não foi possível atualizar a quantidade.",
    };
  }

  revalidatePath("/inicio/materiais");
  revalidatePath("/inicio/projetos");
  revalidatePath(`/inicio/projetos/${projetoId}`);

  return {
    success: true,
    message: "Quantidade atualizada com sucesso!",
  };
}


// Remove um material do projeto e devolve ao estoque.
export async function removerMaterialProjeto(projetoId, materialId) {
  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return {
      success: false,
      message: "Usuário não autenticado.",
    };
  }

  const { error } = await supabase.rpc("remover_material_projeto", {
    p_projeto_id: projetoId,
    p_material_id: materialId,
  });

  if (error) {
    return {
      success: false,
      message: error.message || "Não foi possível remover o material.",
    };
  }

  revalidatePath("/inicio/materiais");
  revalidatePath("/inicio/projetos");
  revalidatePath(`/inicio/projetos/${projetoId}`);

  return {
    success: true,
    message: "Material removido e devolvido ao estoque!",
  };
}