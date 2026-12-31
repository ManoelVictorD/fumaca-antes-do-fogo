# Firmware: Fumaça antes do Fogo

Núcleo puro em `firmware/src/fumaca.h/.cpp`: limiares por tipo de
local, classificação por fumaça, umidade, temperatura, vento e idade
da leitura, histerese, calibração do ADC, bandas de supervisão,
telemetria compacta de campos declarados, token em tempo constante e
webhook só para endereço privado. Testável no host com Unity.
`main.cpp` liga sensor de fumaça, sensor de umidade, LEDs, buzzer,
botão, NVS, watchdog e, com `secrets.h` do dono, Wi-Fi com página
local e webhook privado.

## Comportamento

- Sensor de fumaça no ADC (GPIO 34): a leitura vira índice de 0 a 100
  entre o ar limpo e o fundo de escala calibrados na bancada.
- Sensor de umidade no ADC (GPIO 35) com bandas de supervisão: fora
  das bandas por mais de 2 segundos é sem leitura, nunca ar limpo.
- Classificação a cada 500 ms com histerese de 5 pontos para o alerta
  não piscar. Leitura com mais de 5 minutos é leitura velha.
- Tipo de local, limiar alto próprio e calibração são configuráveis
  no `secrets.h` do dono (FUMACA_LOCAL, FUMACA_ALTO, FUMACA_BASE_ADC,
  FUMACA_FUNDO_ADC). Temperatura e vento têm contexto declarado até o
  dono ligar sensor próprio (FUMACA_TEMPERATURA, FUMACA_VENTO_KMH).
- LED por estado, buzzer em fumaça confirmada (1600 Hz), risco alto
  (2200 Hz) e sem leitura (1200 Hz), botão segurado por 0,8 s
  reconhece e silencia por 30 minutos sem apagar o maior pico.
- Maior fumaça, alertas e reconhecimentos em NVS; motivo do reinício
  no serial; watchdog de 30 s.
- OTA A/B assinado ECDSA P-256 com anti-rollback e retorno automático,
  no padrão ESP-09 herdado e renomeado para este produto.

## Limites honestos

Limiar de projeto não é norma nem garantia de detecção. Sensor barato
de fumaça e gás responde também a poeira, vapor e fumaça de fogueira
longe: calibre no ponto, confira a borda de longe e ligue 193 quando
houver fogo ou fumaça densa. O que exige bancada física (secure boot,
flash encryption, HIL) está nomeado em docs/ESPECIALISTAS.md e
docs/PROVISIONAMENTO-ESP09.md, sem fingir prova que não houve.
