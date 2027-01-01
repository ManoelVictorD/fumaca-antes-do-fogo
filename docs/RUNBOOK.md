# Runbook de operação: Fumaça antes do Fogo


## Contexto

Umidade de 12% a 20% em alerta laranja eleva o risco de incêndio e de saúde no calor de dezembro de 2026, e sítio, escola e condomínio de borda de mata só percebem a fumaça quando o fogo chegou. O nó cruza índice de fumaça, umidade, temperatura, vento e idade da leitura no ponto vigiado e avisa antes, com ação clara por estado e registro de resposta.

Fonte e data: INMET, alerta de baixa umidade de 27/12/2026; contexto válido até 31/01/2027. Recorte declarado: o produto trabalha só com o que a fonte publica; o que a fonte não publica entra como não publicado, nunca como zero inventado. Frescor com validade declarada e gate que falha ao vencer, para ninguém usar regra vencida sem perceber.

## Regras do produto

Limiares de projeto por tipo de local, declarados e ajustáveis na calibração, nunca apresentados como norma: fumaça suspeita, confirmada e risco alto; umidade até 20% entra na faixa de alerta e até 12% agrava; fumaça confirmada com umidade crítica e vento forte vira risco alto; sem leitura e leitura velha nunca viram ar limpo. Resposta exige conferir a borda de longe e registra pico, umidade e ações, incluindo ligar 193.

## Stack e operação

Simulador web em JavaScript puro com núcleo testável, firmware ESP32 em C++ com núcleo puro testado no host, telemetria compacta de campos declarados, página local com token, webhook só para endereço privado, operação offline com LED, buzzer e botão, demonstração no GitHub Pages e nenhum dado pessoal. Custo zero, código aberto MIT, português do Brasil, sem coleta de dado pessoal, sem segredo em código e sem rede desnecessária. Estados de carregamento, vazio e erro são tratados na interface; entrada extrema não quebra o fluxo e erro aparece em linguagem comum.

## Verificação

Testes automatizados, cobertura com piso medido, mutação dirigida quando o modelo a traz, fuzz de entradas, lint, typecheck, gate visual com console silencioso e acessibilidade, orçamento de performance e CI completo no GitHub. Detalhe executável em docs/MATRIZ-TESTES.md e vereditos em docs/ESPECIALISTAS.md.

## Rollback do site e do firmware

Rollback do simulador é republicar o commit anterior conhecido bom pela
API do GitHub, sem reescrever histórico, e conferir a página como usuário
depois da republicação. Rollback de firmware é outra história: a imagem
OTA é A/B assinada com anti-rollback, então voltar para versão anterior
só acontece por imagem assinada nova com o conteúdo antigo e número de
versão maior, nunca desligando a verificação de assinatura no aparelho
instalado na cerca. Depois de qualquer rollback, confira os sete estados
no simulador, o frescor do contexto INMET e o CI verde no novo HEAD antes
de considerar o nó de volta à vigilância normal.

## Escalação e quem chamar

- Fumaça confirmada ou risco alto com fogo visível: Corpo de Bombeiros
  pelo 193 primeiro, Defesa Civil do município em seguida; este produto
  avisa, quem apaga fogo é o serviço público.
- Nó sem leitura ou leitura velha por mais de um ciclo: o responsável pelo
  sítio, escola ou condomínio confere alimentação, cabo e sensor no ponto,
  sem entrar na mata para inspecionar de perto.
- Defeito do produto, limiar errado ou página fora do ar: mantenedor
  Manoel Victor Duarte pelo repositório público, com print, horário, tipo
  de local e os valores de fumaça, umidade, temperatura e vento da tela.
- Relato de vulnerabilidade da página local ou do OTA: canal privado do
  GitHub, nunca issue pública com token, endereço interno ou foto do local.
- Escalação de contexto vencido: se o alerta INMET mudar ou a validade de
  31/01/2027 vencer, o mantenedor reconfere a fonte e publica contexto
  novo antes de qualquer melhoria, porque limiar com contexto velho engana
  justamente na semana de ar seco.
