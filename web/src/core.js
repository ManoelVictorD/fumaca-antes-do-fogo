// Fumaça antes do Fogo: núcleo de regras puro e testável, sem DOM.
// Umidade de 12% a 20% em alerta laranja eleva o risco de incêndio e
// de saúde no calor de dezembro de 2026 (INMET, 27/12/2026). Sítio,
// escola e condomínio de borda de mata só percebem a fumaça quando o
// fogo chegou. Este núcleo cruza índice de fumaça, umidade, temperatura,
// vento e idade da leitura para avisar antes, com limiares de projeto
// declarados e ajustáveis na calibração de cada nó. Limiar de projeto
// não é norma nem garantia de detecção.

export const LOCAIS = Object.freeze({
  "sitio": Object.freeze({ rotulo: "Sítio e chácara de borda de mata", suspeito: 32, confirmado: 52, alto: 72 }),
  "escola": Object.freeze({ rotulo: "Escola e creche", suspeito: 28, confirmado: 48, alto: 68 }),
  "condominio": Object.freeze({ rotulo: "Condomínio e loteamento", suspeito: 35, confirmado: 55, alto: 75 }),
  "galpao": Object.freeze({ rotulo: "Galpão, depósito e área de máquinas", suspeito: 38, confirmado: 58, alto: 78 }),
  "outro": Object.freeze({ rotulo: "Outro local de borda de mata", suspeito: 35, confirmado: 55, alto: 75 }),
});
export const TIPOS_LOCAL = Object.freeze(Object.keys(LOCAIS));
export const UMIDADE_ALERTA = 20;
export const UMIDADE_CRITICA = 12;
export const IDADE_MAXIMA_SEGUNDOS = 300;

export function rotuloLocal(tipo) {
  return (LOCAIS[tipo] ?? LOCAIS.outro).rotulo;
}
function numeroFinito(valor, padrao) {
  const n = typeof valor === "number" ? valor : Number(valor);
  return Number.isFinite(n) ? n : padrao;
}
function limitar(valor, minimo, maximo, padrao) {
  const n = numeroFinito(valor, padrao);
  return Math.min(maximo, Math.max(minimo, n));
}
export function normalizarFumaca(valor) { return limitar(valor, 0, 100, 0); }
export function normalizarUmidade(valor) { return limitar(valor, 0, 100, 100); }
export function normalizarTemperatura(valor) { return limitar(valor, -10, 60, 25); }
export function normalizarVento(valor) { return limitar(valor, 0, 150, 0); }
export function normalizarIdade(valor) { return Math.trunc(limitar(valor, 0, 86400, 0)); }

export function limiaresDe(tipo, limiarAlto) {
  const padrao = LOCAIS[tipo] ?? LOCAIS.outro;
  const alto = numeroFinito(limiarAlto, Number.NaN);
  if (!Number.isFinite(alto) || alto < 40 || alto > 100) {
    return { suspeito: padrao.suspeito, confirmado: padrao.confirmado, alto: padrao.alto, proprio: false };
  }
  return {
    suspeito: Math.round(alto * 0.47),
    confirmado: Math.round(alto * 0.73),
    alto,
    proprio: true,
  };
}

