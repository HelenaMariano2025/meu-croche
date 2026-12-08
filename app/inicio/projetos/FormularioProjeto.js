"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { cadastrarProjeto } from "@/app/actions/authActions";
import styles from "./projetos.module.css";

export default function FormularioProjeto() {
  const router = useRouter();
  const dialogoRef = useRef(null);
  const formularioRef = useRef(null);
  const inputFotoRef = useRef(null);
  const urlFotoRef = useRef("");
  const [mensagem, setMensagem] = useState("");
  const [sucesso, setSucesso] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [preVisualizacao, setPreVisualizacao] = useState("");
  const [erroFoto, setErroFoto] = useState("");

  useEffect(() => () => {
    if (urlFotoRef.current) URL.revokeObjectURL(urlFotoRef.current);
  }, []);

  function abrirFormulario() {
    dialogoRef.current?.showModal();
  }

  function fecharFormulario() {
    if (carregando) return;
    dialogoRef.current?.close();
  }

  function atualizarFoto(arquivo) {
    setErroFoto("");
    if (urlFotoRef.current) URL.revokeObjectURL(urlFotoRef.current);
    urlFotoRef.current = "";
    setPreVisualizacao("");

    if (!arquivo) {
      if (inputFotoRef.current) inputFotoRef.current.value = "";
      return;
    }

    const tiposPermitidos = ["image/jpeg", "image/png", "image/webp"];
    if (!tiposPermitidos.includes(arquivo.type)) {
      setErroFoto("Escolha uma imagem JPG, PNG ou WebP.");
      if (inputFotoRef.current) inputFotoRef.current.value = "";
      return;
    }
    if (arquivo.size > 5 * 1024 * 1024) {
      setErroFoto("A imagem deve ter no máximo 5 MB.");
      if (inputFotoRef.current) inputFotoRef.current.value = "";
      return;
    }

    const url = URL.createObjectURL(arquivo);
    urlFotoRef.current = url;
    setPreVisualizacao(url);
  }

  async function handleCadastro(formData) {
    setCarregando(true);
    setMensagem("");
    setSucesso(false);

    try {
      const resultado = await cadastrarProjeto(formData);
      setMensagem(resultado.message);
      setSucesso(resultado.success);

      if (resultado.success) {
        formularioRef.current?.reset();
        atualizarFoto(null);
        router.refresh();
      }
    } catch {
      setMensagem("Não foi possível cadastrar o projeto. Tente novamente.");
      setSucesso(false);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className={styles.areaCadastro}>
      <button type="button" className={styles.botaoAbrirFormulario} onClick={abrirFormulario}>
        <span aria-hidden="true">+</span> Novo projeto
      </button>

      <dialog
        id="dialogoNovoProjeto"
        ref={dialogoRef}
        className={styles.dialogo}
        aria-labelledby="tituloFormularioProjeto"
        onClick={(evento) => {
          if (evento.target === dialogoRef.current) fecharFormulario();
        }}
        onCancel={(evento) => {
          if (carregando) evento.preventDefault();
        }}
      >
        <div className={styles.modalConteudo}>
          <div className={styles.modalCabecalho}>
            <div>
              <p className={styles.modalEyebrow}>Uma nova criação</p>
              <h2 id="tituloFormularioProjeto">Cadastrar projeto</h2>
              <p>Registre sua ideia e comece a acompanhar o processo.</p>
            </div>
            <button type="button" className={styles.botaoFechar} onClick={fecharFormulario} aria-label="Fechar formulário" disabled={carregando}>×</button>
          </div>

          <form ref={formularioRef} action={handleCadastro} className={styles.formulario}>
            <div className={styles.gradeCampos}>
              <div className={`${styles.campo} ${styles.campoAmplo}`}>
                <label htmlFor="nome">Nome do projeto <span>Obrigatório</span></label>
                <input id="nome" name="nome" type="text" placeholder="Ex.: Bolsa de crochê" maxLength={100} required />
              </div>

              <div className={styles.campo}>
                <label htmlFor="categoria">Categoria <span>Obrigatório</span></label>
                <select id="categoria" name="categoria" required defaultValue="">
                  <option value="" disabled>Selecione uma categoria</option>
                  <option value="Bolsa">Bolsa</option>
                  <option value="Blusa">Blusa</option>
                  <option value="Amigurumi">Amigurumi</option>
                  <option value="Decoração">Decoração</option>
                  <option value="Acessório">Acessório</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>

              <div className={styles.campo}>
                <label htmlFor="status">Status</label>
                <select id="status" name="status" defaultValue="nao_iniciado" required>
                  <option value="nao_iniciado">Não iniciado</option>
                  <option value="em_andamento">Em andamento</option>
                  <option value="concluido">Concluído</option>
                </select>
              </div>

              <div className={styles.campo}>
                <label htmlFor="data_inicio">Data de início <span>Opcional</span></label>
                <input id="data_inicio" name="data_inicio" type="date" />
              </div>

              <div className={`${styles.campo} ${styles.campoAmplo}`}>
                <label htmlFor="foto">Foto de capa <span>Opcional</span></label>
                <input
                  ref={inputFotoRef}
                  id="foto"
                  name="foto"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className={styles.inputArquivo}
                  onChange={(evento) => atualizarFoto(evento.target.files?.[0] || null)}
                />
                <label
                  htmlFor="foto"
                  className={styles.areaEnvio}
                  onDragOver={(evento) => evento.preventDefault()}
                  onDrop={(evento) => {
                    evento.preventDefault();
                    const arquivo = evento.dataTransfer.files?.[0];
                    if (arquivo && inputFotoRef.current) {
                      const transferencia = new DataTransfer();
                      transferencia.items.add(arquivo);
                      inputFotoRef.current.files = transferencia.files;
                      atualizarFoto(arquivo);
                    }
                  }}
                >
                  <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 21V5m0 0-6 6m6-6 6 6M6 20v6h20v-6" /></svg>
                  <strong>Escolher uma imagem</strong>
                  <span>JPG, PNG ou WebP · até 5 MB</span>
                </label>
                {erroFoto && <p className={styles.erroCampo} role="alert">{erroFoto}</p>}
                {preVisualizacao && (
                  <div className={styles.previaFoto}>
                    <Image src={preVisualizacao} alt="Pré-visualização da foto de capa" width={240} height={160} unoptimized />
                    <button type="button" onClick={() => atualizarFoto(null)}>Remover foto</button>
                  </div>
                )}
              </div>

              <div className={`${styles.campo} ${styles.campoAmplo}`}>
                <label htmlFor="observacoes">Observações <span>Opcional</span></label>
                <textarea id="observacoes" name="observacoes" placeholder="Anote detalhes, ideias ou materiais que deseja utilizar..." maxLength={1000} rows={4} />
                <small>Até 1.000 caracteres.</small>
              </div>
            </div>

            {mensagem && (
              <p className={sucesso ? styles.mensagemSucesso : styles.mensagemErro} role="status" aria-live="polite">{mensagem}</p>
            )}

            <div className={styles.rodapeFormulario}>
              <button type="button" className={styles.botaoCancelar} onClick={fecharFormulario} disabled={carregando}>Cancelar</button>
              <button type="submit" className={styles.botaoSalvar} disabled={carregando || Boolean(erroFoto)}>
                {carregando ? "Salvando projeto..." : "Cadastrar projeto"}
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </div>
  );
}
