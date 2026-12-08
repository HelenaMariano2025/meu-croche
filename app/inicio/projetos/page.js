import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import CabecalhoPainel from "@/components/CabecalhoPainel";
import styles from "./projetos.module.css";
import FormularioProjeto from "./FormularioProjeto";
import ListaProjetos from "./ListaProjetos";

export default async function PaginaProjetos() {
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
    .select("id, nome, categoria, status, data_inicio, observacoes, foto_url, progresso, criado_em")
    .eq("usuario_id", user.id)
    .order("criado_em", { ascending: false });

  const projetosComFoto = await Promise.all(
    (projetos || []).map(async (projeto) => {
      if (!projeto.foto_url) return { ...projeto, fotoAssinada: null };

      const { data } = await supabase.storage
        .from("fotos-projetos")
        .createSignedUrl(projeto.foto_url, 3600);

      return { ...projeto, fotoAssinada: data?.signedUrl || null };
    })
  );

  return (
    <main className={styles.pagina}>
      <CabecalhoPainel nomeUsuario={primeiroNome} />
      <section className={styles.conteudo}>
        <Link href="/inicio" className={styles.voltar}>
          <span aria-hidden="true">←</span> Voltar ao painel
        </Link>

        <header className={styles.cabecalho}>
          <div className={styles.introducao}>
            <p className={styles.subtitulo}>Meu espaço criativo</p>
            <h1 className={styles.titulo}>Meus Projetos</h1>
            <p className={styles.descricao}>
              Organize suas ideias e acompanhe cada criação em crochê.
            </p>
          </div>
          <FormularioProjeto />
        </header>

        {error ? (
          <p className={styles.mensagem} role="alert">
            Não foi possível carregar seus projetos. Tente novamente.
          </p>
        ) : (
          <ListaProjetos projetos={projetosComFoto} />
        )}
      </section>
    </main>
  );
}
