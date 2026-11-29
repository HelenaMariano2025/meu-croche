
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  editarMaterial,
  excluirMaterial,
  registrarMovimentacao,
  listarMovimentacoes
} from "@/app/actions/materialActions";
import styles from "./materiais.module.css";

const dadosIniciais = {
  nome: "",
  categoria: "",
  quantidade: "0",
  unidade: "",
  quantidade_minima: "1",
  observacoes: "",
};

const movimentacaoInicial = {
  tipo: "entrada",
  quantidade: "",
  observacao: "",
};

const categorias = ["Fios", "Agulhas", "Acessórios", "Outros"];

const unidades = [
  { valor: "novelo", texto: "Novelo(s)" },
  { valor: "grama", texto: "Grama(s)" },
  { valor: "metro", texto: "Metro(s)" },
  { valor: "unidade", texto: "Unidade(s)" },
  { valor: "rolo", texto: "Rolo(s)" },
  { valor: "par", texto: "Par(es)" },
];

function formatarQuantidade(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    maximumFractionDigits: 2,
  });
}

export default function ListaMateriais({ materiais }) {
  const [materialEditando, setMaterialEditando] = useState(null);
  const [materialConfirmandoExclusao, setMaterialConfirmandoExclusao] =
  useState(null);
  const [dados, setDados] = useState(dadosIniciais);
  const [mensagem, setMensagem] = useState(null);
  const [pendente, iniciarTransicao] = useTransition();

  const [materialMovimentando, setMaterialMovimentando] = useState(null);
  const [dadosMovimentacao, setDadosMovimentacao] = useState({
    tipo: "entrada",
    quantidade: "",
    observacao: "",
    });

  const [materialHistorico, setMaterialHistorico] = useState(null);
  const [historicoMovimentacoes, setHistoricoMovimentacoes] = useState([]);
  const [carregandoHistorico, setCarregandoHistorico] = useState(false);
  const [erroHistorico, setErroHistorico] = useState("");

  const router = useRouter();

  function iniciarEdicao(material) {
    setMaterialEditando(material.id);
    setDados({
      nome: material.nome,
      categoria: material.categoria,
      quantidade: String(material.quantidade),
      unidade: material.unidade,
      quantidade_minima: String(material.quantidade_minima),
      observacoes: material.observacoes || "",
    });
    setMensagem(null);
  }

  function cancelarEdicao() {
    setMaterialEditando(null);
    setDados(dadosIniciais);
    setMensagem(null);
  }

  function atualizarCampo(evento) {
    const { name, value } = evento.target;

    setDados((anterior) => ({
      ...anterior,
      [name]: value,
    }));
  }

  function iniciarMovimentacao(material, tipo) {
  setMaterialEditando(null);
  setMaterialMovimentando(material.id);
  setDadosMovimentacao({
    tipo,
    quantidade: "",
    observacao: "",
  });
  setMensagem(null);
}

function cancelarMovimentacao() {
  setMaterialMovimentando(null);
  setDadosMovimentacao({
    tipo: "entrada",
    quantidade: "",
    observacao: "",
  });
}

async function abrirHistorico(materialId) {
  if (materialHistorico === materialId) {
    setMaterialHistorico(null);
    return;
  }

  setMaterialHistorico(materialId);
  setCarregandoHistorico(true);
  setErroHistorico("");
  setHistoricoMovimentacoes([]);

  const resultado = await listarMovimentacoes(materialId);

  setCarregandoHistorico(false);

  if (!resultado.success) {
    setErroHistorico(resultado.message);
    return;
  }

  setHistoricoMovimentacoes(resultado.movimentacoes);
}

function atualizarCampoMovimentacao(evento) {
  const { name, value } = evento.target;

  setDadosMovimentacao((anterior) => ({
    ...anterior,
    [name]: value,
  }));
}

function salvarMovimentacao(evento) {
  evento.preventDefault();
  setMensagem(null);

  iniciarTransicao(async () => {
    const resultado = await registrarMovimentacao(
      materialMovimentando,
      dadosMovimentacao
    );

    setMensagem({
      texto: resultado.message,
      sucesso: resultado.success,
    });

    if (resultado.success) {
      cancelarMovimentacao();
      router.refresh();
    }
  });
}

  function salvarEdicao(evento) {
    evento.preventDefault();
    setMensagem(null);

    iniciarTransicao(async () => {
      const resultado = await editarMaterial(materialEditando, dados);

      setMensagem({
        texto: resultado.message,
        sucesso: resultado.success,
      });

      if (resultado.success) {
        setMaterialEditando(null);
        setDados(dadosIniciais);
        router.refresh();
      }
    });
  }

  function confirmarExclusao(material) {
  setMaterialConfirmandoExclusao(material);
  setMensagem(null);
}

function executarExclusao() {
  if (!materialConfirmandoExclusao) return;

  iniciarTransicao(async () => {
    const resultado = await excluirMaterial(
      materialConfirmandoExclusao.id
    );

    setMensagem({
      texto: resultado.message,
      sucesso: resultado.success,
    });

    if (resultado.success) {
      setMaterialConfirmandoExclusao(null);
      router.refresh();
    }
  });
}

  if (!materiais || materiais.length === 0) {
    return (
      <div className={styles.estadoVazio}>
        <h2>Nenhum material cadastrado ainda</h2>
        <p>
          Cadastre seus fios, agulhas e acessórios para começar a
          organizar seu estoque.
        </p>
      </div>
    );
  }

  return (
    <section>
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

      <div className={styles.listaMateriais}>
        {materiais.map((material) => {
          const estoqueBaixo =
            Number(material.quantidade) <=
            Number(material.quantidade_minima);

          return (
            <article
                key={material.id}
                className={`${styles.cartao} ${
                    materialEditando === material.id ? styles.cartaoEditando : ""
                }`}
                >
              {materialEditando === material.id ? (
                <form onSubmit={salvarEdicao} className={styles.formulario}>
                  <h2 className={styles.nomeMaterial}>
                    Editar material
                  </h2>

                  <div className={styles.gradeCampos}>
                    <div className={styles.campo}>
                      <label htmlFor={`nome-${material.id}`}>
                        Nome do material
                      </label>
                      <input
                        id={`nome-${material.id}`}
                        name="nome"
                        value={dados.nome}
                        onChange={atualizarCampo}
                        required
                      />
                    </div>

                    <div className={styles.campo}>
                      <label htmlFor={`categoria-${material.id}`}>
                        Categoria
                      </label>
                      <select
                        id={`categoria-${material.id}`}
                        name="categoria"
                        value={dados.categoria}
                        onChange={atualizarCampo}
                        required
                      >
                        {!categorias.includes(dados.categoria) && (
                          <option value={dados.categoria}>
                            {dados.categoria}
                          </option>
                        )}
                        {categorias.map((categoria) => (
                          <option key={categoria} value={categoria}>
                            {categoria}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className={styles.campo}>
                      <label htmlFor={`quantidade-${material.id}`}>
                        Quantidade disponível
                      </label>
                      <input
                        id={`quantidade-${material.id}`}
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
                      <label htmlFor={`unidade-${material.id}`}>
                        Unidade de medida
                      </label>
                      <select
                        id={`unidade-${material.id}`}
                        name="unidade"
                        value={dados.unidade}
                        onChange={atualizarCampo}
                        required
                      >
                        {!unidades.some(
                          (unidade) => unidade.valor === dados.unidade
                        ) && (
                          <option value={dados.unidade}>
                            {dados.unidade}
                          </option>
                        )}
                        {unidades.map((unidade) => (
                          <option
                            key={unidade.valor}
                            value={unidade.valor}
                          >
                            {unidade.texto}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className={styles.campo}>
                      <label htmlFor={`minima-${material.id}`}>
                        Quantidade mínima
                      </label>
                      <input
                        id={`minima-${material.id}`}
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
                    <label htmlFor={`observacoes-${material.id}`}>
                      Observações
                    </label>
                    <textarea
                      id={`observacoes-${material.id}`}
                      name="observacoes"
                      value={dados.observacoes}
                      onChange={atualizarCampo}
                      rows={3}
                    />
                  </div>

                  <button
                    type="submit"
                    className={styles.botaoSalvar}
                    disabled={pendente}
                  >
                    {pendente ? "Salvando..." : "Salvar alterações"}
                  </button>

                  <button
                    type="button"
                    className={styles.botaoExcluir}
                    onClick={cancelarEdicao}
                    disabled={pendente}
                  >
                    Cancelar
                  </button>
                </form>
              ) : (
                <>
                  <div className={styles.cartaoCabecalho}>
                    <span className={styles.categoria}>
                      {material.categoria}
                    </span>

                    <span
                      className={
                        estoqueBaixo
                          ? styles.estoqueBaixo
                          : styles.estoqueNormal
                      }
                    >
                      {estoqueBaixo ? "Estoque baixo" : "Estoque normal"}
                    </span>
                  </div>

                  <h2 className={styles.nomeMaterial}>
                    {material.nome}
                  </h2>

                  <p className={styles.quantidade}>
                    Disponível:{" "}
                    <strong>
                      {formatarQuantidade(material.quantidade)}{" "}
                      {material.unidade}
                    </strong>
                  </p>

                  <p className={styles.quantidadeMinima}>
                    Quantidade mínima:{" "}
                    {formatarQuantidade(material.quantidade_minima)}{" "}
                    {material.unidade}
                  </p>

                  {material.observacoes && (
                    <p className={styles.observacoes}>
                      {material.observacoes}
                    </p>
                  )}

                  <div className={styles.acoesCartao}>
                    <button
                      type="button"
                      className={styles.botaoEditar}
                      onClick={() => iniciarEdicao(material)}
                      disabled={pendente}
                    >
                      Editar
                    </button>

                    <button
                      type="button"
                      className={styles.botaoExcluir}
                      onClick={() => confirmarExclusao(material)}
                      disabled={pendente}
                    >
                      Excluir
                    </button>
                  </div>

                  <div className={styles.acoesMovimentacao}>
                    <button
                        type="button"
                        className={styles.botaoEntrada}
                        onClick={() => iniciarMovimentacao(material, "entrada")}
                        disabled={pendente}
                    >
                        Registrar entrada
                    </button>

                    <button
                        type="button"
                        className={styles.botaoSaida}
                        onClick={() => iniciarMovimentacao(material, "saida")}
                        disabled={pendente}
                    >
                        Registrar saída
                    </button>
                    </div>

                    <button
                        type="button"
                        className={styles.botaoHistorico}
                        onClick={() => abrirHistorico(material.id)}
                        >
                        {materialHistorico === material.id
                            ? "Fechar histórico"
                            : "Ver histórico"}
                    </button>

                    {materialHistorico === material.id && (
                        <div className={styles.historicoMovimentacoes}>
                            <h3>Histórico de movimentações</h3>

                            {carregandoHistorico && (
                            <p>Carregando histórico...</p>
                            )}

                            {erroHistorico && (
                            <p className={styles.erroHistorico}>{erroHistorico}</p>
                            )}

                            {!carregandoHistorico &&
                            !erroHistorico &&
                            historicoMovimentacoes.length === 0 && (
                                <p>Nenhuma movimentação registrada.</p>
                            )}

                            {!carregandoHistorico &&
                            historicoMovimentacoes.map((movimentacao) => (
                                <div
                                key={movimentacao.id}
                                className={styles.itemHistorico}
                                >
                                <div>
                                    <strong>
                                    {movimentacao.tipo === "entrada" ? "Entrada" : "Saída"}
                                    </strong>

                                    <span>
                                    {formatarQuantidade(movimentacao.quantidade)}{" "}
                                    {material.unidade}
                                    </span>
                                </div>

                                <time dateTime={movimentacao.criado_em}>
                                    {new Date(movimentacao.criado_em).toLocaleString("pt-BR")}
                                </time>

                                {movimentacao.observacao && (
                                    <p>{movimentacao.observacao}</p>
                                )}
                                </div>
                            ))}
                        </div>
                        )}

                    {materialMovimentando === material.id && (
                        <form
                            className={styles.formularioMovimentacao}
                            onSubmit={salvarMovimentacao}
                        >
                            <h3>
                            {dadosMovimentacao.tipo === "entrada"
                                ? "Registrar entrada"
                                : "Registrar saída"}
                            </h3>

                            <div className={styles.campo}>
                            <label htmlFor={`quantidade-movimentacao-${material.id}`}>
                                Quantidade
                            </label>

                            <input
                                id={`quantidade-movimentacao-${material.id}`}
                                type="number"
                                name="quantidade"
                                min="0.01"
                                step="0.01"
                                value={dadosMovimentacao.quantidade}
                                onChange={atualizarCampoMovimentacao}
                                required
                            />
                            </div>

                            <div className={styles.campo}>
                            <label htmlFor={`observacao-movimentacao-${material.id}`}>
                                Observação
                            </label>

                            <textarea
                                id={`observacao-movimentacao-${material.id}`}
                                name="observacao"
                                value={dadosMovimentacao.observacao}
                                onChange={atualizarCampoMovimentacao}
                                rows={3}
                            />
                            </div>

                            <button
                            type="submit"
                            className={styles.botaoSalvar}
                            disabled={pendente}
                            >
                            {pendente ? "Registrando..." : "Salvar movimentação"}
                            </button>

                            <button
                            type="button"
                            className={styles.botaoExcluir}
                            onClick={cancelarMovimentacao}
                            disabled={pendente}
                            >
                            Cancelar
                            </button>
                        </form>
                        )}
                  {materialConfirmandoExclusao?.id === material.id && (
                    <div className={styles.confirmacaoExclusao}>
                        <h3>Excluir material?</h3>

                        <p>
                        Tem certeza de que deseja excluir &quot;{material.nome}&quot;?
                        Os vínculos dele com projetos também serão removidos.
                        </p>

                        <div className={styles.acoesConfirmacao}>
                        <button
                            type="button"
                            className={styles.botaoConfirmarExclusao}
                            onClick={executarExclusao}
                            disabled={pendente}
                        >
                            {pendente ? "Excluindo..." : "Sim, excluir material"}
                        </button>

                        <button
                            type="button"
                            className={styles.botaoCancelarExclusao}
                            onClick={() => setMaterialConfirmandoExclusao(null)}
                            disabled={pendente}
                        >
                            Cancelar
                        </button>
                        </div>
                    </div>
                    )}
                </>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
