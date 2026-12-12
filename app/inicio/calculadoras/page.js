import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import CabecalhoPainel from "@/components/CabecalhoPainel";
import CalculadoraIntegrada from "./CalculadoraIntegrada";
import styles from "./calculadoras.module.css";

export default async function PaginaCalculadoras() {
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

  const { data: projetos, error } = await supabase
    .from("projetos")
    .select(
      "id, nome, categoria, status, data_inicio, data_conclusao, dias_trabalho_manual, tipo_lucro, valor_lucro, tipo_mao_obra, valor_mao_obra, horas_trabalho_efetivo, dias_trabalho_efetivo"
    )
    .eq("usuario_id", user.id)
    .order("nome", { ascending: true });

  if (error) {
    console.error("Erro ao carregar projetos para a calculadora:", error.message);
  }

  return (
    <div className={styles.pagina}>
      <CabecalhoPainel nomeUsuario={primeiroNome} />

      <main className={styles.conteudo}>
        <Link href="/inicio" className={styles.voltar}>
          <span aria-hidden="true">←</span> Voltar ao painel
        </Link>

        <header className={styles.cabecalhoPagina}>
          <p className={styles.preTitulo}>Planejamento de produção</p>
          <h1 className={styles.titulo}>Calculadora de custo e preço</h1>
          <p className={styles.subtitulo}>
            Consulte os materiais utilizados no projeto, estime seus custos e
            defina um preço de venda considerando o lucro desejado.
          </p>
        </header>

        {error ? (
          <section className={styles.estadoVazio}>
            <h2>Não foi possível carregar seus projetos</h2>
            <p>Tente atualizar a página. Se o problema continuar, tente novamente mais tarde.</p>
          </section>
        ) : (
          <CalculadoraIntegrada projetos={projetos ?? []} />
        )}
      </main>

      <footer className={styles.rodape}>MEU CROCHÊ · ORGANIZE, CRIE E VALORIZE</footer>
    </div>
  );
}
