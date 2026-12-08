import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import CabecalhoPainel from "@/components/CabecalhoPainel";
import AreaMateriais from "./AreaMateriais";
import ListaMateriais from "./ListaMateriais";
import styles from "./materiais.module.css";

export default async function PaginaMateriais() {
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

  const { data: materiais, error } = await supabase
    .from("materiais")
    .select("*")
    .eq("usuario_id", user.id)
    .order("nome", { ascending: true });

  const lista = materiais || [];
  const quantidadeBaixa = lista.filter(
    (material) => Number(material.quantidade) <= Number(material.quantidade_minima)
  ).length;

  return (
    <main className={styles.pagina}>
      <CabecalhoPainel nomeUsuario={primeiroNome} />
      <section className={styles.conteudo}>
        <Link href="/inicio" className={styles.voltar}>
          <span aria-hidden="true">←</span> Voltar ao painel
        </Link>

        <header className={styles.cabecalho}>
          <div className={styles.cabecalhoTexto}>
            <p className={styles.subtitulo}>Meu espaço criativo</p>
            <h1 className={styles.titulo}>Meus Materiais</h1>
            <p className={styles.descricao}>
              Organize seus fios, agulhas e acessórios e acompanhe seu estoque.
            </p>
          </div>
          <AreaMateriais />
        </header>

        {!error && (
          <div className={styles.resumoMateriais} aria-label="Resumo do estoque">
            <div><span>Total de materiais</span><strong>{lista.length}</strong></div>
            <div><span>Estoque baixo</span><strong>{quantidadeBaixa}</strong></div>
            <div><span>Estoque normal</span><strong>{lista.length - quantidadeBaixa}</strong></div>
          </div>
        )}

        {error ? (
          <p className={styles.mensagemErro} role="alert">
            Não foi possível carregar seus materiais.
          </p>
        ) : (
          <ListaMateriais materiais={lista} />
        )}
      </section>
    </main>
  );
}
