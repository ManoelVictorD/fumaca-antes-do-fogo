// Dados datados com fonte. Sem fingir tempo real: cada fato carrega
// fonte, data e validade. scripts/frescor-dados.py reprova o CI
// quando a validade vence.
export const CONTEXTO_INMET = Object.freeze({
  titulo: "Umidade de 12% a 20% em alerta laranja no calor de dezembro",
  fonte: "Instituto Nacional de Meteorologia (INMET), alerta de baixa umidade",
  dataPublicacao: "2026-12-27",
  validoAte: "2027-01-31",
  url: "https://alertas2.inmet.gov.br/",
  fatos: Object.freeze([
    "Em 27/12/2026 o INMET manteve alerta laranja de baixa umidade, com umidade relativa entre 12% e 20% nas áreas sob aviso.",
    "Ar nessa faixa eleva o risco de incêndio e de problemas de saúde, principalmente no calor da tarde.",
    "O alerta cobre uma região inteira: ele não diz se há fumaça na borda de mata do seu sítio, da sua escola ou do seu condomínio agora. É esse ponto que este projeto vigia.",
  ]),
});

export const LEITURA_DO_ALERTA = Object.freeze({
  fonte: "INMET, escala de severidade dos alertas e instruções de baixa umidade",
  dataConferencia: "2026-12-31",
  validoAte: "2027-06-30",
  url: "https://alertas2.inmet.gov.br/",
  texto:
    "No alerta de baixa umidade, a orientação oficial é hidratar, evitar esforço e exposição ao sol nas horas mais secas e não atear fogo. Este projeto não substitui o alerta oficial, a Defesa Civil nem o Corpo de Bombeiros: ele cruza fumaça, umidade, temperatura e vento no ponto vigiado para avisar antes de a fumaça virar fogo na porta.",
});

export const CENARIOS = Object.freeze([
  { id: "normal", nome: "Tarde comum", tipo: "sitio", fumaca: 6, umidade: 48, temperatura: 29, vento: 8, idadeSegundos: 20, leituraOk: true },
  { id: "seco", nome: "Ar seco de alerta", tipo: "escola", fumaca: 10, umidade: 16, temperatura: 36, vento: 14, idadeSegundos: 20, leituraOk: true },
  { id: "suspeita", nome: "Fumaça suspeita", tipo: "sitio", fumaca: 42, umidade: 18, temperatura: 35, vento: 18, idadeSegundos: 20, leituraOk: true },
  { id: "confirmada", nome: "Fumaça confirmada", tipo: "condominio", fumaca: 63, umidade: 15, temperatura: 37, vento: 22, idadeSegundos: 20, leituraOk: true },
  { id: "risco-alto", nome: "Risco alto", tipo: "sitio", fumaca: 84, umidade: 11, temperatura: 39, vento: 38, idadeSegundos: 20, leituraOk: true },
  { id: "sem-leitura", nome: "Nó sem leitura", tipo: "escola", fumaca: 20, umidade: 30, temperatura: 31, vento: 10, idadeSegundos: 20, leituraOk: false },
]);