export function classificar(entrada) {
  const limiares = limiaresDe(entrada?.tipo, entrada?.limiarAlto);
  const fumaca = normalizarFumaca(entrada?.fumaca);
  const umidade = normalizarUmidade(entrada?.umidade);
  const temperatura = normalizarTemperatura(entrada?.temperatura);
  const vento = normalizarVento(entrada?.vento);
  const idadeSegundos = normalizarIdade(entrada?.idadeSegundos);
  const margemAteAlto = Math.max(0, limiares.alto - fumaca);
  const seco = umidade <= UMIDADE_ALERTA;
  const muitoSeco = umidade <= UMIDADE_CRITICA;
  const quente = temperatura >= 35;
  const ventando = vento >= 30;
  const base = { fumaca, umidade, temperatura, vento, idadeSegundos, limiares, seco, muitoSeco, quente, ventando };
  if (entrada?.leituraOk === false) {
    return { ...base, estado: "sem-leitura", rotulo: "Sem leitura do nó de fumaça",
      acao: "Confira alimentação, cabo e o sensor de fumaça e umidade. Sem leitura não é ar limpo: trate a borda de mata como vigiada por pessoa até o nó voltar.",
      margemAteAlto: null, confianca: "nenhuma", severidade: 2 };
  }
  if (idadeSegundos > IDADE_MAXIMA_SEGUNDOS) {
    return { ...base, estado: "leitura-velha", rotulo: "Leitura velha: o nó parou de falar",
      acao: "A última leitura passou de 5 minutos. Confira energia e rede do nó e não confie no último número como se fosse agora.",
      margemAteAlto: null, confianca: "baixa", severidade: 2 };
  }
  const confianca = seco && quente ? "alta" : "media";
  if (fumaca >= limiares.alto || (fumaca >= limiares.confirmado && muitoSeco && ventando)) {
    return { ...base, estado: "risco-alto", rotulo: "Fumaça forte com ar seco: risco alto agora",
      acao: "Afaste pessoas da borda de mata, feche janelas, desligue o que pode gerar faísca e chame o Corpo de Bombeiros pelo 193 se houver fogo ou fumaça densa. Não entre na mata para conferir de perto.",
      margemAteAlto: 0, confianca, severidade: 3 };
  }
  if (fumaca >= limiares.confirmado) {
    return { ...base, estado: "fumaca-confirmada", rotulo: "Fumaça confirmada no nó",
      acao: "Avise quem está no local, confira de longe a direção do vento, prepare água e extintor sem se expor e ligue 193 se a fumaça crescer ou houver chama.",
      margemAteAlto, confianca, severidade: 2 };
  }
  if (fumaca >= limiares.suspeito) {
    return { ...base, estado: "fumaca-suspeita", rotulo: "Fumaça suspeita subindo",
      acao: "Acompanhe os próximos minutos, confira queimada, fogueira e churrasqueira por perto e deixe o alerta ligado. Fumaça que sobe com umidade baixa merece olho humano.",
      margemAteAlto, confianca, severidade: 1 };
  }
  if (seco) {
    return { ...base, estado: "seco-atencao", rotulo: muitoSeco ? "Ar muito seco: atenção redobrada" : "Ar seco em faixa de alerta",
      acao: "Umidade na faixa de 12% a 20% do alerta laranja eleva o risco de incêndio e de saúde: hidrate pessoas e animais, evite queimada e faísca e mantenha o nó vigiando a borda de mata.",
      margemAteAlto, confianca: "alta", severidade: 1 };
  }
  return { ...base, estado: "normal", rotulo: "Sem fumaça e umidade fora do alerta",
    acao: "Nenhum sinal de fumaça no nó e umidade acima da faixa de alerta. Mantenha a vigilância automática ligada, principalmente no calor da tarde.",
    margemAteAlto, confianca: "media", severidade: 0 };
}

export function formatarIndice(valor) {
  return `${Math.round(normalizarFumaca(valor))} de 100`;
}

export function validarNo(no) {
  const erros = [];
  const nome = typeof no?.nome === "string" ? no.nome.trim() : "";
  if (nome.length < 2 || nome.length > 80) erros.push("Nome do nó com 2 a 80 caracteres.");
  if (!TIPOS_LOCAL.includes(no?.tipo)) erros.push("Tipo de local obrigatório da lista.");
  for (const campo of ["fumaca", "umidade", "temperatura", "vento"]) {
    if (!Number.isFinite(Number(no?.[campo]))) erros.push(`Campo ${campo} precisa ser número.`);
  }
  return { ok: erros.length === 0, erros, nome };
}

export function resumirNos(nos) {
  const resumo = { total: nos.length, normal: 0, secoAtencao: 0, fumacaSuspeita: 0,
    fumacaConfirmada: 0, riscoAlto: 0, semLeitura: 0, leituraVelha: 0 };
  for (const no of nos) {
    const estado = classificar(no).estado;
    if (estado === "normal") resumo.normal += 1;
    else if (estado === "seco-atencao") resumo.secoAtencao += 1;
    else if (estado === "fumaca-suspeita") resumo.fumacaSuspeita += 1;
    else if (estado === "fumaca-confirmada") resumo.fumacaConfirmada += 1;
    else if (estado === "risco-alto") resumo.riscoAlto += 1;
    else if (estado === "sem-leitura") resumo.semLeitura += 1;
    else if (estado === "leitura-velha") resumo.leituraVelha += 1;
  }
  return resumo;
}

