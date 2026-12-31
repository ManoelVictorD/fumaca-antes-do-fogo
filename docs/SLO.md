# Objetivos de nível de serviço: Fumaça antes do Fogo


## Contexto

Umidade de 12% a 20% em alerta laranja eleva o risco de incêndio e de saúde no calor de dezembro de 2026, e sítio, escola e condomínio de borda de mata só percebem a fumaça quando o fogo chegou. O nó cruza índice de fumaça, umidade, temperatura, vento e idade da leitura no ponto vigiado e avisa antes, com ação clara por estado e registro de resposta.

Fonte e data: INMET, alerta de baixa umidade de 27/12/2026; contexto válido até 31/01/2027. Recorte declarado: o produto trabalha só com o que a fonte publica; o que a fonte não publica entra como não publicado, nunca como zero inventado. Frescor com validade declarada e gate que falha ao vencer, para ninguém usar regra vencida sem perceber.

## Regras do produto

Limiares de projeto por tipo de local, declarados e ajustáveis na calibração, nunca apresentados como norma: fumaça suspeita, confirmada e risco alto; umidade até 20% entra na faixa de alerta e até 12% agrava; fumaça confirmada com umidade crítica e vento forte vira risco alto; sem leitura e leitura velha nunca viram ar limpo. Resposta exige conferir a borda de longe e registra pico, umidade e ações, incluindo ligar 193.

## Stack e operação

Simulador web em JavaScript puro com núcleo testável, firmware ESP32 em C++ com núcleo puro testado no host, telemetria compacta de campos declarados, página local com token, webhook só para endereço privado, operação offline com LED, buzzer e botão, demonstração no GitHub Pages e nenhum dado pessoal. Custo zero, código aberto MIT, português do Brasil, sem coleta de dado pessoal, sem segredo em código e sem rede desnecessária. Estados de carregamento, vazio e erro são tratados na interface; entrada extrema não quebra o fluxo e erro aparece em linguagem comum.

## Verificação

Testes automatizados, cobertura com piso medido, mutação dirigida quando o modelo a traz, fuzz de entradas, lint, typecheck, gate visual com console silencioso e acessibilidade, orçamento de performance e CI completo no GitHub. Detalhe executável em docs/MATRIZ-TESTES.md e vereditos em docs/ESPECIALISTAS.md.
