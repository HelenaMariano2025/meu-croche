import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import CabecalhoPainel from "@/components/CabecalhoPainel";
import styles from "./detalhe.module.css";
import ProgressoProjeto from "./componentes/ProgressoProjeto";
import EtapasProjeto from "./componentes/EtapasProjeto";
import FotoCapaProjeto from "./componentes/FotoCapaProjeto";
import MateriaisProjeto from "./componentes/MateriaisProjeto";
import EditarProjeto from "./componentes/EditarProjeto";
import ExcluirProjeto from "./componentes/ExcluirProjeto";

/* =====================================================
   Helpers de formatação
===================================================== */

function formatarStatus(status) {
  const mapa = {
    nao_iniciado: "Não iniciado",
    em_andamento: "Em andamento",
    concluido: "Concluído",
  };
  return mapa[status] ?? status;
}

function formatarData(dataISO) {
  if (!dataISO) return null;
  return new Date(`${dataISO}T00:00:00`).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatarDataHora(dataISO) {
  if (!dataISO) return null;
  return new Date(dataISO).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

/* =====================================================
   Página de detalhes do projeto — /inicio/projetos/[id]
===================================================== */

export default async function PaginaDetalhesProjeto({ params }) {
  // Nesta versão do Next.js, params é uma Promise — await obrigatório.
  const { id } = await params;

  const supabase = await createClient();

  // Verifica autenticação no servidor.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Busca o projeto. O RLS já garante que só retorna projetos do usuário logado,
  // mas filtramos também por usuario_id como defesa em profundidade.
  const { data: projeto, error } = await supabase
    .from("projetos")
    .select(
      "id, nome, categoria, status, data_inicio, observacoes, foto_url, progresso, criado_em, atualizado_em"
    )
    .eq("id", id)
    .eq("usuario_id", user.id)
    .single();

  // Projeto não encontrado ou não pertence ao usuário → 404.
  if (error || !projeto) {
    notFound();
  }

  const { data: etapas, error: erroEtapas } = await supabase
    .from("etapas_projeto")
    .select("id, nome, descricao, ordem, concluida, foto_url")
    .eq("projeto_id", id)
    .order("ordem", { ascending: true });

  if (erroEtapas) {
    console.error("Erro ao buscar etapas:", erroEtapas.message);
  }

  const etapasComFoto = await Promise.all(
  (etapas ?? []).map(async (etapa) => {
    if (!etapa.foto_url) {
      return {
        ...etapa,
        fotoAssinada: null,
      };
    }

    const { data, error } = await supabase.storage
      .from("fotos-projetos")
      .createSignedUrl(etapa.foto_url, 3600);

    if (error) {
      console.error(
        `Erro ao gerar URL da foto da etapa ${etapa.id}:`,
        error.message
      );
    }

    return {
      ...etapa,
      fotoAssinada: data?.signedUrl ?? null,
    };
  })
);

  // Gera URL assinada para a foto (bucket privado), validade de 1 hora.
  let fotoAssinada = null;
  if (projeto.foto_url) {
    const { data } = await supabase.storage
      .from("fotos-projetos")
      .createSignedUrl(projeto.foto_url, 3600);
    fotoAssinada = data?.signedUrl ?? null;
  }

  const statusLabel = formatarStatus(projeto.status);
  const dataInicio = formatarData(projeto.data_inicio);
  const dataCadastro = formatarDataHora(projeto.criado_em);

  return (
    <div className={styles.pagina}>
      <CabecalhoPainel />

      <main className={styles.conteudo}>
        {/* Navegação de retorno */}
        <nav className={styles.navegacaoTopo} aria-label="Navegação de volta">
          <Link href="/inicio/projetos" className={styles.voltar}>
            ← Voltar aos projetos
          </Link>
        </nav>

        <article className={styles.detalhe}>
          <section className={styles.apresentacao}>
            <div className={styles.areaCapa}>
              <FotoCapaProjeto
                projetoId={projeto.id}
                fotoAssinada={fotoAssinada}
                nomeProjeto={projeto.nome}
              />
            </div>

            <div className={styles.cabecalho}>
              <div className={styles.cabecalhoMeta}>
                <span className={styles.categoria}>{projeto.categoria}</span>

                <span
                  className={`${styles.status} ${styles[projeto.status]}`}
                  aria-label={`Status: ${statusLabel}`}
                >
                  {statusLabel}
                </span>
              </div>

              <h1 className={styles.titulo}>{projeto.nome}</h1>

              {dataInicio && (
                <p className={styles.dataApresentacao}>
                  Iniciado em {dataInicio}
                </p>
              )}
            </div>
          </section>

          <EditarProjeto
            projeto={projeto}
            fotoAssinada={fotoAssinada}
          />

          <ProgressoProjeto
            projetoId={projeto.id}
            progresso={projeto.progresso}
          />

          <EtapasProjeto
            projetoId={projeto.id}
            etapas={etapasComFoto}
          />

          <MateriaisProjeto projetoId={projeto.id} />

          {/* ============================================
              INFORMAÇÕES DETALHADAS
          ============================================ */}
          <div className={styles.informacoes}>
            {/* Grade de campos */}
            <dl className={styles.campos}>
              {dataCadastro && (
                <div className={styles.campo}>
                  <dt className={styles.campoRotulo}>Cadastrado em</dt>
                  <dd className={styles.campoValor}>{dataCadastro}</dd>
                </div>
              )}
            </dl>

            {/* Observações */}
            {projeto.observacoes && (
              <div className={styles.observacoes}>
                <h2 className={styles.observacoesTitulo}>Observações</h2>
                <p className={styles.observacoesTexto}>{projeto.observacoes}</p>
              </div>
            )}
          </div>

          {/* ============================================
              RODAPÉ DO ARTIGO — link de volta
          ============================================ */}
          <div className={styles.acoes}>
            <Link href="/inicio/projetos" className={styles.botaoVoltar}>
              ← Voltar à listagem
            </Link>
          </div>

          <ExcluirProjeto projetoId={projeto.id} />

        </article>
      </main>
    </div>
  );
}
