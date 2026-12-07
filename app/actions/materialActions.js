"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function listarMateriais() {
  const supabase = await createClient();

  const {
    data: { user },
    error: erroAutenticacao,
  } = await supabase.auth.getUser();

  if (erroAutenticacao || !user) {
    return {
      success: false,
      message: "Você precisa estar autenticado.",
      materiais: [],
    };
  }

  const { data: materiais, error } = await supabase
    .from("materiais")
    .select("*")
    .eq("usuario_id", user.id)
    .order("nome", { ascending: true });

  if (error) {
    console.error("Erro ao listar materiais:", error);

    return {
      success: false,
      message: "Não foi possível carregar os materiais.",
      materiais: [],
    };
  }

  return {
    success: true,
    materiais,
  };
}

export async function cadastrarMaterial(dados) {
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

  const nome = dados.nome?.trim();
  const categoria = dados.categoria?.trim();
  const unidade = dados.unidade?.trim();
  const observacoes = dados.observacoes?.trim() || null;

  const marca = dados.marca?.trim() || null;
  const composicao = dados.composicao?.trim() || null;
  const cor = dados.cor?.trim() || null;
  const loja = dados.loja?.trim() || null;
  const produtoUrl = dados.produto_url?.trim() || null;
  const imagemUrl = dados.imagem_url?.trim() || null;

  const quantidade = Number(dados.quantidade);
  const quantidadeMinima = Number(dados.quantidade_minima);

  const pesoGramas =
    dados.peso_gramas === "" || dados.peso_gramas == null
      ? null
      : Number(dados.peso_gramas);

  const metragemMetros =
    dados.metragem_metros === "" || dados.metragem_metros == null
      ? null
      : Number(dados.metragem_metros);

  const precoReferencia =
    dados.preco_referencia === "" || dados.preco_referencia == null
      ? null
      : Number(dados.preco_referencia);

  const precoPago =
    dados.preco_pago === "" || dados.preco_pago == null
      ? null
      : Number(dados.preco_pago);

  if (
    !nome ||
    !categoria ||
    !unidade ||
    !Number.isFinite(quantidade) ||
    !Number.isFinite(quantidadeMinima) ||
    quantidade < 0 ||
    quantidadeMinima < 0
  ) {
    return {
      success: false,
      message: "Preencha os campos corretamente.",
    };
  }

  if (
    (pesoGramas !== null &&
      (!Number.isFinite(pesoGramas) || pesoGramas <= 0)) ||
    (metragemMetros !== null &&
      (!Number.isFinite(metragemMetros) || metragemMetros <= 0)) ||
    (precoReferencia !== null &&
      (!Number.isFinite(precoReferencia) || precoReferencia < 0)) ||
    (precoPago !== null &&
      (!Number.isFinite(precoPago) || precoPago < 0))
  ) {
    return {
      success: false,
      message: "Confira os valores das informações comerciais.",
    };
  }

  const { error } = await supabase.from("materiais").insert({
    usuario_id: user.id,
    nome,
    categoria,
    unidade,
    quantidade,
    quantidade_minima: quantidadeMinima,
    observacoes,
    marca,
    composicao,
    peso_gramas: pesoGramas,
    metragem_metros: metragemMetros,
    cor,
    preco_referencia: precoReferencia,
    preco_pago: precoPago,
    loja,
    produto_url: produtoUrl,
    imagem_url: imagemUrl,
  });

  if (error) {
    console.error("Erro ao cadastrar material:", error);

    return {
      success: false,
      message: "Não foi possível cadastrar o material.",
    };
  }

  revalidatePath("/inicio/materiais");

  return {
    success: true,
    message: "Material cadastrado com sucesso!",
  };
}

