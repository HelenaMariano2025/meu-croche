const arredondarCentavos = (valor) =>
  Math.round((valor + Number.EPSILON) * 100) / 100;

export function calcularCustoMaoDeObra({
  tipoRemuneracao,
  valorRemuneracao,
  horasTrabalhadas,
  diasTrabalhados,
}) {
  if (tipoRemuneracao === null || tipoRemuneracao === undefined || tipoRemuneracao === "") {
    return {
      valido: true,
      configurado: false,
      disponivel: true,
      custo: 0,
      erro: null,
    };
  }

  if (!["hora", "dia"].includes(tipoRemuneracao)) {
    return {
      valido: false,
      configurado: true,
      disponivel: false,
      custo: null,
      erro: "A modalidade de remuneração da mão de obra é inválida.",
    };
  }

  if (
    typeof valorRemuneracao !== "number" ||
    !Number.isFinite(valorRemuneracao) ||
    valorRemuneracao < 0
  ) {
    return {
      valido: false,
      configurado: true,
      disponivel: false,
      custo: null,
      erro: "Informe um valor de remuneração válido e não negativo.",
    };
  }

  const tempoTrabalhado =
    tipoRemuneracao === "hora" ? horasTrabalhadas : diasTrabalhados;

  if (
    typeof tempoTrabalhado !== "number" ||
    !Number.isFinite(tempoTrabalhado) ||
    tempoTrabalhado < 0 ||
    (tipoRemuneracao === "dia" && !Number.isInteger(tempoTrabalhado))
  ) {
    return {
      valido: false,
      configurado: true,
      disponivel: false,
      custo: null,
      erro:
        tipoRemuneracao === "hora"
          ? "Informe a quantidade de horas efetivamente trabalhadas."
          : "Informe a quantidade inteira de dias efetivamente trabalhados.",
    };
  }

  const custoCalculado = tempoTrabalhado * valorRemuneracao;

  if (!Number.isFinite(custoCalculado)) {
    return {
      valido: false,
      configurado: true,
      disponivel: false,
      custo: null,
      erro: "Não foi possível calcular o custo da mão de obra.",
    };
  }

  return {
    valido: true,
    configurado: true,
    disponivel: true,
    custo: arredondarCentavos(custoCalculado),
    erro: null,
  };
}
