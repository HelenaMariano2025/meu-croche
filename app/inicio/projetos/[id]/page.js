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
import ObservacoesProjeto from "./componentes/ObservacoesProjeto";
import DiarioProjeto from "./componentes/DiarioProjeto";
import { calcularDiasTrabalho } from "@/lib/diasTrabalho.mjs";
import GaleriaProjeto from "./componentes/GaleriaProjeto";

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

export default async function PaginaDetalhesProjeto({ params }) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const nomeCompleto = user.user_metadata?.nome?.trim();
  const nomeExibicao = nomeCompleto
    ? nomeCompleto.split(/\s+/)[0]
    : user.email?.split("@")[0] || "Minha conta";

  const primeiroNome =
    nomeExibicao.charAt(0).toLocaleUpperCase("pt-BR") +
    nomeExibicao.slice(1);

  const { data: projeto, error } = await supabase
    .from("projetos")
    .select(
      "id, nome, categoria, status, data_inicio, data_conclusao, dias_trabalho_manual, observacoes, foto_url, progresso, tipo_lucro, valor_lucro, criado_em, atualizado_em"
    )
    .eq("id", id)
    .eq("usuario_id", user.id)
    .single();

  if (error || !projeto) notFound();

  const { data: etapas, error: erroEtapas } = await supabase
    .from("etapas_projeto")
    .select("id, nome, descricao, ordem, concluida, foto_url")
    .eq("projeto_id", id)
    .order("ordem", { ascending: true });

  if (erroEtapas) {
    console.error("Erro ao buscar etapas:", erroEtapas.message);
  }

  const { data: registrosDiario, error: erroDiario } = await supabase
    .from("diario_projeto")
    .select("id, titulo, descricao, data_registro, criado_em, atualizado_em")
    .eq("projeto_id", id)
    .order("data_registro", { ascending: false })
    .order("criado_em", { ascending: false });

  if (erroDiario) {
    console.error("Erro ao buscar registros do diário:", erroDiario.message);
  }

    const { data: fotosGaleria, error: erroGaleria } = await supabase
    .from("fotos_galeria")
    .select("id, caminho_arquivo, legenda, criado_em")
    .eq("projeto_id", id)
    .order("criado_em", { ascending: false });

  if (erroGaleria) {
    console.error("Erro ao buscar fotos da galeria:", erroGaleria.message);
  }

  const fotosGaleriaComUrl = await Promise.all(
    (fotosGaleria ?? []).map(async (foto) => {
      const { data, error: erroFoto } = await supabase.storage
        .from("fotos-projetos")
        .createSignedUrl(foto.caminho_arquivo, 3600);

      if (erroFoto) {
        console.error(
          `Erro ao gerar URL da foto ${foto.id}:`,
          erroFoto.message
        );
      }

      return {
        ...foto,
        fotoAssinada: data?.signedUrl ?? null,
      };
    })
  );

  const etapasComFoto = await Promise.all(
    (etapas ?? []).map(async (etapa) => {
      if (!etapa.foto_url) return { ...etapa, fotoAssinada: null };

      const { data, error: erroFoto } = await supabase.storage
        .from("fotos-projetos")
        .createSignedUrl(etapa.foto_url, 3600);

      if (erroFoto) {
        console.error(
          `Erro ao gerar URL da foto da etapa ${etapa.id}:`,
          erroFoto.message
        );
      }

      return { ...etapa, fotoAssinada: data?.signedUrl ?? null };
    })
  );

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

  const resultadoDiasTrabalho = calcularDiasTrabalho({
    status: projeto.status,
    dataInicio: projeto.data_inicio,
    dataConclusao: projeto.data_conclusao,
    diasManual: projeto.dias_trabalho_manual,
  });

  return (
    <div className={styles.pagina}>
      <CabecalhoPainel nomeUsuario={primeiroNome} />

      <main className={styles.conteudo}>
        <nav className={styles.navegacaoTopo} aria-label="Navegação estrutural">
          <Link href="/inicio/projetos" className={styles.voltar}>
            <span aria-hidden="true">←</span>
            Voltar aos projetos
          </Link>
        </nav>

        <article className={styles.detalhe}>
          <div className={styles.gradeDetalhes}>
            <div className={styles.colunaProjeto}>
              <section className={`${styles.cartao} ${styles.cartaoApresentacao}`}>
                <FotoCapaProjeto
                  projetoId={projeto.id}
                  fotoAssinada={fotoAssinada}
                  nomeProjeto={projeto.nome}
                />

                <div className={styles.informacoesProjeto}>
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

                  <p className={styles.dataApresentacao}>
                    Dias de trabalho:{" "}
                    <strong>
                      {resultadoDiasTrabalho.dias === null
                        ? "Não disponível"
                        : `${resultadoDiasTrabalho.dias} ${
                            resultadoDiasTrabalho.dias === 1 ? "dia" : "dias"
                          }`}
                    </strong>
                    {resultadoDiasTrabalho.origem === "manual" &&
                      " (informado manualmente)"}
                    {resultadoDiasTrabalho.origem === "automatico" &&
                      " (calculado pelo período)"}
                  </p>

                  {dataCadastro && (
                    <p className={styles.dataCadastro}>
                      Cadastrado em {dataCadastro}
                    </p>
                  )}

                  <EditarProjeto
                    key={JSON.stringify([
                      projeto.id,
                      projeto.nome,
                      projeto.categoria,
                      projeto.status,
                      projeto.data_inicio,
                      projeto.data_conclusao,
                      projeto.dias_trabalho_manual,
                      projeto.observacoes,
                    ])}
                    projeto={projeto}
                  />
                </div>
              </section>

              <section className={`${styles.cartao} ${styles.cartaoObservacoes}`}>
                <ObservacoesProjeto projeto={projeto} />
              </section>
            </div>

            <div className={styles.colunaGestao}>
              <div className={`${styles.cartao} ${styles.cartaoProgresso}`}>
                <ProgressoProjeto
                  projetoId={projeto.id}
                  progresso={projeto.progresso}
                />
              </div>

              <div className={`${styles.cartao} ${styles.cartaoEtapas}`}>
                <EtapasProjeto
                  key={JSON.stringify(etapasComFoto)}
                  projetoId={projeto.id}
                  etapas={etapasComFoto}
                />
              </div>

              <div className={`${styles.cartao} ${styles.cartaoMateriais}`}>
                <MateriaisProjeto
                  projetoId={projeto.id}
                />
              </div>
            </div>
          </div>

          <div className={styles.cartao}>
            <GaleriaProjeto
              projetoId={projeto.id}
              fotos={fotosGaleriaComUrl ?? []}
            />
          </div>

          <ExcluirProjeto projetoId={projeto.id} />
        </article>
      </main>
    </div>
  );
}
