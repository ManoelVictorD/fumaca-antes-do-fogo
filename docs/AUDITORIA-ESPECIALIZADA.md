# Auditoria especializada: Fumaça antes do Fogo

Umidade de 12% a 20% em alerta laranja eleva o risco de incêndio e de saúde no calor de dezembro de 2026, e sítio, escola e condomínio de borda de mata só percebem a fumaça quando o fogo chegou. O nó cruza índice de fumaça, umidade, temperatura, vento e idade da leitura no ponto vigiado e avisa antes, com ação clara por estado e registro de resposta.

Fonte e data: INMET, alerta de baixa umidade de 27/12/2026; contexto válido até 31/01/2027.

- AUD-01 design e personalidade: PASSA. Identidade própria de manifesto de cargas, trilho índigo e carimbo coral sobre papel frio, tokens versionados, descritor em `docs/interface-descritor.json`, sem arquétipo repetido e sem paleta Armadaine.
- AUD-02 layout visual: PASSA. Capturas desktop, tablet e celular olhadas, zero sobreposição, corte ou overflow, baselines versionadas em `tests/visual/`.
- AUD-03 UX e navegação: PASSA. Percurso nos três tamanhos: exemplo pronto, colar material, listas declaradas, manifesto, achados, roteiro marcável e relatório, estados completos e toque de pelo menos 44 px.
- AUD-04 acessibilidade e performance: PASSA. Axe sem critical nem serious, contraste conferido no gate visual e orçamento gzip medido bem abaixo do teto.
- AUD-05 front-end e código: PASSA. Console zero no gate visual e no console-check, `innerHTML` ausente, UI abaixo de 800 linhas, lint e typecheck verdes.
- AUD-06 segurança do núcleo e dados: PASSA. Código varrido nunca executado, nenhuma URL buscada, CSP fechada, CodeQL, Gitleaks e TruffleHog no CI, suíte adversarial no núcleo.
- AUD-07 contrato ponta a ponta: PASSA. Mesmo núcleo na página, na CLI e nos testes, códigos de saída conferidos nos exemplos.
- AUD-08 arsenal aplicado: PASSA. Cadeia referência, decisão e evidência em `docs/ARSENAL.md` e `docs/DESIGN.md`, sem cópia sem licença.
- AUD-09 cético independente: PASSA. Segunda verificação refez testes, cobertura, mutação, lint, typecheck, orçamento e leitura das capturas, conferiu resíduo de outro projeto zero no grep e canário presente sem acessar a URL.
