
"use client";

import { useState, useTransition } from "react";
import { cadastrarMaterial } from "@/app/actions/materialActions";
import styles from "./materiais.module.css";

const dadosIniciais = {
  nome: "",
  categoria: "",
  quantidade: "0",
  unidade: "",
  quantidade_minima: "1",
  observacoes: "",
};

export default function FormularioMaterial() {
  const [aberto, setAberto] = useState(false);
  const [dados, setDados] = useState(dadosIniciais);
  const [mensagem, setMensagem] = useState(null);
  const [pendente, iniciarTransicao] = useTransition();

  function atualizarCampo(evento) {
    const { name, value } = evento.target;

    setDados((anterior) => ({
      ...anterior,
      [name]: value,
    }));
  }

  function enviarFormulario(evento) {
    evento.preventDefault();
    setMensagem(null);

    iniciarTransicao(async () => {
      const resultado = await cadastrarMaterial(dados);

      setMensagem({
        texto: resultado.message,
        sucesso: resultado.success,
      });

      if (resultado.success) {
        setDados(dadosIniciais);
      }
    });
  }

  return (
    <section className={styles.areaCadastro}>
      <button
        type="button"
        className={styles.botaoAbrirFormulario}
        onClick={() => {
          setAberto((anterior) => !anterior);
          setMensagem(null);
        }}
        aria-expanded={aberto}
      >
        {aberto ? "Fechar formulário" : "+ Cadastrar novo material"}
      </button>

      {aberto && (
        <form
          className={styles.formulario}
          onSubmit={enviarFormulario}
        >
          <div className={styles.gradeCampos}>
            <div className={styles.campo}>
              <label htmlFor="nome">Nome do material</label>
              <input
                id="nome"
                name="nome"
                type="text"
                value={dados.nome}
                onChange={atualizarCampo}
                placeholder="Ex.: Fio de algodão"
                required
              />
            </div>

            <div className={styles.campo}>
              <label htmlFor="categoria">Categoria</label>
              <select
                id="categoria"
                name="categoria"
                value={dados.categoria}
                onChange={atualizarCampo}
                required
              >
                <option value="">Selecione uma categoria</option>
                <option value="Fios">Fios</option>
                <option value="Agulhas">Agulhas</option>
                <option value="Acessórios">Acessórios</option>
                <option value="Outros">Outros</option>
              </select>
            </div>

            <div className={styles.campo}>
              <label htmlFor="quantidade">Quantidade disponível</label>
              <input
                id="quantidade"
                name="quantidade"
                type="number"
                min="0"
                step="0.01"
                value={dados.quantidade}
                onChange={atualizarCampo}
                required
              />
            </div>

            <div className={styles.campo}>
              <label htmlFor="unidade">Unidade de medida</label>
              <select
                id="unidade"
                name="unidade"
                value={dados.unidade}
                onChange={atualizarCampo}
                required
              >
                <option value="">Selecione uma unidade</option>
                <option value="novelo">Novelo(s)</option>
                <option value="grama">Grama(s)</option>
                <option value="metro">Metro(s)</option>
                <option value="unidade">Unidade(s)</option>
                <option value="rolo">Rolo(s)</option>
                <option value="par">Par(es)</option>
              </select>
            </div>

            <div className={styles.campo}>
              <label htmlFor="quantidade_minima">
                Quantidade mínima para alerta
              </label>
              <input
                id="quantidade_minima"
                name="quantidade_minima"
                type="number"
                min="0"
                step="0.01"
                value={dados.quantidade_minima}
                onChange={atualizarCampo}
                required
              />
            </div>
          </div>

          <div className={styles.campo}>
            <label htmlFor="observacoes">Observações</label>
            <textarea
              id="observacoes"
              name="observacoes"
              value={dados.observacoes}
              onChange={atualizarCampo}
              placeholder="Informações adicionais sobre o material..."
              rows={4}
            />
          </div>

          {mensagem && (
            <p
              className={
                mensagem.sucesso
                  ? styles.mensagemSucesso
                  : styles.mensagemErro
              }
              role="status"
            >
              {mensagem.texto}
            </p>
          )}

          <button
            type="submit"
            className={styles.botaoSalvar}
            disabled={pendente}
          >
            {pendente ? "Salvando..." : "Cadastrar material"}
          </button>
        </form>
      )}
    </section>
  );
}
