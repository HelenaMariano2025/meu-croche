"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { adicionarFotosBiblioteca, excluirFotoBiblioteca } from "@/app/actions/bibliotecaActions";
import styles from "./biblioteca.module.css";

const estadoInicial = { success: false, message: "" };

export default function BibliotecaFotos({ fotos }) {
  const router = useRouter();
  const formularioRef = useRef(null);
  const [estado, enviarFotos, enviando] = useActionState(adicionarFotosBiblioteca, estadoInicial);
  const [fotoSelecionada, setFotoSelecionada] = useState(null);
  const [fotoParaExcluir, setFotoParaExcluir] = useState(null);
  const [mensagemExclusao, setMensagemExclusao] = useState(null);
  const [excluindo, iniciarExclusao] = useTransition();

  useEffect(() => {
    if (estado.success) {
      formularioRef.current?.reset();
      router.refresh();
    }
  }, [estado, router]);

  const mensagem = mensagemExclusao ?? (estado.message ? { success: estado.success, message: estado.message } : null);

  function confirmarExclusao() {
    if (!fotoParaExcluir) return;
    iniciarExclusao(async () => {
      const resultado = await excluirFotoBiblioteca(fotoParaExcluir.id);
      setMensagemExclusao(resultado);
      if (resultado.success) {
        setFotoParaExcluir(null);
        router.refresh();
      }
    });
  }

  return (
    <section className={styles.galeria} aria-labelledby="titulo-referencias">
      <div className={styles.cabecalhoGaleria}>
        <div>
          <h2 id="titulo-referencias">Minhas referências</h2>
          <p>Guarde imagens de pontos, ideias e inspirações para consultar quando quiser.</p>
        </div>
        <span className={styles.contador}>{fotos.length} {fotos.length === 1 ? "imagem" : "imagens"}</span>
      </div>

      <form ref={formularioRef} action={enviarFotos} className={styles.formulario} onSubmit={() => setMensagemExclusao(null)}>
        <label htmlFor="fotos-biblioteca" className={styles.rotulo}>Adicionar imagens à Biblioteca</label>
        <input id="fotos-biblioteca" type="file" name="fotos" accept="image/jpeg,image/png,image/webp" multiple required className={styles.campoArquivo} />
        <p className={styles.ajuda}>Selecione uma ou várias imagens. Formatos JPG, PNG ou WebP, com até 5 MB por imagem.</p>
        <button type="submit" className={styles.botaoAdicionar} disabled={enviando}>{enviando ? "Enviando imagens..." : "Adicionar à Biblioteca"}</button>
      </form>

      {mensagem && <p className={mensagem.success ? styles.mensagemSucesso : styles.mensagemErro} role="status">{mensagem.message}</p>}

      {fotos.length === 0 ? (
        <div className={styles.vazio}><p>Sua Biblioteca está vazia.</p><span>Adicione imagens de pontos, tutoriais e inspirações para criar sua coleção pessoal.</span></div>
      ) : (
        <div className={styles.gradeFotos}>
          {fotos.map((foto) => (
            <article key={foto.id} className={styles.itemFoto}>
              {foto.fotoAssinada ? (
                <button type="button" className={styles.botaoFoto} onClick={() => setFotoSelecionada(foto)} aria-label="Visualizar imagem ampliada">
                  <Image src={foto.fotoAssinada} alt={foto.legenda || "Referência de crochê salva na Biblioteca"} fill sizes="(max-width: 600px) 45vw, 220px" unoptimized />
                </button>
              ) : <div className={styles.fotoIndisponivel}>Imagem indisponível</div>}
              <button type="button" className={styles.botaoExcluir} onClick={() => { setMensagemExclusao(null); setFotoParaExcluir(foto); }}>Excluir</button>
            </article>
          ))}
        </div>
      )}

      {fotoSelecionada && (
        <div className={styles.modal} role="dialog" aria-modal="true" aria-label="Visualização da imagem" onClick={() => setFotoSelecionada(null)}>
          <div className={styles.conteudoModal} onClick={(evento) => evento.stopPropagation()}>
            <button type="button" className={styles.fecharModal} onClick={() => setFotoSelecionada(null)}>Fechar</button>
            <Image src={fotoSelecionada.fotoAssinada} alt={fotoSelecionada.legenda || "Referência ampliada"} width={1200} height={900} className={styles.fotoAmpliada} unoptimized />
          </div>
        </div>
      )}

      {fotoParaExcluir && (
        <div className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="titulo-confirmacao-exclusao">
          <div className={styles.confirmacao}>
            <h3 id="titulo-confirmacao-exclusao">Excluir esta imagem?</h3>
            <p>A imagem será removida da Biblioteca e do armazenamento.</p>
            <div className={styles.acoesConfirmacao}>
              <button type="button" className={styles.botaoCancelar} onClick={() => setFotoParaExcluir(null)} disabled={excluindo}>Cancelar</button>
              <button type="button" className={styles.botaoConfirmar} onClick={confirmarExclusao} disabled={excluindo}>{excluindo ? "Excluindo..." : "Excluir imagem"}</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
