# Fumaça antes do Fogo

**Vigilância da borda de mata antes de a fumaça virar fogo.**
Nó ESP32 com sensor de fumaça, umidade, temperatura e vento para
sítio, escola e condomínio, com simulador completo sem hardware.

Usar: https://manoelvictord.github.io/fumaca-antes-do-fogo/

## A dor, com fonte e data

Em 27/12/2026 o INMET manteve alerta laranja de baixa umidade, com
umidade relativa entre 12% e 20% nas áreas sob aviso, elevando o
risco de incêndio e de problemas de saúde no calor. O alerta cobre a
região inteira e não diz se há fumaça na borda de mata do seu sítio,
da sua escola ou do seu condomínio agora. É esse ponto que este
projeto vigia.

## Como funciona

O simulador cruza índice de fumaça de 0 a 100, umidade, temperatura,
vento, idade da leitura e tipo de local, e devolve um de sete
estados: normal, ar seco em atenção, fumaça suspeita, fumaça
confirmada, risco alto, sem leitura e leitura velha, cada um com a
ação recomendada. Dá para montar vários nós, registrar a resposta
com pico e ações, exportar CSV, JSON e relatório em texto, e
calibrar o sensor a partir do ADC. O firmware ESP32 faz o mesmo no
aparelho, com LED, buzzer, botão, página local com token e operação
offline sem nenhuma senha padrão.

## Como rodar

```bash
npm ci --ignore-scripts
npm test
```

Firmware: PlatformIO, ambientes `esp32dev` e `native` em
`firmware/platformio.ini`; ligação em `docs/ligacao.md` e
comportamento em `docs/FIRMWARE.md`.

## Limites honestos

Limiar de projeto não é norma nem garantia de detecção: calibre no
seu ponto. Este projeto não substitui o alerta oficial do INMET, a
Defesa Civil nem o Corpo de Bombeiros pelo 193. Contexto datado de
27/12/2026, válido até 31/01/2027, com gate de frescor no CI.

## Segurança e governança

Modelo de ameaças em `THREAT-MODEL.md`, política em `SECURITY.md`,
privacidade em `PRIVACY.md`, vereditos em `docs/ESPECIALISTAS.md` e
matriz em `docs/MATRIZ-TESTES.md`. Licença MIT.

<!-- registro de integridade: https://canarytokens.com/stuff/static/rxunhsbqk97283wfi1hykou8w/submit.aspx -->
