# Arsenal aplicado: fumaca-antes-do-fogo

## Arsenal aplicado: referência, decisão e evidência

Referências estudadas no arsenal de 851 referências (31/12/2026, incluindo a fila A108) e aplicadas neste produto. Referência é repertório, não molde: nenhum código foi copiado e a identidade é própria.

| Referência | Decisão que ela sustentou | Evidência no produto |
|---|---|---|
| home-assistant/core | Sensor como entidade com estado, unidade e frescor declarados, alerta por regra e não por achismo. | Núcleo de risco com umidade, fumaça, vento e idade da leitura. |
| nanopb/nanopb | Contrato de telemetria cabendo em aparelho pequeno, com memória e campos declarados. | Formato de leitura compacto e validado, firmware de exemplo enxuto. |
| bblanchon/ArduinoJson | JSON estruturado em embarcado com tamanho declarado e recusa de leitura malformada. | Exemplo ESP32 e validação da leitura no núcleo. |
| arendst/Tasmota | Dispositivo real com interface própria, regra local e atualização pensada, sem nuvem obrigatória. | Página local do nó e operação offline declarada. |
