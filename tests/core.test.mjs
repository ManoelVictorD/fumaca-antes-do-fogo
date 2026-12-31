import assert from "node:assert/strict";
import test from "node:test";
import {
  ACOES_RESPOSTA, bandaSupervisao, classificar, comHisterese,
  formatarIndice, gerarRelatorioTexto, indiceFumaca, limiaresDe,
  respostasParaCsv, resumirNos, rotuloLocal, umidadeDeAdc,
  validarNo, validarResposta,
} from "../web/src/core.js";
import { CENARIOS, CONTEXTO_INMET, LEITURA_DO_ALERTA } from "../web/src/dados.js";

const base = { tipo: "sitio", fumaca: 6, umidade: 48, temperatura: 29, vento: 8, idadeSegundos: 20, leituraOk: true };
test("normal sem fumaça e umidade fora do alerta", () => {
  const c = classificar(base);
  assert.equal(c.estado, "normal");
  assert.equal(c.margemAteAlto, 66);
});
test("ar seco de 16% entra em atenção mesmo sem fumaça", () => {
  assert.equal(classificar({ ...base, umidade: 16 }).estado, "seco-atencao");
  assert.match(classificar({ ...base, umidade: 11 }).rotulo, /muito seco/);
});
test("fumaça suspeita, confirmada e risco alto por limiar do sítio", () => {
  assert.equal(classificar({ ...base, fumaca: 32 }).estado, "fumaca-suspeita");
  assert.equal(classificar({ ...base, fumaca: 52 }).estado, "fumaca-confirmada");
  const alto = classificar({ ...base, fumaca: 72 });
  assert.equal(alto.estado, "risco-alto");
  assert.equal(alto.margemAteAlto, 0);
  assert.match(alto.acao, /193/);
});
test("confirmada com umidade crítica e vento vira risco alto", () => {
  const c = classificar({ ...base, fumaca: 60, umidade: 11, vento: 38 });
  assert.equal(c.estado, "risco-alto");
});
test("escola tem limiar mais baixo que galpão", () => {
  assert.ok(limiaresDe("escola").alto < limiaresDe("galpao").alto);
  assert.equal(rotuloLocal("escola"), "Escola e creche");
  assert.equal(rotuloLocal("desconhecido"), "Outro local de borda de mata");
});
test("limiar alto próprio válido deriva suspeito e confirmado", () => {
  const l = limiaresDe("sitio", 80);
  assert.equal(l.alto, 80);
  assert.equal(l.suspeito, 38);
  assert.equal(l.confirmado, 58);
  assert.equal(l.proprio, true);
  assert.equal(limiaresDe("sitio", 10).proprio, false);
});
test("sem leitura e leitura velha nunca viram normal", () => {
  assert.equal(classificar({ ...base, leituraOk: false }).estado, "sem-leitura");
  assert.equal(classificar({ ...base, idadeSegundos: 301 }).estado, "leitura-velha");
  assert.equal(classificar({ ...base, idadeSegundos: 301 }).margemAteAlto, null);
});
test("entradas fora da faixa são limitadas, nunca NaN", () => {
  const c = classificar({ tipo: "x", fumaca: "abc", umidade: -5, temperatura: 999, vento: -1, idadeSegundos: -2 });
  assert.ok(Number.isFinite(c.fumaca));
  assert.equal(c.umidade, 0);
  assert.equal(c.temperatura, 60);
  assert.equal(formatarIndice(42.4), "42 de 100");
});
test("validação de nó e de resposta", () => {
  assert.equal(validarNo({ nome: "Nó da cerca", tipo: "sitio", fumaca: 1, umidade: 2, temperatura: 3, vento: 4 }).ok, true);
  assert.equal(validarNo({ nome: "x", tipo: "nada" }).ok, false);
  assert.ok(ACOES_RESPOSTA.includes("ligou-193"));
  assert.equal(validarResposta({ noNome: "Nó", acoes: ["conferiu-borda", "ligou-193"], fumacaPico: 80 }).ok, true);
  assert.equal(validarResposta({ noNome: "Nó", acoes: ["avisou-pessoas"], fumacaPico: 80 }).ok, false);
});
test("resumo, CSV seguro e relatório com fonte", () => {
  const nos = [base, { ...base, nome: "B", fumaca: 84 }, { ...base, nome: "C", leituraOk: false }];
  const resumo = resumirNos(nos);
  assert.equal(resumo.total, 3);
  assert.equal(resumo.riscoAlto, 1);
  assert.equal(resumo.semLeitura, 1);
  const csv = respostasParaCsv([{ quando: "2026-12-31T00:00:00Z", noNome: "=formula", tipo: "sitio", acoes: ["conferiu-borda"], fumacaPico: 80, umidade: 11 }]);
  assert.match(csv, /"'=formula"/);
  const relatorio = gerarRelatorioTexto([{ ...base, nome: "Nó da cerca" }], [], "2026-12-31T00:00:00Z");
  assert.match(relatorio, /INMET, 27\/12\/2026/);
});
test("calibração, supervisão, umidade e histerese", () => {
  assert.equal(indiceFumaca(300, 300, 3600), 0);
  assert.equal(indiceFumaca(3600, 300, 3600), 100);
  assert.equal(indiceFumaca(100, 3600, 300), null);
  assert.equal(bandaSupervisao(100), "falha");
  assert.equal(bandaSupervisao(900), "baixa");
  assert.equal(bandaSupervisao(2600), "media");
  assert.equal(bandaSupervisao(3900), "alta");
  assert.ok(Math.abs(umidadeDeAdc(0) - 100) < 0.001);
  const anterior = classificar({ ...base, fumaca: 80 });
  const atual = classificar({ ...base, fumaca: 70 });
  assert.equal(comHisterese(anterior, atual).estado, "risco-alto");
  const caiu = classificar({ ...base, fumaca: 20, umidade: 48 });
  assert.equal(comHisterese(anterior, caiu).estado, "normal");
});
test("dados datados com fonte e validade, cenários completos", () => {
  assert.equal(CONTEXTO_INMET.dataPublicacao, "2026-12-27");
  assert.equal(CONTEXTO_INMET.validoAte, "2027-01-31");
  assert.match(CONTEXTO_INMET.fatos.join(" "), /12% e 20%/);
  assert.match(LEITURA_DO_ALERTA.texto, /Corpo de Bombeiros/);
  assert.equal(CENARIOS.length, 6);
  for (const cenario of CENARIOS) assert.ok(classificar(cenario).rotulo.length > 5);
});
