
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

const movimentacaoInicial = {
  tipo: "entrada",
  quantidade: "",
  observacao: "",
};

const categorias = [
  "Fios",
  "Linhas",
  "Agulhas",
  "Acessórios",
  "Outros",
];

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

function formatarUnidade(unidade, quantidade) {
  const plural = Number(quantidade) !== 1;

  const unidades = {
    novelo: plural ? "novelos" : "novelo",
    grama: plural ? "gramas" : "grama",
    metro: plural ? "metros" : "metro",
    unidade: plural ? "unidades" : "unidade",
    rolo: plural ? "rolos" : "rolo",
    par: plural ? "pares" : "par",
  };

  return unidades[unidade] || unidade;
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
  const [filtroNome, setFiltroNome] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("todos");
  const [filtroCategoria, setFiltroCategoria] = useState("todas");
  const [filtroCor, setFiltroCor] = useState("todas");
  const [ordenacao, setOrdenacao] = useState("nome");
  const listaMateriais = materiais || [];

    const cores = [
    ...new Set(
        listaMateriais
        .map((material) => material.cor)
        .filter(Boolean)
    ),
    ].sort((a, b) => a.localeCompare(b, "pt-BR"));

    const materiaisFiltrados = listaMateriais
    .filter((material) => {
        const estoqueBaixo =
        Number(material.quantidade) <=
        Number(material.quantidade_minima);

        const correspondeNome = material.nome.toLocaleLowerCase("pt-BR").includes(filtroNome.trim().toLocaleLowerCase("pt-BR"));

        const correspondeStatus =
        filtroStatus === "todos" ||
        (filtroStatus === "baixo" && estoqueBaixo) ||
        (filtroStatus === "normal" && !estoqueBaixo);

        const correspondeCategoria =
        filtroCategoria === "todas" ||
        material.categoria === filtroCategoria;

        const correspondeCor =
        filtroCor === "todas" || material.cor === filtroCor;

        return (
        correspondeNome &&
        correspondeStatus &&
        correspondeCategoria &&
        correspondeCor
        );
    })
    .sort((a, b) => {
        if (ordenacao === "disponibilidade") {
        return Number(a.quantidade) - Number(b.quantidade);
        }

        return a.nome.localeCompare(b.nome, "pt-BR");
    });

  

  function iniciarEdicao(material) {
    setMaterialEditando(material.id);

    setDados({
        nome: material.nome,
        categoria: material.categoria,
        quantidade: String(material.quantidade),
        unidade: material.unidade,
        quantidade_minima: String(material.quantidade_minima),
        observacoes: material.observacoes || "",
        marca: material.marca || "",
        composicao: material.composicao || "",
        peso_gramas: material.peso_gramas == null
        ? ""
        : String(material.peso_gramas),
        metragem_metros: material.metragem_metros == null
        ? ""
        : String(material.metragem_metros),
        cor: material.cor || "",
        preco_referencia: material.preco_referencia == null
        ? ""
        : String(material.preco_referencia),
        preco_pago: material.preco_pago == null
        ? ""
        : String(material.preco_pago),
        loja: material.loja || "",
        produto_url: material.produto_url || "",
        imagem_url: material.imagem_url || "",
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

      <div className={styles.filtrosMateriais}>
        <div className={styles.buscaEstoque}>
          <label htmlFor="busca-estoque">Buscar no meu estoque</label>
          <input id="busca-estoque" type="search" value={filtroNome} onChange={(evento) => setFiltroNome(evento.target.value)} placeholder="Nome do material..." />
        </div>
        <div className={styles.campoFiltro}>
            <label htmlFor="filtro-status">Status do estoque</label>
            <select
            id="filtro-status"
            value={filtroStatus}
            onChange={(evento) => setFiltroStatus(evento.target.value)}
            >
            <option value="todos">Todos</option>
            <option value="baixo">Estoque baixo</option>
            <option value="normal">Estoque normal</option>
            </select>
        </div>

        <div className={styles.campoFiltro}>
            <label htmlFor="filtro-categoria">Categoria</label>
            <select
            id="filtro-categoria"
            value={filtroCategoria}
            onChange={(evento) => setFiltroCategoria(evento.target.value)}
            >
            <option value="todas">Todas</option>
            {categorias.map((categoria) => (
                <option key={categoria} value={categoria}>
                {categoria}
                </option>
            ))}
            </select>
        </div>

        <div className={styles.campoFiltro}>
            <label htmlFor="filtro-cor">Cor</label>
            <select
            id="filtro-cor"
            value={filtroCor}
            onChange={(evento) => setFiltroCor(evento.target.value)}
            >
            <option value="todas">Todas</option>
            {cores.map((cor) => (
                <option key={cor} value={cor}>
                {cor}
                </option>
            ))}
            </select>
        </div>

        <div className={styles.campoFiltro}>
            <label htmlFor="ordenacao-materiais">Ordenar por</label>
            <select
            id="ordenacao-materiais"
            value={ordenacao}
            onChange={(evento) => setOrdenacao(evento.target.value)}
            >
            <option value="nome">Nome (A–Z)</option>
            <option value="disponibilidade">
                Menor quantidade disponível
            </option>
            </select>
        </div>
        {(filtroNome || filtroStatus !== "todos" || filtroCategoria !== "todas" || filtroCor !== "todas" || ordenacao !== "nome") && (
          <button type="button" className={styles.limparFiltros} onClick={() => {
            setFiltroNome("");
            setFiltroStatus("todos");
            setFiltroCategoria("todas");
            setFiltroCor("todas");
            setOrdenacao("nome");
          }}>Limpar filtros</button>
        )}
        </div>

        <p className={styles.totalMateriais}>
        Exibindo {materiaisFiltrados.length} de {listaMateriais.length} materiais
        </p>

        {materiaisFiltrados.length === 0 ? (
            <div className={styles.estadoVazio}>
                <h2>Nenhum material encontrado</h2>
                <p>Altere os filtros para visualizar outros materiais.</p>
            </div>
        ) : (
    

      <div className={styles.listaMateriais}>
        {materiaisFiltrados.map((material) => {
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

                  <h3>Informações comerciais</h3>

                  <div className={styles.gradeCampos}>
                    <div className={styles.campo}>
                      <label htmlFor={`marca-${material.id}`}>Marca</label>
                      <input
                        id={`marca-${material.id}`}
                        name="marca"
                        value={dados.marca}
                        onChange={atualizarCampo}
                      />
                    </div>

                    <div className={styles.campo}>
                      <label htmlFor={`composicao-${material.id}`}>
                        Composição
                      </label>
                      <input
                        id={`composicao-${material.id}`}
                        name="composicao"
                        value={dados.composicao}
                        onChange={atualizarCampo}
                      />
                    </div>

                    <div className={styles.campo}>
                      <label htmlFor={`peso-${material.id}`}>
                        Peso (gramas)
                      </label>
                      <input
                        id={`peso-${material.id}`}
                        name="peso_gramas"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={dados.peso_gramas}
                        onChange={atualizarCampo}
                      />
                    </div>

                    <div className={styles.campo}>
                      <label htmlFor={`metragem-${material.id}`}>
                        Metragem (metros)
                      </label>
                      <input
                        id={`metragem-${material.id}`}
                        name="metragem_metros"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={dados.metragem_metros}
                        onChange={atualizarCampo}
                      />
                    </div>

                    <div className={styles.campo}>
                      <label htmlFor={`cor-${material.id}`}>Cor</label>
                      <input
                        id={`cor-${material.id}`}
                        name="cor"
                        value={dados.cor}
                        onChange={atualizarCampo}
                      />
                    </div>

                    <div className={styles.campo}>
                      <label htmlFor={`preco-referencia-${material.id}`}>
                        Preço encontrado (R$)
                      </label>
                      <input
                        id={`preco-referencia-${material.id}`}
                        name="preco_referencia"
                        type="number"
                        min="0"
                        step="0.01"
                        value={dados.preco_referencia}
                        onChange={atualizarCampo}
                      />
                    </div>

                    <div className={styles.campo}>
                      <label htmlFor={`preco-pago-${material.id}`}>
                        Preço pago (R$)
                      </label>
                      <input
                        id={`preco-pago-${material.id}`}
                        name="preco_pago"
                        type="number"
                        min="0"
                        step="0.01"
                        value={dados.preco_pago}
                        onChange={atualizarCampo}
                      />
                    </div>

                    <div className={styles.campo}>
                      <label htmlFor={`loja-${material.id}`}>Loja</label>
                      <input
                        id={`loja-${material.id}`}
                        name="loja"
                        value={dados.loja}
                        onChange={atualizarCampo}
                      />
                    </div>

                    <div className={styles.campo}>
                      <label htmlFor={`produto-url-${material.id}`}>
                        Link do produto
                      </label>
                      <input
                        id={`produto-url-${material.id}`}
                        name="produto_url"
                        type="url"
                        value={dados.produto_url}
                        onChange={atualizarCampo}
                      />
                    </div>

                    <div className={styles.campo}>
                      <label htmlFor={`imagem-url-${material.id}`}>
                        Link da imagem
                      </label>
                      <input
                        id={`imagem-url-${material.id}`}
                        name="imagem_url"
                        type="url"
                        value={dados.imagem_url}
                        onChange={atualizarCampo}
                      />
                    </div>
                  </div>

                  <div className={styles.campo}>
                    <label htmlFor={`observacoes-${material.id}`}>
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
                  <div className={styles.imagemMaterial}>
                    {material.imagem_url ? <img src={material.imagem_url} alt="" /> : <span aria-hidden="true">✳</span>}
                  </div>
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

                  {(material.marca ||
                    material.composicao ||
                    material.cor ||
                    material.peso_gramas ||
                    material.metragem_metros ||
                    material.preco_referencia != null ||
                    material.preco_pago != null ||
                    material.loja ||
                    material.produto_url) && (
                    <div className={styles.informacoesComerciais}>
                        {material.marca && <p>Marca: {material.marca}</p>}

                        {material.composicao && (
                        <p>Composição: {material.composicao}</p>
                        )}

                        {material.cor && <p>Cor: {material.cor}</p>}

                        {material.peso_gramas && (
                        <p>Peso: {material.peso_gramas} g</p>
                        )}

                        {material.metragem_metros && (
                        <p>Metragem: {material.metragem_metros} m</p>
                        )}

                        {material.preco_referencia != null && (
                        <p>
                            Preço de referência:{" "}
                            {Number(material.preco_referencia).toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                            })}
                        </p>
                        )}

                        {material.preco_pago != null && (
                        <p>
                            Preço pago:{" "}
                            {Number(material.preco_pago).toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                            })}
                        </p>
                        )}

                        {material.loja && <p>Loja: {material.loja}</p>}

                        {material.produto_url && (
                        <a href={material.produto_url} target="_blank" rel="noreferrer">
                            Ver produto na loja
                        </a>
                        )}
                    </div>
                    )}

                  <p className={styles.quantidade}>
                    Disponível:{" "}

                    <strong>
                        {formatarQuantidade(material.quantidade)}{" "}
                        {formatarUnidade(material.unidade, material.quantidade)}
                    </strong>

                  </p>

                  <p className={styles.quantidadeMinima}>
                    Quantidade mínima:{" "}
                    {formatarQuantidade(material.quantidade_minima)}{" "}
                    {formatarUnidade(material.unidade, material.quantidade_minima)}
                  </p>

                  {material.observacoes && (
                    <p className={styles.observacoes}>
                      {material.observacoes}
                    </p>
                  )}

                  <div className={styles.acoesCartao}>
                    <details className={styles.menuAcoes}>
                      <summary aria-label={`Mais ações para ${material.nome}`}>•••</summary>
                      <div className={styles.menuAcoesConteudo}>
                        <button type="button" onClick={() => iniciarEdicao(material)} disabled={pendente}>Editar material</button>
                        <button type="button" onClick={() => abrirHistorico(material.id)}>Ver histórico</button>
                        <button type="button" onClick={() => confirmarExclusao(material)} disabled={pendente}>Excluir material</button>
                      </div>
                    </details>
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
        )}
    </section>
  );
}
