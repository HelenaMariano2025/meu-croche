"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  listarMateriaisProjeto,
  atualizarConfiguracaoLucroProjeto,
  atualizarConfiguracaoMaoDeObraProjeto,
} from "@/app/actions/projetoMaterialActions";
import { atualizarDiasTrabalhoProjeto } from "@/app/actions/projetoActions";
import { calcularPrecoVenda } from "@/lib/calculoPrecoVenda.mjs";
import { calcularCustoMaoDeObra } from "@/lib/calculoMaoDeObra.mjs";
import { calcularDiasTrabalho } from "@/lib/diasTrabalho.mjs";
import styles from "./calculadoras.module.css";

const formatarMoeda = (valor) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);

const formatarQuantidade = (valor) =>
  new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 3,
  }).format(Number(valor));

export default function CalculadoraIntegrada({ projetos }) {
  const [projetoId, setProjetoId] = useState("");
  const [projetoAnteriorId, setProjetoAnteriorId] = useState("");
  const [diasManualAtual, setDiasManualAtual] = useState(null);
  const [materiais, setMateriais] = useState([]);
  const [custoTotal, setCustoTotal] = useState(0);
  const [custoTotalCompleto, setCustoTotalCompleto] = useState(false);
  const [quantidadeSemCusto, setQuantidadeSemCusto] = useState(0);

  const [carregandoMateriais, setCarregandoMateriais] = useState(false);
  const [erroMateriais, setErroMateriais] = useState("");

  const [diasInput, setDiasInput] = useState("");
  const [tipoLucro, setTipoLucro] = useState("fixo");
  const [valorLucroInput, setValorLucroInput] = useState("0");

  const [salvandoDias, setSalvandoDias] = useState(false);
  const [salvandoLucro, setSalvandoLucro] = useState(false);
  const [mensagemDias, setMensagemDias] = useState("");
  const [mensagemLucro, setMensagemLucro] = useState("");

  const [tipoMaoObra, setTipoMaoObra] = useState("");
  const [valorMaoObraInput, setValorMaoObraInput] = useState("");
  const [tempoMaoObraInput, setTempoMaoObraInput] = useState("");
  const [salvandoMaoObra, setSalvandoMaoObra] = useState(false);
  const [mensagemMaoObra, setMensagemMaoObra] = useState("");

  const projetoSelecionado = projetos.find(
    (projeto) => projeto.id === projetoId
  );

  if (projetoId !== projetoAnteriorId) {
    setProjetoAnteriorId(projetoId);
    setMateriais([]);
    setCustoTotal(0);
    setCustoTotalCompleto(false);
    setQuantidadeSemCusto(0);
    setErroMateriais("");
    setDiasManualAtual(
      projetoSelecionado?.dias_trabalho_manual ?? null
    );
    setDiasInput(
      projetoSelecionado?.dias_trabalho_manual === null ||
        projetoSelecionado?.dias_trabalho_manual === undefined
        ? ""
        : String(projetoSelecionado.dias_trabalho_manual)
    );
    setTipoLucro(projetoSelecionado?.tipo_lucro || "fixo");
    setValorLucroInput(
      projetoSelecionado?.valor_lucro === null ||
        projetoSelecionado?.valor_lucro === undefined
        ? "0"
        : String(projetoSelecionado.valor_lucro)
    );
    setMensagemDias("");
    setMensagemLucro("");
    setTipoMaoObra(projetoSelecionado?.tipo_mao_obra || "");
    setValorMaoObraInput(
      projetoSelecionado?.valor_mao_obra === null ||
        projetoSelecionado?.valor_mao_obra === undefined
        ? ""
        : String(projetoSelecionado.valor_mao_obra)
    );
    setTempoMaoObraInput(
      projetoSelecionado?.tipo_mao_obra === "hora"
        ? projetoSelecionado?.horas_trabalho_efetivo == null
          ? ""
          : String(projetoSelecionado.horas_trabalho_efetivo)
        : projetoSelecionado?.tipo_mao_obra === "dia"
          ? projetoSelecionado?.dias_trabalho_efetivo == null
            ? ""
            : String(projetoSelecionado.dias_trabalho_efetivo)
          : ""
    );
    setMensagemMaoObra("");
  }

  useEffect(() => {
    if (!projetoId) return;

    let cancelado = false;

    async function carregarMateriais() {
      setCarregandoMateriais(true);
      setErroMateriais("");

      const resultado = await listarMateriaisProjeto(projetoId);

      if (cancelado) return;

      if (!resultado.success) {
        setErroMateriais(resultado.message || "Não foi possível carregar os materiais.");
        setMateriais([]);
        setCustoTotal(0);
        setCustoTotalCompleto(false);
        setQuantidadeSemCusto(0);
      } else {
        setMateriais(resultado.materiais);
        setCustoTotal(resultado.custoTotal);
        setCustoTotalCompleto(resultado.custoTotalCompleto);
        setQuantidadeSemCusto(resultado.quantidadeMateriaisSemCusto);
      }

      setCarregandoMateriais(false);
    }

    carregarMateriais();

    return () => {
      cancelado = true;
    };
  }, [projetoId]);

  const resultadoDias = useMemo(() => {
    if (!projetoSelecionado) return null;

    return calcularDiasTrabalho({
      status: projetoSelecionado.status,
      dataInicio: projetoSelecionado.data_inicio,
      dataConclusao: projetoSelecionado.data_conclusao,
      diasManual: diasManualAtual,
    });
  }, [projetoSelecionado, diasManualAtual]);

  const valorLucro = valorLucroInput.trim() === ""
    ? null
    : Number(valorLucroInput);

  const resultadoMaoDeObra = useMemo(() => {
    return calcularCustoMaoDeObra({
      tipoRemuneracao: tipoMaoObra,
      valorRemuneracao:
        valorMaoObraInput.trim() === ""
          ? null
          : Number(valorMaoObraInput),
      horasTrabalhadas:
        tipoMaoObra === "hora" && tempoMaoObraInput.trim() !== ""
          ? Number(tempoMaoObraInput)
          : null,
      diasTrabalhados:
        tipoMaoObra === "dia" && tempoMaoObraInput.trim() !== ""
          ? Number(tempoMaoObraInput)
          : null,
    });
  }, [tipoMaoObra, valorMaoObraInput, tempoMaoObraInput]);

  const custoMaoDeObra = resultadoMaoDeObra.disponivel
    ? resultadoMaoDeObra.custo
    : 0;

  const custoTotalProducao = custoTotal + custoMaoDeObra;

  const resultadoPreco = useMemo(() => {
    if (!projetoSelecionado || materiais.length === 0) return null;

    if (
      valorLucro === null ||
      !Number.isFinite(valorLucro) ||
      valorLucro < 0
    ) {
      return {
        valido: false,
        disponivel: false,
        erro: "Informe um valor de lucro válido e não negativo.",
      };
    }

    if (!resultadoMaoDeObra.disponivel) {
      return {
        valido: false,
        disponivel: false,
        erro: resultadoMaoDeObra.erro ||
          "Complete a configuração da mão de obra para calcular o preço.",
      };
    }

    return calcularPrecoVenda({
      custoTotal: custoTotalProducao,
      tipoLucro,
      valorLucro,
      custoTotalCompleto,
    });
  }, [
    projetoSelecionado,
    materiais.length,
    custoTotalProducao,
    custoTotalCompleto,
    tipoLucro,
    valorLucro,
    resultadoMaoDeObra,
  ]);

  async function salvarDias() {
    if (!projetoSelecionado) return;

    setSalvandoDias(true);
    setMensagemDias("");

    const resultado = await atualizarDiasTrabalhoProjeto(
      projetoSelecionado.id,
      diasInput
    );

    if (resultado.success) {
      setDiasManualAtual(
        diasInput.trim() === "" ? null : Number(diasInput)
      );
    }

    setMensagemDias(resultado.message);
    setSalvandoDias(false);
  }

  async function salvarMaoDeObra() {
    if (!projetoSelecionado) return;

    setSalvandoMaoObra(true);
    setMensagemMaoObra("");

    const resultado = await atualizarConfiguracaoMaoDeObraProjeto(
      projetoSelecionado.id,
      tipoMaoObra,
      valorMaoObraInput,
      tempoMaoObraInput
    );

    setMensagemMaoObra(resultado.message);

    if (resultado.success) {
      setTipoMaoObra(tipoMaoObra);
    }

    setSalvandoMaoObra(false);
  }

  async function salvarLucro() {
    if (!projetoSelecionado) return;

    setSalvandoLucro(true);
    setMensagemLucro("");

    const resultado = await atualizarConfiguracaoLucroProjeto(
      projetoSelecionado.id,
      tipoLucro,
      valorLucroInput
    );

    setMensagemLucro(resultado.message);
    setSalvandoLucro(false);
  }

  return (
    <div className={styles.chassiCalculadora}>
      <div className={styles.placaCalculadora} aria-hidden="true">
        <span className={styles.placaMarca}>Ateliê Meu Crochê</span>
        <span className={styles.placaModelo}>Calculadora de Produção · Mod. 01</span>
      </div>

      <div className={styles.visorCalculadora} aria-live="polite">
        <div className={styles.visorInfo}>
          <span className={styles.visorEtiqueta}>
            {projetoSelecionado ? "Projeto no visor" : "Visor da calculadora"}
          </span>
          <strong className={styles.visorProjeto}>
            {projetoSelecionado
              ? projetoSelecionado.nome
              : "Escolha um projeto abaixo"}
          </strong>
          {projetoSelecionado && (
            <div className={styles.visorDetalhes}>
              <span>Materiais: {formatarMoeda(custoTotal)}</span>
              <span>
                Mão de obra:{" "}
                {resultadoMaoDeObra.disponivel
                  ? formatarMoeda(custoMaoDeObra)
                  : "—"}
              </span>
              <span>
                Lucro:{" "}
                {resultadoPreco?.valido
                  ? formatarMoeda(resultadoPreco.lucro)
                  : "—"}
              </span>
            </div>
          )}
        </div>

        <div className={styles.visorLeitura}>
          <span className={styles.visorEtiqueta}>Preço sugerido</span>
          <strong className={styles.visorNumero}>
            {!projetoSelecionado
              ? "R$ 0,00"
              : carregandoMateriais
                ? "..."
                : resultadoPreco?.valido
                  ? formatarMoeda(resultadoPreco.precoVenda)
                  : "—"}
          </strong>
        </div>
      </div>

      <div className={styles.calculadora}>
      <section className={styles.secaoProjeto}>
        <div>
          <span className={styles.teclaPasso} aria-hidden="true">01</span>
          <h2 className={styles.tituloSecao}>1. Escolha o projeto</h2>
          <p className={styles.descricaoSecao}>
            Os materiais e as informações de trabalho serão carregados automaticamente.
          </p>
        </div>

        {projetos.length === 0 ? (
          <div className={styles.estadoVazio}>
            <h3>Nenhum projeto cadastrado</h3>
            <p>Cadastre um projeto e adicione os materiais utilizados para começar a calcular.</p>
            <Link href="/inicio/projetos" className={styles.botaoSecundario}>
              Ir para projetos
            </Link>
          </div>
        ) : (
          <div className={styles.campo}>
            <label htmlFor="projetoCalculadora">Projeto</label>
            <select
              id="projetoCalculadora"
              value={projetoId}
              onChange={(evento) => setProjetoId(evento.target.value)}
            >
              <option value="">Selecione um projeto</option>
              {projetos.map((projeto) => (
                <option key={projeto.id} value={projeto.id}>
                  {projeto.nome}
                </option>
              ))}
            </select>
          </div>
        )}
      </section>

      {projetoSelecionado && (
        <>
          <section className={styles.secao}>
            <div className={styles.cabecalhoSecao}>
              <div>
                <span className={styles.teclaPasso} aria-hidden="true">02</span>
                <h2 className={styles.tituloSecao}>2. Materiais utilizados</h2>
                <p className={styles.descricaoSecao}>
                  Custos recuperados dos materiais vinculados ao projeto.
                </p>
              </div>
              <Link
                href={`/inicio/projetos/${projetoSelecionado.id}`}
                className={styles.linkProjeto}
              >
                Ver projeto →
              </Link>
            </div>

            {carregandoMateriais ? (
              <p className={styles.aviso}>Carregando materiais...</p>
            ) : erroMateriais ? (
              <p className={styles.erro} role="alert">{erroMateriais}</p>
            ) : materiais.length === 0 ? (
              <div className={styles.estadoVazio}>
                <h3>Este projeto ainda não possui materiais</h3>
                <p>Adicione os materiais na página do projeto para calcular o custo de produção.</p>
                <Link
                  href={`/inicio/projetos/${projetoSelecionado.id}`}
                  className={styles.botaoSecundario}
                >
                  Adicionar materiais
                </Link>
              </div>
            ) : (
              <>
                <div className={styles.listaMateriais}>
                  {materiais.map((vinculo) => {
                    const material = vinculo.materiais;

                    return (
                      <article className={styles.material} key={vinculo.id}>
                        <div className={styles.materialInfo}>
                          <strong>{material?.nome || "Material não encontrado"}</strong>
                          <span>
                            Quantidade utilizada:{" "}
                            {formatarQuantidade(vinculo.quantidade_usada)}{" "}
                            {material?.unidade || ""}
                          </span>
                          {vinculo.motivoCustoIndisponivel && (
                            <small>{vinculo.motivoCustoIndisponivel}</small>
                          )}
                        </div>

                        <strong className={styles.custoMaterial}>
                          {vinculo.custoCalculado === null
                            ? "Indisponível"
                            : formatarMoeda(vinculo.custoCalculado)}
                        </strong>
                      </article>
                    );
                  })}
                </div>

                <div className={styles.totalMateriais}>
                  <span>Custo total dos materiais</span>
                  <strong>{formatarMoeda(custoTotal)}</strong>
                </div>

                {!custoTotalCompleto && (
                  <p className={styles.aviso}>
                    Existem {quantidadeSemCusto} material(is) sem custo calculado.
                    Atualize o preço ou as informações comerciais desses materiais
                    para obter o preço de venda.
                  </p>
                )}
              </>
            )}
          </section>

          <section className={styles.gradeConfiguracoes}>
            <div className={styles.cartaoConfiguracao}>
              <div>
                <span className={styles.teclaPasso} aria-hidden="true">03</span>
                <h2 className={styles.tituloSecao}>3. Dias de trabalho</h2>
              </div>
              <p className={styles.descricaoSecao}>
                Confira os dias calculados pelas datas do projeto ou informe um valor manual.
              </p>

              <div className={styles.resultadoDias}>
                <span>Dias considerados atualmente</span>
                <strong>
                  {resultadoDias?.dias === null
                    ? "Não informado"
                    : `${resultadoDias?.dias} ${resultadoDias?.dias === 1 ? "dia" : "dias"}`}
                </strong>
                <small>
                  {resultadoDias?.origem === "manual"
                    ? "Valor definido manualmente"
                    : resultadoDias?.origem === "automatico"
                      ? "Calculado pelas datas do projeto"
                      : "Não foi possível calcular pelas datas"}
                </small>
              </div>

              <div className={styles.campo}>
                <label htmlFor="diasCalculadora">Dias de trabalho (manual)</label>
                <input
                  id="diasCalculadora"
                  type="number"
                  min="0"
                  max="2147483647"
                  step="1"
                  value={diasInput}
                  onChange={(evento) => setDiasInput(evento.target.value)}
                  placeholder="Deixe vazio para cálculo automático"
                />
                <small>
                  Deixe vazio para voltar a utilizar as datas do projeto.
                </small>
              </div>

              <button
                type="button"
                className={styles.botao}
                onClick={salvarDias}
                disabled={salvandoDias || diasInput.trim() !== "" && (
                  !/^\d+$/.test(diasInput) ||
                  !Number.isSafeInteger(Number(diasInput)) ||
                  Number(diasInput) > 2147483647
                )}
              >
                {salvandoDias ? "Salvando..." : "Salvar dias de trabalho"}
              </button>

              {mensagemDias && (
                <p className={styles.mensagem} role="status">{mensagemDias}</p>
              )}
            </div>

            <div className={styles.cartaoConfiguracao}>
              <div>
                <span className={styles.teclaPasso} aria-hidden="true">04</span>
                <h2 className={styles.tituloSecao}>4. Custo de mão de obra</h2>
              </div>
              <p className={styles.descricaoSecao}>
                Defina como deseja remunerar seu trabalho e informe o tempo
                efetivamente dedicado à produção.
              </p>

              <div className={styles.campo}>
                <label htmlFor="tipoMaoObra">Modalidade de remuneração</label>
                <select
                  id="tipoMaoObra"
                  value={tipoMaoObra}
                  onChange={(evento) => {
                    setTipoMaoObra(evento.target.value);
                    setTempoMaoObraInput("");
                    setMensagemMaoObra("");
                  }}
                >
                  <option value="">Não calcular mão de obra</option>
                  <option value="hora">Por hora</option>
                  <option value="dia">Por dia</option>
                </select>
              </div>

              {tipoMaoObra !== "" && (
                <>
                  <div className={styles.campo}>
                    <label htmlFor="valorMaoObra">
                      {tipoMaoObra === "hora"
                        ? "Valor por hora (R$)"
                        : "Valor por dia (R$)"}
                    </label>
                    <input
                      id="valorMaoObra"
                      type="number"
                      min="0"
                      max="99999999.99"
                      step="0.01"
                      value={valorMaoObraInput}
                      onChange={(evento) => setValorMaoObraInput(evento.target.value)}
                      placeholder="Ex.: 20.00"
                    />
                  </div>

                  <div className={styles.campo}>
                    <label htmlFor="tempoMaoObra">
                      {tipoMaoObra === "hora"
                        ? "Horas efetivamente trabalhadas"
                        : "Dias efetivamente trabalhados"}
                    </label>
                    <input
                      id="tempoMaoObra"
                      type="number"
                      min="0"
                      max={tipoMaoObra === "hora" ? "99999999.99" : "2147483647"}
                      step={tipoMaoObra === "hora" ? "0.01" : "1"}
                      value={tempoMaoObraInput}
                      onChange={(evento) => setTempoMaoObraInput(evento.target.value)}
                      placeholder={tipoMaoObra === "hora" ? "Ex.: 3.5" : "Ex.: 2"}
                    />
                    <small>
                      Informe o tempo realmente trabalhado. Ele não é calculado
                      pela duração do projeto nem pelo diário.
                    </small>
                  </div>
                </>
              )}

              <button
                type="button"
                className={styles.botao}
                onClick={salvarMaoDeObra}
                disabled={
                  salvandoMaoObra ||
                  (
                    tipoMaoObra !== "" &&
                    (
                      valorMaoObraInput.trim() === "" ||
                      !/^\d+(?:\.\d{1,2})?$/.test(valorMaoObraInput) ||
                      Number(valorMaoObraInput) > 99999999.99 ||
                      tempoMaoObraInput.trim() === "" ||
                      (
                        tipoMaoObra === "hora" &&
                        (
                          !/^\d+(?:\.\d{1,2})?$/.test(tempoMaoObraInput) ||
                          Number(tempoMaoObraInput) > 99999999.99
                        )
                      ) ||
                      (
                        tipoMaoObra === "dia" &&
                        (
                          !/^\d+$/.test(tempoMaoObraInput) ||
                          !Number.isSafeInteger(Number(tempoMaoObraInput)) ||
                          Number(tempoMaoObraInput) > 2147483647
                        )
                      )
                    )
                  )
                }
              >
                {salvandoMaoObra
                  ? "Salvando..."
                  : tipoMaoObra === ""
                    ? "Remover configuração de mão de obra"
                    : "Salvar mão de obra no projeto"}
              </button>

              {mensagemMaoObra && (
                <p className={styles.mensagem} role="status">{mensagemMaoObra}</p>
              )}

              {tipoMaoObra !== "" && resultadoMaoDeObra.disponivel && (
                <div className={styles.resultadoDias}>
                  <span>Custo calculado da mão de obra</span>
                  <strong>{formatarMoeda(resultadoMaoDeObra.custo)}</strong>
                </div>
              )}
            </div>

            <div className={styles.cartaoConfiguracao}>
              <div>
                <span className={styles.teclaPasso} aria-hidden="true">05</span>
                <h2 className={styles.tituloSecao}>5. Lucro desejado</h2>
              </div>
              <p className={styles.descricaoSecao}>
                Defina quanto deseja acrescentar ao custo total de produção,
                incluindo materiais e mão de obra.
              </p>

              <div className={styles.campo}>
                <label htmlFor="tipoLucro">Tipo de lucro</label>
                <select
                  id="tipoLucro"
                  value={tipoLucro}
                  onChange={(evento) => setTipoLucro(evento.target.value)}
                >
                  <option value="fixo">Valor fixo (R$)</option>
                  <option value="percentual">Percentual (%)</option>
                </select>
              </div>

              <div className={styles.campo}>
                <label htmlFor="valorLucro">
                  {tipoLucro === "fixo" ? "Valor do lucro (R$)" : "Percentual de lucro (%)"}
                </label>
                <input
                  id="valorLucro"
                  type="number"
                  min="0"
                  max="99999999.99"
                  step="0.01"
                  value={valorLucroInput}
                  onChange={(evento) => setValorLucroInput(evento.target.value)}
                />
              </div>

              <button
                type="button"
                className={styles.botao}
                onClick={salvarLucro}
                disabled={
                  salvandoLucro ||
                  valorLucroInput.trim() === "" ||
                  !Number.isFinite(Number(valorLucroInput)) ||
                  Number(valorLucroInput) < 0 ||
                  Number(valorLucroInput) > 99999999.99
                }
              >
                {salvandoLucro ? "Salvando..." : "Salvar lucro no projeto"}
              </button>

              {mensagemLucro && (
                <p className={styles.mensagem} role="status">{mensagemLucro}</p>
              )}
            </div>
          </section>

          <section className={styles.resumo}>
            <div className={styles.resumoCabecalho}>
              <span className={styles.teclaPasso} aria-hidden="true">06</span>
              <div>
                <p className={styles.preTitulo}>Resultado da estimativa</p>
                <h2 className={styles.tituloSecao}>6. Resumo do preço de venda</h2>
              </div>
            </div>

            {carregandoMateriais ? (
              <p className={styles.aviso}>Aguardando carregamento dos materiais...</p>
            ) : materiais.length === 0 ? (
              <p className={styles.aviso}>
                Adicione materiais ao projeto para visualizar o preço sugerido.
              </p>
            ) : (
              <>
                <div className={styles.resumoGrid}>
                  <div className={styles.resumoItem}>
                    <span>Custo dos materiais</span>
                    <strong>{formatarMoeda(custoTotal)}</strong>
                  </div>

                  <div className={styles.resumoItem}>
                    <span>Custo da mão de obra</span>
                    <strong>
                      {resultadoMaoDeObra.disponivel
                        ? formatarMoeda(custoMaoDeObra)
                        : "Indisponível"}
                    </strong>
                  </div>

                  <div className={styles.resumoItem}>
                    <span>Custo total de produção</span>
                    <strong>
                      {resultadoMaoDeObra.disponivel && custoTotalCompleto
                        ? formatarMoeda(custoTotalProducao)
                        : "Indisponível"}
                    </strong>
                  </div>

                  <div className={styles.resumoItem}>
                    <span>Lucro estimado</span>
                    <strong>
                      {resultadoPreco?.valido
                        ? formatarMoeda(resultadoPreco.lucro)
                        : "—"}
                    </strong>
                  </div>

                  <div className={`${styles.resumoItem} ${styles.resumoDestaque}`}>
                    <span>Preço de venda sugerido</span>
                    <strong>
                      {resultadoPreco?.valido
                        ? formatarMoeda(resultadoPreco.precoVenda)
                        : "Indisponível"}
                    </strong>
                  </div>
                </div>

                {!resultadoPreco?.valido && (
                  <p className={styles.aviso} role="status">
                    {resultadoPreco?.erro ||
                      "Não foi possível calcular o preço de venda."}
                  </p>
                )}

                <p className={styles.observacao}>
                  O preço sugerido considera o custo dos materiais, a mão de obra
                  configurada e o lucro informado. O tempo efetivamente trabalhado
                  é registrado separadamente da duração do projeto, que continua
                  sendo calculada pelas datas ou pelos dias gerais informados.
                </p>
              </>
            )}
          </section>
        </>
      )}
      </div>
    </div>
  );
}
