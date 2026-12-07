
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
  marca: "",
  composicao: "",
  peso_gramas: "",
  metragem_metros: "",
  cor: "",
  preco_referencia: "",
  preco_pago: "",
  loja: "",
  produto_url: "",
  imagem_url: "",
};

export default function FormularioMaterial({ produtoSelecionado = null }) {
  const [aberto, setAberto] = useState(false);
  const [dados, setDados] = useState(dadosIniciais);
  const [mensagem, setMensagem] = useState(null);
  const [pendente, iniciarTransicao] = useTransition();

  const [produtoAnterior, setProdutoAnterior] = useState(produtoSelecionado);

if (produtoSelecionado !== produtoAnterior) {
  setProdutoAnterior(produtoSelecionado);

  if (produtoSelecionado) {
    setDados({
        ...dadosIniciais,
        ...produtoSelecionado,
        nome: produtoSelecionado.nome ?? "",
        categoria: produtoSelecionado.categoria ?? "",
        marca: produtoSelecionado.marca ?? "",
        composicao: produtoSelecionado.composicao ?? "",
        cor: produtoSelecionado.cor ?? "",
        loja: produtoSelecionado.loja ?? "",
        produto_url: produtoSelecionado.produto_url ?? "",
        imagem_url: produtoSelecionado.imagem_url ?? "",
        quantidade: "0",
        quantidade_minima: "1",
    });

    setAberto(true);
    setMensagem(null);
  }
}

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
        <form className={styles.formulario} onSubmit={enviarFormulario}>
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

          <h3>Informações comerciais</h3>

          <div className={styles.gradeCampos}>
            <div className={styles.campo}>
              <label htmlFor="marca">Marca</label>
              <input
                id="marca"
                name="marca"
                value={dados.marca}
                onChange={atualizarCampo}
                placeholder="Ex.: Círculo"
              />
            </div>

            <div className={styles.campo}>
              <label htmlFor="composicao">Composição</label>
              <input
                id="composicao"
                name="composicao"
                value={dados.composicao}
                onChange={atualizarCampo}
                placeholder="Ex.: 100% algodão"
              />
            </div>

            <div className={styles.campo}>
              <label htmlFor="peso_gramas">Peso (gramas)</label>
              <input
                id="peso_gramas"
                name="peso_gramas"
                type="number"
                min="0.01"
                step="0.01"
                value={dados.peso_gramas}
                onChange={atualizarCampo}
              />
            </div>

            <div className={styles.campo}>
              <label htmlFor="metragem_metros">Metragem (metros)</label>
              <input
                id="metragem_metros"
                name="metragem_metros"
                type="number"
                min="0.01"
                step="0.01"
                value={dados.metragem_metros}
                onChange={atualizarCampo}
              />
            </div>

            <div className={styles.campo}>
              <label htmlFor="cor">Cor</label>
              <input
                id="cor"
                name="cor"
                value={dados.cor}
                onChange={atualizarCampo}
                placeholder="Ex.: Rosa bebê"
              />
            </div>

            <div className={styles.campo}>
              <label htmlFor="preco_referencia">Preço encontrado (R$)</label>
              <input
                id="preco_referencia"
                name="preco_referencia"
                type="number"
                min="0"
                step="0.01"
                value={dados.preco_referencia}
                onChange={atualizarCampo}
              />
            </div>

            <div className={styles.campo}>
              <label htmlFor="preco_pago">Preço pago (R$)</label>
              <input
                id="preco_pago"
                name="preco_pago"
                type="number"
                min="0"
                step="0.01"
                value={dados.preco_pago}
                onChange={atualizarCampo}
              />
            </div>

            <div className={styles.campo}>
              <label htmlFor="loja">Loja</label>
              <input
                id="loja"
                name="loja"
                value={dados.loja}
                onChange={atualizarCampo}
                placeholder="Nome da loja"
              />
            </div>

            <div className={styles.campo}>
              <label htmlFor="produto_url">Link do produto</label>
              <input
                id="produto_url"
                name="produto_url"
                type="url"
                value={dados.produto_url}
                onChange={atualizarCampo}
                placeholder="https://..."
              />
            </div>

            <div className={styles.campo}>
              <label htmlFor="imagem_url">Link da imagem</label>
              <input
                id="imagem_url"
                name="imagem_url"
                type="url"
                value={dados.imagem_url}
                onChange={atualizarCampo}
                placeholder="https://..."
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
