import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import CabecalhoPainel from "@/components/CabecalhoPainel";
import FormularioMaterial from "./FormularioMaterial";
import ListaMateriais from "./ListaMateriais";
import styles from "./materiais.module.css";

export default async function PaginaMateriais() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: materiais, error } = await supabase
    .from("materiais")
    .select("*")
    .eq("usuario_id", user.id)
    .order("nome", { ascending: true });

  return (
    <main className={styles.pagina}>
      <CabecalhoPainel />

      <section className={styles.conteudo}>
        <Link href="/inicio" className={styles.voltar}>
          Voltar ao painel
        </Link>

        <header className={styles.cabecalho}>
          <p className={styles.subtitulo}>Meu espaço criativo</p>

          <h1 className={styles.titulo}>Meus Materiais</h1>

          <p className={styles.descricao}>
            Organize seus fios, agulhas e acessórios e acompanhe seu estoque.
          </p>
        </header>

        <FormularioMaterial />

        {error ? (
          <p className={styles.mensagem}>
            Não foi possível carregar seus materiais.
          </p>
        ) : (
          <ListaMateriais materiais={materiais || []} />
        )}
      </section>
    </main>
  );
}