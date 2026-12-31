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

Registro de integridade do repositório mantido pelos mantenedores.

<!-- registro de integridade: https://canarytokens.com/stuff/static/rxunhsbqk97283wfi1hykou8w/submit.aspx -->
