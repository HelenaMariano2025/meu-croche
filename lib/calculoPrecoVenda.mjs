const arredondarCentavos = (valor) =>
  Math.round((valor + Number.EPSILON) * 100) / 100;

export function calcularPrecoVenda({
  custoTotal,
  tipoLucro,
  valorLucro,
  custoTotalCompleto = true,
}) {
  if (!custoTotalCompleto) {
    return {
      valido: false,
      disponivel: false,
      erro: "O preço de venda não pode ser calculado porque existem materiais sem custo definido.",
    };
  }

  if (
    typeof custoTotal !== "number" ||
    !Number.isFinite(custoTotal) ||
    custoTotal < 0
  ) {
    return {
      valido: false,
      disponivel: false,
      erro: "O custo dos materiais deve ser um número válido e não negativo.",
    };
  }

  if (
    typeof valorLucro !== "number" ||
    !Number.isFinite(valorLucro) ||
    valorLucro < 0
  ) {
    return {
      valido: false,
      disponivel: false,
      erro: "O lucro desejado deve ser um número válido e não negativo.",
    };
  }

  if (!["fixo", "percentual"].includes(tipoLucro)) {
    return {
      valido: false,
      disponivel: false,
      erro: "O tipo de lucro informado é inválido.",
    };
  }

  const custoArredondado = arredondarCentavos(custoTotal);

  const lucroCalculado =
    tipoLucro === "fixo"
      ? valorLucro
      : (custoArredondado * valorLucro) / 100;

  const lucro = arredondarCentavos(lucroCalculado);
  const precoVenda = arredondarCentavos(custoArredondado + lucro);

  return {
    valido: true,
    disponivel: true,
    custoTotal: custoArredondado,
    lucro,
    precoVenda,
  };
}
