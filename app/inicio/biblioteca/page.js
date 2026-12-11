import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import CabecalhoPainel from "@/components/CabecalhoPainel";
import BibliotecaFotos from "./BibliotecaFotos";
import styles from "./biblioteca.module.css";

export default async function PaginaBiblioteca() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const nomeCompleto = user.user_metadata?.nome?.trim();
  const nomeExibicao = nomeCompleto ? nomeCompleto.split(/\s+/)[0] : user.email?.split("@")[0] || "Minha conta";
  const primeiroNome = nomeExibicao.charAt(0).toLocaleUpperCase("pt-BR") + nomeExibicao.slice(1);

  const { data: fotos, error } = await supabase
    .from("fotos_biblioteca")
    .select("id, caminho_arquivo, legenda, criado_em")
    .eq("usuario_id", user.id)
    .order("criado_em", { ascending: false });

  if (error) console.error("Erro ao carregar a Biblioteca:", error.message);

  const fotosComUrl = await Promise.all((fotos ?? []).map(async (foto) => {
    const { data, error: erroUrl } = await supabase.storage
      .from("fotos-projetos")
      .createSignedUrl(foto.caminho_arquivo, 3600);
    if (erroUrl) console.error(`Erro ao gerar URL da imagem ${foto.id}:`, erroUrl.message);
    return { ...foto, fotoAssinada: data?.signedUrl ?? null };
  }));

  return (
    <main className={styles.pagina}>
      <CabecalhoPainel nomeUsuario={primeiroNome} />
      <section className={styles.conteudo}>
        <Link href="/inicio" className={styles.voltar}>← Voltar ao painel</Link>
        <header className={styles.cabecalhoPagina}>
          <p className={styles.subtitulo}>Seu espaço de consulta</p>
          <h1 className={styles.titulo}>Biblioteca</h1>
          <p className={styles.descricao}>Reúna referências de pontos, tutoriais e inspirações para consultar durante suas criações.</p>
        </header>
        {error ? (
          <p role="alert">Não foi possível carregar suas referências. Tente novamente.</p>
        ) : (
          <BibliotecaFotos fotos={fotosComUrl} />
        )}
      </section>
    </main>
  );
}