export const ACOES_RESPOSTA = Object.freeze([
  "conferiu-borda", "avisou-pessoas", "fechou-janelas", "ligou-193", "desligou-faisca",
]);
export function validarResposta(registro) {
  const erros = [];
  if (!registro?.noNome) erros.push("Nó da resposta obrigatório.");
  const acoes = Array.isArray(registro?.acoes) ? registro.acoes : [];
  if (!acoes.includes("conferiu-borda")) erros.push("Confira a borda de mata de longe e marque a conferência.");
  if (acoes.some((a) => !ACOES_RESPOSTA.includes(a))) erros.push("Ação fora da lista.");
  if (!Number.isFinite(Number(registro?.fumacaPico))) erros.push("Pico de fumaça precisa ser número.");
  return { ok: erros.length === 0, erros };
}

function csvSeguro(valor) {
  const texto = String(valor ?? "");
  const protegido = /^[=+\-@]/.test(texto) ? `'${texto}` : texto;
  return `"${protegido.replaceAll('"', '""')}"`;
}
export function respostasParaCsv(respostas) {
  const linhas = [["quando", "no", "tipo", "acoes", "fumaca_pico", "umidade"].join(",")];
  for (const r of respostas) {
    linhas.push([r.quando, r.noNome, r.tipo, (r.acoes ?? []).join(";"),
      r.fumacaPico, r.umidade].map(csvSeguro).join(","));
  }
  return linhas.join("\n") + "\n";
}
export function gerarRelatorioTexto(nos, respostas, agoraIso) {
  const resumo = resumirNos(nos);
  const linhas = [
    "Fumaça antes do Fogo: relatório de vigilância da borda de mata",
    `Gerado em ${agoraIso}`,
    `Nós: ${resumo.total}, risco alto ${resumo.riscoAlto}, fumaça confirmada ${resumo.fumacaConfirmada}, suspeita ${resumo.fumacaSuspeita}, ar seco ${resumo.secoAtencao}, sem leitura ${resumo.semLeitura}, leitura velha ${resumo.leituraVelha}.`,
    "Fonte do contexto: INMET, 27/12/2026, umidade de 12% a 20% em alerta laranja.",
    "",
  ];
  for (const no of nos) {
    const c = classificar(no);
    linhas.push(`- ${no.nome} (${rotuloLocal(no.tipo)}): ${c.rotulo}, fumaça ${formatarIndice(c.fumaca)}, umidade ${Math.round(c.umidade)}%, temperatura ${Math.round(c.temperatura)} graus, vento ${Math.round(c.vento)} km/h.`);
  }
  linhas.push("", `Respostas registradas: ${respostas.length}.`);
  return linhas.join("\n") + "\n";
}

// Calibração do sensor: ADC bruto vira índice de fumaça de 0 a 100.
export function indiceFumaca(leituraAdc, base, fundo) {
  const leitura = numeroFinito(leituraAdc, Number.NaN);
  const b = numeroFinito(base, Number.NaN);
  const f = numeroFinito(fundo, Number.NaN);
  if (![leitura, b, f].every(Number.isFinite) || f <= b) return null;
  return limitar(((leitura - b) / (f - b)) * 100, 0, 100, 0);
}
export function bandaSupervisao(leituraAdc) {
  const limitado = limitar(leituraAdc, 0, 4095, 0);
  if (limitado <= 300) return "falha";
  if (limitado <= 1800) return "baixa";
  if (limitado <= 3200) return "media";
  return "alta";
}
export function umidadeDeAdc(leituraAdc) {
  const limitado = limitar(leituraAdc, 0, 4095, 0);
  return limitar(100 - (limitado / 4095) * 100, 0, 100, 0);
}
// Histerese: estado anterior segura a descida para o alerta não piscar.
export function comHisterese(anterior, atual, margem = 5) {
  if (!anterior || !atual) return atual;
  const ordem = ["normal", "seco-atencao", "fumaca-suspeita", "fumaca-confirmada", "risco-alto"];
  const iAnterior = ordem.indexOf(anterior.estado);
  const iAtual = ordem.indexOf(atual.estado);
  if (iAnterior < 0 || iAtual < 0 || iAtual >= iAnterior) return atual;
  const limiarDoAnterior = anterior.estado === "risco-alto" ? atual.limiares.alto
    : anterior.estado === "fumaca-confirmada" ? atual.limiares.confirmado
    : atual.limiares.suspeito;
  if (atual.fumaca >= limiarDoAnterior - margem) return { ...atual, estado: anterior.estado, rotulo: anterior.rotulo };
  return atual;
}
