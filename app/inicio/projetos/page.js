import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import CabecalhoPainel from "@/components/CabecalhoPainel";
import styles from "./projetos.module.css";
import FormularioProjeto from "./FormularioProjeto";

function formatarStatus(status) {
  if (status === "nao_iniciado") return "Não iniciado";
  if (status === "em_andamento") return "Em andamento";
  if (status === "concluido") return "Concluído";
  return status;
}

export default async function PaginaProjetos() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: projetos, error } = await supabase
    .from("projetos")
    .select("id, nome, categoria, status, data_inicio, observacoes, foto_url, criado_em")
    .eq("usuario_id", user.id)
    .order("criado_em", { ascending: false });
  
  const projetosComFoto = await Promise.all(
    (projetos || []).map(async (projeto) => {
      if (!projeto.foto_url) {
        return {
          ...projeto,
          fotoAssinada: null,
        };
      }

      const { data } = await supabase.storage
        .from("fotos-projetos")
        .createSignedUrl(projeto.foto_url, 3600);

      return {
        ...projeto,
        fotoAssinada: data?.signedUrl || null,
      };
    })
  );

  return (
    <main className={styles.pagina}>
      <CabecalhoPainel />

      <section className={styles.conteudo}>
        <Link href="/inicio" className={styles.voltar}>
          Voltar ao painel
        </Link>

        <header className={styles.cabecalho}>
          <p className={styles.subtitulo}>Meu espaço criativo</p>
          <h1 className={styles.titulo}>Meus Projetos</h1>
          <p className={styles.descricao}>
            Organize suas ideias e acompanhe cada criação em crochê.
          </p>
        </header>
        <FormularioProjeto />

        {error ? (
          <p className={styles.mensagem}>
            Não foi possível carregar seus projetos. Tente novamente.
          </p>
        ) : projetos.length === 0 ? (
          <div className={styles.estadoVazio}>
            <h2>Nenhum projeto por aqui ainda</h2>
            <p>
              Quando você cadastrar seu primeiro projeto, ele aparecerá nesta
              página.
            </p>
          </div>
        ) : (
          <div className={styles.listaProjetos}>
            {projetosComFoto.map((projeto) => (
              <Link
                key={projeto.id}
                href={`/inicio/projetos/${projeto.id}`}
                className={styles.cartaoLink}
              >
                <article className={styles.cartao}>
                  <div className={styles.cartaoCabecalho}>
                    {projeto.fotoAssinada && (
                      <Image
                        src={projeto.fotoAssinada}
                        alt={`Foto do projeto ${projeto.nome}`}
                        width={600}
                        height={200}
                        unoptimized
                        className={styles.fotoProjeto}
                      />
                    )}
                    <span className={styles.categoria}>
                      {projeto.categoria}
                    </span>
                    <span
                      className={`${styles.status} ${styles[projeto.status]}`}
                    >
                      {formatarStatus(projeto.status)}
                    </span>
                  </div>

                  <h2>{projeto.nome}</h2>

                  {projeto.data_inicio && (
                    <p>
                      <strong>Data de início:</strong>{" "}
                      {new Date(`${projeto.data_inicio}T00:00:00`).toLocaleDateString("pt-BR")}
                    </p>
                  )}

                  {projeto.observacoes && (
                    <p className={styles.observacoes}>
                      {projeto.observacoes}
                    </p>
                  )}

                  <span className={styles.verDetalhes}>
                    Ver detalhes →
                  </span>
                </article>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}