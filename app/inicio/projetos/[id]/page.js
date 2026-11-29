import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import CabecalhoPainel from "@/components/CabecalhoPainel";
import styles from "./detalhe.module.css";
import ProgressoProjeto from "./componentes/ProgressoProjeto";
import EtapasProjeto from "./componentes/EtapasProjeto";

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
    .select("id, nome, descricao, ordem, concluida")
    .eq("projeto_id", id)
    .order("ordem", { ascending: true });

  if (erroEtapas) {
    console.error("Erro ao buscar etapas:", erroEtapas.message);
  }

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
          {/* ============================================
              FOTO DE CAPA
          ============================================ */}
          {fotoAssinada ? (
            <div className={styles.fotoCapa}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={fotoAssinada}
                alt={`Foto de capa do projeto ${projeto.nome}`}
                className={styles.fotoCapaImagem}
              />
            </div>
          ) : (
            <div className={styles.fotoCapaVazia} aria-hidden="true">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 64 64"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={styles.fotoCapaIcone}
              >
                <circle cx="32" cy="32" r="20" />
                <ellipse cx="32" cy="32" rx="8" ry="20" />
                <ellipse cx="32" cy="32" rx="20" ry="8" />
                <path d="M15 20 Q32 28 49 20" />
                <path d="M15 44 Q32 36 49 44" />
              </svg>
              <p className={styles.fotoCapaVaziaTexto}>Sem foto de capa</p>
            </div>
          )}

          {/* ============================================
              CABEÇALHO DO PROJETO
          ============================================ */}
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
          </div>

          <ProgressoProjeto
            projetoId={projeto.id}
            progresso={projeto.progresso}
          />

          <EtapasProjeto
            projetoId={projeto.id}
            etapas={etapas ?? []}
          />

          {/* ============================================
              INFORMAÇÕES DETALHADAS
          ============================================ */}
          <div className={styles.informacoes}>
            {/* Grade de campos */}
            <dl className={styles.campos}>
              {dataInicio && (
                <div className={styles.campo}>
                  <dt className={styles.campoRotulo}>Data de início</dt>
                  <dd className={styles.campoValor}>{dataInicio}</dd>
                </div>
              )}

              <div className={styles.campo}>
                <dt className={styles.campoRotulo}>Categoria</dt>
                <dd className={styles.campoValor}>{projeto.categoria}</dd>
              </div>

              <div className={styles.campo}>
                <dt className={styles.campoRotulo}>Status</dt>
                <dd className={styles.campoValor}>{statusLabel}</dd>
              </div>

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
        </article>
      </main>
    </div>
  );
}
