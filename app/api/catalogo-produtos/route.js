import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: erroAutenticacao,
    } = await supabase.auth.getUser();

    if (erroAutenticacao || !user) {
      return NextResponse.json(
        { erro: "Você precisa estar autenticado para pesquisar produtos." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);

    const busca = searchParams.get("busca")?.trim() || "";
    const categoria = searchParams.get("categoria")?.trim() || "";

    if (!busca && !categoria) {
      return NextResponse.json(
        { erro: "Informe um nome ou uma categoria para pesquisar." },
        { status: 400 }
      );
    }

    let consulta = supabase
      .from("catalogo_produtos")
      .select(
        "id, nome, categoria, marca, composicao, peso_gramas, metragem_metros, cor, preco_referencia, loja, produto_url, imagem_url"
      )
      .eq("ativo", true)
      .order("nome", { ascending: true })
      .limit(30);

    if (busca) {
      const termo = busca.replace(/[,%()]/g, " ").trim();

      if (!termo) {
        return NextResponse.json({ produtos: [] });
      }

      consulta = consulta.or(
        `nome.ilike.%${termo}%,marca.ilike.%${termo}%,categoria.ilike.%${termo}%`
      );
    }

    if (categoria) {
      consulta = consulta.eq("categoria", categoria);
    }

    const { data: produtos, error } = await consulta;

    if (error) {
      console.error("Erro ao pesquisar catálogo:", error);

      return NextResponse.json(
        { erro: "Não foi possível pesquisar os produtos." },
        { status: 500 }
      );
    }

    return NextResponse.json({ produtos: produtos || [] });
  } catch (erro) {
    console.error("Erro na API do catálogo:", erro);

    return NextResponse.json(
      { erro: "Ocorreu um erro inesperado na pesquisa." },
      { status: 500 }
    );
  }
}