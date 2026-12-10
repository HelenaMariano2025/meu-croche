
"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  adicionarFotosGaleria,
  excluirFotoGaleria,
} from "@/app/actions/projetoActions";
import styles from "./galeriaProjeto.module.css";

const estadoInicial = {
  success: false,
  message: "",
};

export default function GaleriaProjeto({ projetoId, fotos }) {
  const router = useRouter();
  const formularioRef = useRef(null);

  const [estado, enviarFotos, enviando] = useActionState(
    adicionarFotosGaleria.bind(null, projetoId),
    estadoInicial
  );

  const [fotoSelecionada, setFotoSelecionada] = useState(null);
  const [fotoParaExcluir, setFotoParaExcluir] = useState(null);
  const [mensagemGaleria, setMensagemGaleria] = useState(null);
  const [excluindo, iniciarExclusao] = useTransition();

  const mensagemExibida = mensagemGaleria ?? (
    estado.message
        ? {
            success: estado.success,
            message: estado.message,
        }
        : null
  );

  useEffect(() => {
    if (estado.success) {
        formularioRef.current?.reset();
        router.refresh();
    }
  }, [estado, router]);

  function confirmarExclusao() {
    if (!fotoParaExcluir) return;

    iniciarExclusao(async () => {
      const resultado = await excluirFotoGaleria(
        projetoId,
        fotoParaExcluir.id
      );

      setMensagemGaleria({
        success: resultado.success,
        message: resultado.message,
      });

      if (resultado.success) {
        setFotoParaExcluir(null);
        router.refresh();
      }
    });
  }

  return (
    <section className={styles.galeria}>
      <div className={styles.cabecalho}>
        <div>
          <h2>Galeria de fotos</h2>
          <p>Registre os momentos e a evolução do seu projeto.</p>
        </div>

        <span className={styles.contador}>
          {fotos.length} {fotos.length === 1 ? "foto" : "fotos"}
        </span>
      </div>

      <form
        ref={formularioRef}
        action={enviarFotos}
        className={styles.formulario}
      >
        <label htmlFor="fotos-galeria" className={styles.rotulo}>
          Adicionar fotos ao projeto
        </label>

        <input
          id="fotos-galeria"
          type="file"
          name="fotos"
          accept="image/jpeg,image/png,image/webp"
          multiple
          required
          className={styles.campoArquivo}
        />

        <p className={styles.ajuda}>
          Você pode selecionar várias fotos. Formatos JPG, PNG ou WebP,
          com até 5 MB por foto.
        </p>

        <button
          type="submit"
          className={styles.botaoAdicionar}
          disabled={enviando}
        >
          {enviando ? "Enviando fotos..." : "Adicionar fotos"}
        </button>
      </form>

      {mensagemExibida && (
        <p
            className={
            mensagemExibida.success
                ? styles.mensagemSucesso
                : styles.mensagemErro
            }
            role="status"
        >
            {mensagemExibida.message}
        </p>
      )}

      {fotos.length === 0 ? (
        <div className={styles.vazio}>
          <p>Nenhuma foto adicionada ainda.</p>
          <span>As fotos do seu projeto aparecerão aqui.</span>
        </div>
      ) : (
        <div className={styles.gradeFotos}>
          {fotos.map((foto) => (
            <div key={foto.id} className={styles.itemFoto}>
              {foto.fotoAssinada ? (
                <button
                  type="button"
                  className={styles.botaoFoto}
                  onClick={() => setFotoSelecionada(foto)}
                  aria-label="Visualizar foto ampliada"
                >
                  <Image
                    src={foto.fotoAssinada}
                    alt={foto.legenda || "Foto do projeto"}
                    fill
                    sizes="(max-width: 600px) 45vw, 200px"
                    unoptimized
                  />
                </button>
              ) : (
                <div className={styles.fotoIndisponivel}>
                  Foto indisponível
                </div>
              )}

              <button
                type="button"
                className={styles.botaoExcluir}
                onClick={() => {
                  setMensagemExclusao(null);
                  setFotoParaExcluir(foto);
                }}
              >
                Excluir
              </button>
            </div>
          ))}
        </div>
      )}

      {fotoSelecionada && (
        <div
          className={styles.modal}
          role="dialog"
          aria-modal="true"
          aria-label="Visualização da foto"
          onClick={() => setFotoSelecionada(null)}
        >
          <div
            className={styles.conteudoModal}
            onClick={(evento) => evento.stopPropagation()}
          >
            <button
              type="button"
              className={styles.fecharModal}
              onClick={() => setFotoSelecionada(null)}
              aria-label="Fechar visualização"
            >
              Fechar
            </button>

            <Image
              src={fotoSelecionada.fotoAssinada}
              alt={fotoSelecionada.legenda || "Foto ampliada do projeto"}
              width={1200}
              height={900}
              className={styles.fotoAmpliada}
              unoptimized
            />

            {fotoSelecionada.legenda && (
              <p>{fotoSelecionada.legenda}</p>
            )}
          </div>
        </div>
      )}

      {fotoParaExcluir && (
        <div className={styles.modal}>
          <div className={styles.confirmacao}>
            <h3>Excluir esta foto?</h3>
            <p>
              A foto será removida da galeria e do armazenamento.
              Essa ação não poderá ser desfeita.
            </p>

            <div className={styles.acoesConfirmacao}>
              <button
                type="button"
                className={styles.botaoCancelar}
                onClick={() => setFotoParaExcluir(null)}
                disabled={excluindo}
              >
                Cancelar
              </button>

              <button
                type="button"
                className={styles.botaoConfirmar}
                onClick={confirmarExclusao}
                disabled={excluindo}
              >
                {excluindo ? "Excluindo..." : "Excluir foto"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
