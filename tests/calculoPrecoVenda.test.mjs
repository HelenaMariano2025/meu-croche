import test from "node:test";
import assert from "node:assert/strict";
import { calcularPrecoVenda } from "../lib/calculoPrecoVenda.mjs";

test("calcula preço com lucro fixo", () => {
  assert.deepEqual(
    calcularPrecoVenda({
      custoTotal: 50,
      tipoLucro: "fixo",
      valorLucro: 30,
    }),
    {
      valido: true,
      disponivel: true,
      custoTotal: 50,
      lucro: 30,
      precoVenda: 80,
    }
  );
});

test("calcula preço com lucro percentual sobre o custo", () => {
  assert.deepEqual(
    calcularPrecoVenda({
      custoTotal: 50,
      tipoLucro: "percentual",
      valorLucro: 40,
    }),
    {
      valido: true,
      disponivel: true,
      custoTotal: 50,
      lucro: 20,
      precoVenda: 70,
    }
  );
});

test("aceita lucro fixo igual a zero", () => {
  const resultado = calcularPrecoVenda({
    custoTotal: 50,
    tipoLucro: "fixo",
    valorLucro: 0,
  });

  assert.equal(resultado.valido, true);
  assert.equal(resultado.lucro, 0);
  assert.equal(resultado.precoVenda, 50);
});

test("aceita lucro percentual igual a zero", () => {
  const resultado = calcularPrecoVenda({
    custoTotal: 50,
    tipoLucro: "percentual",
    valorLucro: 0,
  });

  assert.equal(resultado.valido, true);
  assert.equal(resultado.lucro, 0);
  assert.equal(resultado.precoVenda, 50);
});

test("arredonda lucro percentual para centavos", () => {
  const resultado = calcularPrecoVenda({
    custoTotal: 10,
    tipoLucro: "percentual",
    valorLucro: 12.5,
  });

  assert.equal(resultado.lucro, 1.25);
  assert.equal(resultado.precoVenda, 11.25);
});

test("arredonda custo e preço final para centavos", () => {
  const resultado = calcularPrecoVenda({
    custoTotal: 10.126,
    tipoLucro: "fixo",
    valorLucro: 2.125,
  });

  assert.equal(resultado.custoTotal, 10.13);
  assert.equal(resultado.lucro, 2.13);
  assert.equal(resultado.precoVenda, 12.26);
});

test("não disponibiliza preço quando o custo está incompleto", () => {
  const resultado = calcularPrecoVenda({
    custoTotal: 50,
    tipoLucro: "fixo",
    valorLucro: 20,
    custoTotalCompleto: false,
  });

  assert.equal(resultado.valido, false);
  assert.equal(resultado.disponivel, false);
  assert.match(resultado.erro, /materiais sem custo definido/);
});

test("rejeita custo negativo ou inválido", () => {
  for (const custoTotal of [-1, NaN, Infinity, "50"]) {
    const resultado = calcularPrecoVenda({
      custoTotal,
      tipoLucro: "fixo",
      valorLucro: 10,
    });

    assert.equal(resultado.valido, false);
    assert.equal(resultado.disponivel, false);
  }
});

test("rejeita lucro negativo ou inválido", () => {
  for (const valorLucro of [-1, NaN, Infinity, "20"]) {
    const resultado = calcularPrecoVenda({
      custoTotal: 50,
      tipoLucro: "fixo",
      valorLucro,
    });

    assert.equal(resultado.valido, false);
    assert.equal(resultado.disponivel, false);
  }
});

test("rejeita tipo de lucro desconhecido", () => {
  const resultado = calcularPrecoVenda({
    custoTotal: 50,
    tipoLucro: "margem",
    valorLucro: 20,
  });

  assert.equal(resultado.valido, false);
  assert.equal(resultado.disponivel, false);
});

test("aceita custo total igual a zero", () => {
  const resultado = calcularPrecoVenda({
    custoTotal: 0,
    tipoLucro: "fixo",
    valorLucro: 10,
  });

  assert.equal(resultado.valido, true);
  assert.equal(resultado.custoTotal, 0);
  assert.equal(resultado.precoVenda, 10);
});
