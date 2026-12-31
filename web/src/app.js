import {
  bandaSupervisao, classificar, formatarIndice, gerarRelatorioTexto,
  indiceFumaca, respostasParaCsv, resumirNos, rotuloLocal,
  umidadeDeAdc, validarNo, validarResposta,
} from "./core.js";
import { CENARIOS, CONTEXTO_INMET, LEITURA_DO_ALERTA } from "./dados.js";

const $ = (id) => document.getElementById(id);
const CHAVE_NOS = "fumaca-antes-do-fogo:nos";
const CHAVE_RESPOSTAS = "fumaca-antes-do-fogo:respostas";
function lerLocal(chave, padrao) {
  try {
    const valor = JSON.parse(localStorage.getItem(chave) ?? "null");
    return Array.isArray(valor) ? valor : padrao;
  } catch { return padrao; }
}
function gravarLocal(chave, valor) {
  try { localStorage.setItem(chave, JSON.stringify(valor)); } catch { /* segue em memória */ }
}
let nos = lerLocal(CHAVE_NOS, [
  { nome: "Nó da cerca do sítio", tipo: "sitio", fumaca: 42, umidade: 18, temperatura: 35, vento: 18, idadeSegundos: 20, leituraOk: true },
  { nome: "Nó do pátio da escola", tipo: "escola", fumaca: 10, umidade: 16, temperatura: 36, vento: 14, idadeSegundos: 20, leituraOk: true },
  { nome: "Nó da portaria do condomínio", tipo: "condominio", fumaca: 6, umidade: 48, temperatura: 29, vento: 8, idadeSegundos: 20, leituraOk: true },
]);
let respostas = lerLocal(CHAVE_RESPOSTAS, []);

