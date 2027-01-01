# Modelo de ameaças: Fumaça antes do Fogo

## Ativos

A confiança de quem decide evacuar, fechar janelas ou ligar 193, a
integridade dos limiares e da calibração, o token da página local e
o histórico de respostas guardado neste navegador.

## Ameaças e controles

- Falso negativo que vira silêncio: sem leitura e leitura velha têm
  estado próprio e nunca viram ar limpo; banda de supervisão fora do
  esperado é falha de circuito declarada.
- Falso positivo que cansa e faz desligar o alerta: limiares por tipo
  de local, histerese anti-piscada, reconhecimento com silêncio
  temporário sem apagar o maior pico e calibração documentada.
- Limiar vendido como norma: toda tela e documento declara valor de
  projeto ajustável, com fonte e data do contexto INMET e frescor até
  31/01/2027 com gate que falha ao vencer.
- Rede local abusada: sem secrets.h não há rede nem senha padrão; com
  rede, token longo em tempo constante, entrada de token com tamanho
  e alfabeto fechados e webhook só para endereço privado local.
- Atualização maliciosa: OTA A/B assinado ECDSA P-256 com
  anti-rollback e confirmação de saúde da imagem, no padrão ESP-09.
- Dado pessoal vazado: telemetria compacta só com campos declarados
  de medição, histórico só neste navegador e exportação por ação da
  pessoa, com CSV protegido contra fórmula.
- Cadeia de suprimento: Actions por SHA com trava, CodeQL, Semgrep,
  Gitleaks, TruffleHog, Trivy, Socket, ZAP, SBOM e Dependabot no CI.

## Catálogo de ameaças A57 a A64 aplicado a este produto

Cobertura declarada por catálogo e por superfície, sem declarar cobertura
absoluta. Superfícies reais: simulador web estático, firmware ESP32 com
página local e webhook privado, e atualização OTA assinada. Probabilidade
baixa não exclui ameaça da matriz.

| Item | Leitura neste produto | Prevenção, detecção e evidência |
|---|---|---|
| A57 cobertura por catálogo | OWASP IoT e ASVS L1 para o simulador, STRIDE sobre sensor, página local e webhook | Ameaças acima, testes do núcleo e do firmware, CodeQL em C++, JavaScript e Python |
| A58 ASVS por risco | L1 no simulador sem conta; página local do nó exige token porque muda limiar e reconhece alerta | Token longo em tempo constante, sem senha padrão, sem rede quando não há `secrets.h` |
| A59 LLM, agente e MCP | N/A por superfície inexistente: nenhum modelo, agente ou ferramenta MCP decide alerta | Classificação determinística em `web/src/core.js` e no núcleo C++ testado no host |
| A60 KEV cruzado com inventário | Dependências web e ferramentas de build são o componente conhecido vulnerável | Dependabot, SBOM, Trivy, Socket e auditoria no CI; alerta novo corrige na mesma passada |
| A61 SLSA e proveniência | Release do site e imagem de firmware precisam de origem provada | Actions com SHA pinado e `actions.lock`, Scorecard, OTA assinado ECDSA P-256 |
| A62 superfícies cloud, IoT, mobile e desktop | IoT é o centro: credencial por aparelho, OTA assinado com anti-rollback, debug sem segredo, watchdog | `firmware/platformio.ini`, núcleo puro testado, operação offline com LED e buzzer |
| A63 humano e engenharia social | Alarme falso repetido faz desligar o nó; silêncio temporário pode virar esquecimento | Histerese anti-piscada, pico preservado no reconhecimento, ação clara por estado incluindo 193 |
| A64 detecção e resposta exercitada | Falha de sensor, leitura velha e página fora do ar são incidentes deste produto | Estados sem leitura e leitura velha próprios, injeção de falha de rede em `tests/falha-rede.test.mjs`, runbook em `docs/RUNBOOK.md` |

A matriz de testes por camada (A65) está em `docs/MATRIZ-TESTES.md`.

Registro de integridade do repositório mantido pelos mantenedores.

<!-- registro de integridade: https://canarytokens.com/stuff/static/rxunhsbqk97283wfi1hykou8w/submit.aspx -->
