import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import CabecalhoPainel from "@/components/CabecalhoPainel";
import {
  BUCKET_ARQUIVOS_BIBLIOTECA,
  BUCKET_IMAGENS_BIBLIOTECA,
} from "@/lib/bibliotecaValidacoes.mjs";
import BibliotecaFotos from "./BibliotecaFotos";
import styles from "./biblioteca.module.css";

export default async function PaginaBiblioteca() {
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
    nomeExibicao.charAt(0).toLocaleUpperCase("pt-BR") + nomeExibicao.slice(1);

  const { data: referencias, error } = await supabase
    .from("fotos_biblioteca")
    .select(
      "id, tipo, titulo, legenda, categoria, url, conteudo, caminho_arquivo, bucket_arquivo, nome_arquivo, tipo_mime, tamanho_bytes, criado_em, atualizado_em"
    )
    .eq("usuario_id", user.id)
    .order("criado_em", { ascending: false });

  if (error) {
    console.error("Erro ao carregar a Biblioteca:", error.message);
  }

  const referenciasComUrl = await Promise.all(
    (referencias ?? []).map(async (item) => {
      if (!item.caminho_arquivo) {
        return { ...item, urlAssinada: null, urlDownload: null };
      }

      const bucket =
        item.bucket_arquivo ||
        (item.tipo === "arquivo"
          ? BUCKET_ARQUIVOS_BIBLIOTECA
          : BUCKET_IMAGENS_BIBLIOTECA);

      const { data, error: erroUrl } = await supabase.storage
        .from(bucket)
        .createSignedUrl(item.caminho_arquivo, 3600);

      if (erroUrl) {
        console.error(
          `Erro ao gerar URL da referência ${item.id}:`,
          erroUrl.message
        );
      }

      let urlDownload = null;
      if (item.tipo === "arquivo") {
        const { data: dadosDownload, error: erroDownload } =
          await supabase.storage
            .from(bucket)
            .createSignedUrl(item.caminho_arquivo, 3600, {
              download: item.nome_arquivo || true,
            });

        if (erroDownload) {
          console.error(
            `Erro ao gerar URL de download da referência ${item.id}:`,
            erroDownload.message
          );
        }
        urlDownload = dadosDownload?.signedUrl ?? null;
      }

      return {
        ...item,
        urlAssinada: data?.signedUrl ?? null,
        urlDownload,
      };
    })
  );

  return (
    <main className={styles.pagina}>
      <CabecalhoPainel nomeUsuario={primeiroNome} />
      <section className={styles.conteudo}>
        <Link href="/inicio" className={styles.voltar}>
          <span aria-hidden="true">←</span> Voltar ao painel
        </Link>

        {error ? (
          <div className={styles.alertaErro} role="alert">
            Não foi possível carregar suas referências. Tente novamente.
          </div>
        ) : (
          <BibliotecaFotos referencias={referenciasComUrl} />
        )}
      </section>
    </main>
  );
}