function noEmEdicao() {
  const limiarBruto = $("limiar-alto").value.trim();
  return {
    nome: $("nome").value.trim(), tipo: $("tipo").value,
    fumaca: Number($("fumaca").value), umidade: Number($("umidade").value),
    temperatura: Number($("temperatura").value), vento: Number($("vento").value),
    idadeSegundos: Number($("idade").value), leituraOk: $("leitura").checked,
    ...(limiarBruto === "" ? {} : { limiarAlto: Number(limiarBruto) }),
  };
}
function mostrarErro(id, mensagens) {
  const el = $(id);
  if (!mensagens?.length) { el.hidden = true; el.textContent = ""; return; }
  el.hidden = false; el.textContent = mensagens.join(" ");
}
function atualizarResultado() {
  const no = noEmEdicao();
  $("fumaca-saida").textContent = formatarIndice(no.fumaca);
  $("umidade-saida").textContent = `${no.umidade}%`;
  $("temperatura-saida").textContent = `${no.temperatura} graus`;
  $("vento-saida").textContent = `${no.vento} km/h`;
  $("numero-fumaca").textContent = String(Math.round(no.fumaca));
  const c = classificar(no);
  $("mata").dataset.intensidade = String(c.severidade);
  const estado = $("estado");
  estado.textContent = c.rotulo; estado.dataset.estado = c.estado;
  $("acao").textContent = c.acao;
  $("margem").textContent = c.margemAteAlto === null
    ? "Sem leitura fresca não há margem segura: confira o nó e vigie a borda por pessoa."
    : c.margemAteAlto === 0
      ? `A fumaça alcançou o limiar alto de ${formatarIndice(c.limiares.alto)}, com umidade de ${Math.round(c.umidade)}% e confiança ${c.confianca}.`
      : `Faltam ${Math.round(c.margemAteAlto)} pontos para o limiar alto de ${formatarIndice(c.limiares.alto)} (suspeito ${c.limiares.suspeito}, confirmado ${c.limiares.confirmado}; confiança ${c.confianca}).`;
  $("marca-suspeito").textContent = `suspeito ${c.limiares.suspeito}`;
  $("marca-confirmado").textContent = `confirmado ${c.limiares.confirmado}`;
  $("marca-alto").textContent = `alto ${c.limiares.alto}`;
  const regua = $("regua-preenchida");
  regua.style.width = `${Math.min(100, c.fumaca)}%`;
  regua.dataset.estado = c.estado;
  $("regua-marca-alto").textContent = `alto ${c.limiares.alto} de 100`;
  $("sinal-texto").textContent = c.rotulo;
  $("carimbo").dataset.estado = c.estado;
  $("carimbo").setAttribute("aria-busy", "false");
}
function renderizarNos() {
  const lista = $("lista-nos");
  lista.replaceChildren();
  const resumo = resumirNos(nos);
  $("resumo").textContent = nos.length === 0 ? "Nenhum nó ainda."
    : `${resumo.total} nó(s): ${resumo.normal} normal, ${resumo.secoAtencao} ar seco, ${resumo.fumacaSuspeita} fumaça suspeita, ${resumo.fumacaConfirmada} confirmada, ${resumo.riscoAlto} risco alto, ${resumo.semLeitura} sem leitura, ${resumo.leituraVelha} leitura velha.`;
  $("vazio-nos").hidden = nos.length > 0;
  nos.forEach((no, indice) => {
    const c = classificar(no);
    const li = document.createElement("li");
    const nome = document.createElement("strong"); nome.textContent = no.nome;
    const detalhe = document.createElement("span");
    detalhe.textContent = `${rotuloLocal(no.tipo)}: fumaça ${formatarIndice(c.fumaca)}, umidade ${Math.round(c.umidade)}%, ${Math.round(c.temperatura)} graus, vento ${Math.round(c.vento)} km/h`;
    const etiqueta = document.createElement("span");
    etiqueta.className = "etiqueta"; etiqueta.dataset.estado = c.estado; etiqueta.textContent = c.rotulo;
    const remover = document.createElement("button");
    remover.type = "button"; remover.className = "secundario"; remover.textContent = "Remover";
    remover.setAttribute("aria-label", `Remover ${no.nome}`);
    remover.addEventListener("click", () => { nos = nos.filter((_, i) => i !== indice); gravarLocal(CHAVE_NOS, nos); renderizarNos(); });
    li.append(nome, detalhe, etiqueta, remover);
    lista.append(li);
  });
  const select = $("resp-no");
  select.replaceChildren();
  nos.forEach((no, indice) => {
    const opcao = document.createElement("option");
    opcao.value = String(indice); opcao.textContent = no.nome; select.append(opcao);
  });
  $("form-resposta").querySelector("button[type=submit]").disabled = nos.length === 0;
}
function renderizarRespostas() {
  const lista = $("lista-respostas");
  lista.replaceChildren();
  $("vazio-resp").hidden = respostas.length > 0;
  for (const registro of [...respostas].reverse()) {
    const li = document.createElement("li");
    li.textContent = `${new Date(registro.quando).toLocaleString("pt-BR")} - ${registro.noNome} (${rotuloLocal(registro.tipo)}): ${(registro.acoes ?? []).join(", ")}; pico de fumaça ${formatarIndice(registro.fumacaPico)}, umidade ${registro.umidade}%`;
    lista.append(li);
  }
}
function baixar(nomeArquivo, conteudo, tipo) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const a = document.createElement("a");
  a.href = url; a.download = nomeArquivo; a.click();
  URL.revokeObjectURL(url);
}
function atualizarCalibracao() {
  const pico = Number($("pico-adc").value);
  $("pico-saida").textContent = String(pico);
  const indice = indiceFumaca(pico, Number($("base-adc").value), Number($("fundo-adc").value));
  $("resultado-calibracao").textContent = indice === null
    ? "Calibração inválida: confira leitura, ar limpo e fundo de escala."
    : `Leitura ${pico} no ADC dá índice de fumaça de ${formatarIndice(indice)}.`;
  const leitura = Number($("leitura-adc").value);
  $("leitura-saida").textContent = String(leitura);
  const banda = bandaSupervisao(leitura);
  $("resultado-supervisao").textContent = banda === "falha"
    ? `Leitura ${leitura} fora das bandas: curto ou cabo rompido. Isso é sem leitura, nunca ar limpo.`
    : `Leitura ${leitura} na banda ${banda}: circuito íntegro, umidade estimada de ${Math.round(umidadeDeAdc(leitura))}%.`;
}
function renderizarContexto() {
  const caixa = $("contexto-inmet");
  const titulo = document.createElement("h3"); titulo.textContent = CONTEXTO_INMET.titulo;
  const ul = document.createElement("ul");
  for (const fato of CONTEXTO_INMET.fatos) {
    const li = document.createElement("li"); li.textContent = fato; ul.append(li);
  }
  const fonte = document.createElement("p"); fonte.className = "fonte";
  const link = document.createElement("a"); link.href = CONTEXTO_INMET.url; link.textContent = "Alertas do INMET";
  fonte.append(document.createTextNode(`Fonte: ${CONTEXTO_INMET.fonte}, publicado em 27/12/2026. Contexto datado, válido até 31/01/2027, não é dado em tempo real. `), link);
  caixa.append(titulo, ul, fonte);
  const alerta = $("contexto-alerta");
  const tituloAlerta = document.createElement("h3"); tituloAlerta.textContent = "O que o alerta oficial pede";
  const texto = document.createElement("p"); texto.textContent = LEITURA_DO_ALERTA.texto;
  const fonteAlerta = document.createElement("p"); fonteAlerta.className = "fonte";
  const linkInmet = document.createElement("a"); linkInmet.href = LEITURA_DO_ALERTA.url; linkInmet.textContent = "INMET";
  fonteAlerta.append(document.createTextNode("Fonte conferida em 31/12/2026: "), linkInmet, document.createTextNode("."));
  alerta.append(tituloAlerta, texto, fonteAlerta);
}
for (const botao of document.querySelectorAll("[data-cenario]")) {
  botao.addEventListener("click", () => {
    const cenario = CENARIOS.find((c) => c.id === botao.dataset.cenario);
    if (!cenario) return;
    for (const b of document.querySelectorAll("[data-cenario]")) b.setAttribute("aria-pressed", String(b === botao));
    $("tipo").value = cenario.tipo;
    $("fumaca").value = String(cenario.fumaca);
    $("umidade").value = String(cenario.umidade);
    $("temperatura").value = String(cenario.temperatura);
    $("vento").value = String(cenario.vento);
    $("idade").value = String(cenario.idadeSegundos);
    $("leitura").checked = cenario.leituraOk;
    $("resp-pico").value = String(cenario.fumaca);
    $("resp-umidade").value = String(cenario.umidade);
    atualizarResultado();
  });
}
for (const id of ["nome", "tipo", "fumaca", "umidade", "temperatura", "vento", "idade", "limiar-alto", "leitura"]) {
  $(id).addEventListener("input", atualizarResultado);
  $(id).addEventListener("change", atualizarResultado);
}
$("form-no").addEventListener("submit", (evento) => {
  evento.preventDefault();
  const no = noEmEdicao();
  const validacao = validarNo(no);
  mostrarErro("erro-form", validacao.erros);
  if (!validacao.ok) return;
  nos = [...nos, { ...no, nome: validacao.nome }];
  gravarLocal(CHAVE_NOS, nos); renderizarNos();
});
$("limpar-nos").addEventListener("click", () => { nos = []; gravarLocal(CHAVE_NOS, nos); renderizarNos(); });
$("form-resposta").addEventListener("submit", (evento) => {
  evento.preventDefault();
  $("sucesso-resp").hidden = true;
  const no = nos[Number($("resp-no").value)];
  if (!no) { mostrarErro("erro-resp", ["Adicione um nó antes de registrar a resposta."]); return; }
  const registro = {
    quando: new Date().toISOString(), noNome: no.nome, tipo: no.tipo,
    acoes: [...document.querySelectorAll("input[name=acao-resp]:checked")].map((i) => i.value),
    fumacaPico: Number($("resp-pico").value), umidade: Number($("resp-umidade").value),
  };
  const validacao = validarResposta(registro);
  mostrarErro("erro-resp", validacao.erros);
  if (!validacao.ok) return;
  respostas = [...respostas, registro];
  gravarLocal(CHAVE_RESPOSTAS, respostas); renderizarRespostas();
  const sucesso = $("sucesso-resp");
  sucesso.hidden = false;
  sucesso.textContent = `Resposta de ${no.nome} registrada com pico de fumaça ${formatarIndice(registro.fumacaPico)}. Borda conferida de longe, sem entrar na mata.`;
});
$("exportar-csv").addEventListener("click", () => baixar("fumaca-antes-do-fogo-respostas.csv", respostasParaCsv(respostas), "text/csv;charset=utf-8"));
$("exportar-json").addEventListener("click", () => baixar("fumaca-antes-do-fogo.json", JSON.stringify({ nos, respostas }, null, 2) + "\n", "application/json"));
$("exportar-txt").addEventListener("click", () => baixar("fumaca-antes-do-fogo-relatorio.txt", gerarRelatorioTexto(nos, respostas, new Date().toISOString()), "text/plain;charset=utf-8"));
$("limpar-historico").addEventListener("click", () => { respostas = []; gravarLocal(CHAVE_RESPOSTAS, respostas); renderizarRespostas(); });
for (const id of ["pico-adc", "base-adc", "fundo-adc", "leitura-adc"]) $(id).addEventListener("input", atualizarCalibracao);
atualizarResultado(); renderizarNos(); renderizarRespostas(); atualizarCalibracao(); renderizarContexto();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => { /* offline opcional */ });
}