export async function editarMaterial(materialId, dados) {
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

  if (
    typeof materialId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(materialId)
  ) {
    return {
      success: false,
      message: "Material inválido.",
    };
  }

  const nome = dados.nome?.trim();
  const categoria = dados.categoria?.trim();
  const unidade = dados.unidade?.trim();
  const observacoes = dados.observacoes?.trim() || null;

  const marca = dados.marca?.trim() || null;
  const composicao = dados.composicao?.trim() || null;
  const cor = dados.cor?.trim() || null;
  const loja = dados.loja?.trim() || null;
  const produtoUrl = dados.produto_url?.trim() || null;
  const imagemUrl = dados.imagem_url?.trim() || null;

  const quantidade = Number(dados.quantidade);
  const quantidadeMinima = Number(dados.quantidade_minima);

  const pesoGramas =
    dados.peso_gramas === "" || dados.peso_gramas == null
      ? null
      : Number(dados.peso_gramas);

  const metragemMetros =
    dados.metragem_metros === "" || dados.metragem_metros == null
      ? null
      : Number(dados.metragem_metros);

  const precoReferencia =
    dados.preco_referencia === "" || dados.preco_referencia == null
      ? null
      : Number(dados.preco_referencia);

  const precoPago =
    dados.preco_pago === "" || dados.preco_pago == null
      ? null
      : Number(dados.preco_pago);

  if (
    !nome ||
    !categoria ||
    !unidade ||
    !Number.isFinite(quantidade) ||
    !Number.isFinite(quantidadeMinima) ||
    quantidade < 0 ||
    quantidadeMinima < 0
  ) {
    return {
      success: false,
      message: "Preencha os campos corretamente.",
    };
  }

  if (
    (pesoGramas !== null &&
      (!Number.isFinite(pesoGramas) || pesoGramas <= 0)) ||
    (metragemMetros !== null &&
      (!Number.isFinite(metragemMetros) || metragemMetros <= 0)) ||
    (precoReferencia !== null &&
      (!Number.isFinite(precoReferencia) || precoReferencia < 0)) ||
    (precoPago !== null &&
      (!Number.isFinite(precoPago) || precoPago < 0))
  ) {
    return {
      success: false,
      message: "Confira os valores das informações comerciais.",
    };
  }

  const { data: material, error } = await supabase
    .from("materiais")
    .update({
      nome,
      categoria,
      unidade,
      quantidade,
      quantidade_minima: quantidadeMinima,
      observacoes,
      marca,
      composicao,
      peso_gramas: pesoGramas,
      metragem_metros: metragemMetros,
      cor,
      preco_referencia: precoReferencia,
      preco_pago: precoPago,
      loja,
      produto_url: produtoUrl,
      imagem_url: imagemUrl,
      atualizado_em: new Date().toISOString(),
    })
    .eq("id", materialId)
    .eq("usuario_id", user.id)
    .select("id")
    .single();

  if (error || !material) {
    console.error("Erro ao editar material:", error);

    return {
      success: false,
      message: "Não foi possível atualizar o material.",
    };
  }

  revalidatePath("/inicio/materiais");

  return {
    success: true,
    message: "Material atualizado com sucesso!",
  };
}

export async function excluirMaterial(materialId) {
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

  if (
    typeof materialId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(materialId)
  ) {
    return {
      success: false,
      message: "Material inválido.",
    };
  }

  const { data: material, error } = await supabase
    .from("materiais")
    .delete()
    .eq("id", materialId)
    .eq("usuario_id", user.id)
    .select("id")
    .single();

  if (error || !material) {
    console.error("Erro ao excluir material:", error);

    return {
      success: false,
      message: "Não foi possível excluir o material.",
    };
  }

  revalidatePath("/inicio/materiais");

  return {
    success: true,
    message: "Material excluído com sucesso!",
  };
}

export async function registrarMovimentacao(materialId, dados) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      message: "Você precisa estar autenticado.",
    };
  }

  const uuidValido =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidValido.test(materialId)) {
    return {
      success: false,
      message: "Material inválido.",
    };
  }

  const tipo = dados.tipo;
  const quantidade = Number(dados.quantidade);
  const observacao = String(dados.observacao || "").trim();

  if (!["entrada", "saida"].includes(tipo)) {
    return {
      success: false,
      message: "Selecione um tipo de movimentação válido.",
    };
  }

  if (!Number.isFinite(quantidade) || quantidade <= 0) {
    return {
      success: false,
      message: "Informe uma quantidade maior que zero.",
    };
  }

  const { error } = await supabase.rpc(
    "registrar_movimentacao_estoque",
    {
      p_material_id: materialId,
      p_tipo: tipo,
      p_quantidade: quantidade,
      p_observacao: observacao || null,
    }
  );

  if (error) {
    return {
      success: false,
      message: error.message.includes("Estoque insuficiente")
        ? "Estoque insuficiente para essa saída."
        : error.message,
    };
  }

  revalidatePath("/inicio/materiais");

  return {
    success: true,
    message:
      tipo === "entrada"
        ? "Entrada registrada com sucesso!"
        : "Saída registrada com sucesso!",
  };
}

export async function listarMovimentacoes(materialId) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      message: "Você precisa estar autenticado.",
      movimentacoes: [],
    };
  }

  const uuidValido =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidValido.test(materialId)) {
    return {
      success: false,
      message: "Material inválido.",
      movimentacoes: [],
    };
  }

  const { data, error } = await supabase
    .from("movimentacoes_estoque")
    .select("id, tipo, quantidade, observacao, criado_em")
    .eq("material_id", materialId)
    .eq("usuario_id", user.id)
    .order("criado_em", { ascending: false });

  if (error) {
    return {
      success: false,
      message: "Não foi possível carregar o histórico.",
      movimentacoes: [],
    };
  }

  return {
    success: true,
    movimentacoes: data || [],
  };
}