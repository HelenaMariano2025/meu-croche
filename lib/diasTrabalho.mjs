function converterData(data) {
  if (typeof data !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    return null;
  }

  const [ano, mes, dia] = data.split("-").map(Number);
  const dataUTC = new Date(Date.UTC(ano, mes - 1, dia));

  if (
    dataUTC.getUTCFullYear() !== ano ||
    dataUTC.getUTCMonth() !== mes - 1 ||
    dataUTC.getUTCDate() !== dia
  ) {
    return null;
  }

  return dataUTC;
}

function obterDataAtual() {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Fortaleza",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const valores = Object.fromEntries(
    partes.map(({ type, value }) => [type, value])
  );

  return `${valores.year}-${valores.month}-${valores.day}`;
}

export function calcularDiasTrabalho({
  status,
  dataInicio,
  dataConclusao,
  diasManual,
  hoje = obterDataAtual(),
}) {
  if (diasManual !== null && diasManual !== undefined) {
    if (!Number.isInteger(diasManual) || diasManual < 0) {
      return { dias: null, origem: "invalido" };
    }

    return { dias: diasManual, origem: "manual" };
  }

  if (!dataInicio) {
    return { dias: null, origem: "indisponivel" };
  }

  const inicio = converterData(dataInicio);

  if (!inicio) {
    return { dias: null, origem: "indisponivel" };
  }

  let termino;

  if (status === "em_andamento") {
    termino = converterData(hoje);
  } else if (status === "concluido") {
    termino = converterData(dataConclusao);
  } else {
    return { dias: null, origem: "indisponivel" };
  }

  if (!termino || termino < inicio) {
    return { dias: null, origem: "indisponivel" };
  }

  const diferenca = termino.getTime() - inicio.getTime();
  const dias = Math.floor(diferenca / 86400000) + 1;

  return { dias, origem: "automatico" };
}
