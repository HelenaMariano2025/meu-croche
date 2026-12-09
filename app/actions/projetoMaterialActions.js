"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";


// Calcula o custo do material efetivamente consumido no projeto.
function calcularCustoMaterial(material, quantidadeUsada) {
  if (material.preco_pago === null || material.preco_pago === undefined) {
    return {
      custoCalculado: null,
      motivoCustoIndisponivel: "Informe o preço pago pelo material.",
    };
  }

  const precoPago = Number(material.preco_pago);
  const quantidade = Number(quantidadeUsada);

  if (
    !Number.isFinite(precoPago) ||
    precoPago < 0 ||
    !Number.isFinite(quantidade) ||
    quantidade <= 0
  ) {
    return {
      custoCalculado: null,
      motivoCustoIndisponivel: "Os dados de preço ou quantidade são inválidos.",
    };
  }

  const unidade = material.unidade?.trim().toLowerCase();
  let custo;

  if (unidade === "grama") {
    const peso = Number(material.peso_gramas);

    if (!Number.isFinite(peso) || peso <= 0) {
      return {
        custoCalculado: null,
        motivoCustoIndisponivel:
          "Informe o peso total da embalagem para calcular o custo por grama.",
      };
    }

    custo = (precoPago / peso) * quantidade;
  } else if (unidade === "metro") {
    const metragem = Number(material.metragem_metros);

    if (!Number.isFinite(metragem) || metragem <= 0) {
      return {
        custoCalculado: null,
        motivoCustoIndisponivel:
          "Informe a metragem total da embalagem para calcular o custo por metro.",
      };
    }

    custo = (precoPago / metragem) * quantidade;
  } else if (["novelo", "rolo", "unidade", "par"].includes(unidade)) {
    custo = precoPago * quantidade;
  } else {
    return {
      custoCalculado: null,
      motivoCustoIndisponivel:
        "A unidade cadastrada não possui uma regra de cálculo de custo.",
    };
  }

  if (!Number.isFinite(custo)) {
    return {
      custoCalculado: null,
      motivoCustoIndisponivel: "Não foi possível calcular o custo.",
    };
  }

  return {
    custoCalculado: Math.round((custo + Number.EPSILON) * 100) / 100,
    motivoCustoIndisponivel: null,
  };
}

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
        unidade,
        preco_pago,
        peso_gramas,
        metragem_metros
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

  const materiaisCalculados = data.map((vinculo) => {
    if (!vinculo.materiais) {
      return {
        ...vinculo,
        custoCalculado: null,
        motivoCustoIndisponivel: "Material não encontrado.",
      };
    }

    return {
      ...vinculo,
      ...calcularCustoMaterial(
        vinculo.materiais,
        vinculo.quantidade_usada
      ),
    };
  });

  const custosCompletos = materiaisCalculados.every(
    (vinculo) => vinculo.custoCalculado !== null
  );

  const custoTotal = materiaisCalculados.reduce(
    (total, vinculo) => total + (vinculo.custoCalculado ?? 0),
    0
  );

  return {
    success: true,
    materiais: materiaisCalculados,
    custoTotal: Math.round((custoTotal + Number.EPSILON) * 100) / 100,
    custoTotalCompleto: custosCompletos,
    quantidadeMateriaisSemCusto: materiaisCalculados.filter(
      (vinculo) => vinculo.custoCalculado === null
    ).length,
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

// Atualiza a configuração de lucro desejado para a venda do projeto.
export async function atualizarConfiguracaoLucroProjeto(
  projetoId,
  tipoLucro,
  valorLucroRecebido
) {
  const uuidValido =
    typeof projetoId === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      projetoId
    );

  if (
    !uuidValido ||
    !["fixo", "percentual"].includes(tipoLucro) ||
    typeof valorLucroRecebido !== "string" ||
    !/^\d+(?:\.\d{1,2})?$/.test(valorLucroRecebido)
  ) {
    return {
      success: false,
      message: "Informe um tipo e um valor de lucro válidos.",
    };
  }

  const valorLucro = Number(valorLucroRecebido);

  if (
    !Number.isFinite(valorLucro) ||
    valorLucro < 0 ||
    valorLucro > 99999999.99
  ) {
    return {
      success: false,
      message: "O lucro deve ser um valor não negativo válido.",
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

  const { data: projeto, error } = await supabase
    .from("projetos")
    .update({
      tipo_lucro: tipoLucro,
      valor_lucro: valorLucro,
    })
    .eq("id", projetoId)
    .eq("usuario_id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !projeto) {
    console.error(
      "Erro ao atualizar configuração de lucro:",
      error?.message
    );

    return {
      success: false,
      message: "Não foi possível salvar a configuração de lucro.",
    };
  }

  revalidatePath(`/inicio/projetos/${projetoId}`);

  return {
    success: true,
    message: "Configuração de lucro atualizada com sucesso!",
  };
}
