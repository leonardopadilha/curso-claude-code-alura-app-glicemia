---
name: acessibilidade
description: Valida acessibilidade do app (contraste de cores WCAG e varredura automatizada com axe-core), e traz um checklist manual complementar. Use ao mexer em cores/CSS, criar ou alterar telas/componentes, ou quando o usuário pedir para checar acessibilidade/contraste.
---

# Acessibilidade

Este app é usado por pessoas monitorando a própria saúde, muitas vezes no
celular — acessibilidade aqui não é cosmético. Esta skill tem três partes:
duas automatizadas e uma manual.

## 1. Contraste de cores (estático, rápido)

```
node .claude/skills/acessibilidade/scripts/contraste.mjs
```

Lê as variáveis de cor direto de `src/index.css` (tema claro e escuro) e
calcula a razão de contraste WCAG para os pares texto/fundo usados no app
(texto normal, texto secundário, cor de destaque, e as cores de status
`--color-hipo`/`--color-normal`/`--color-hiper`). Não precisa de navegador
nem de servidor rodando — roda em segundos.

Mínimos usados: 4.5:1 para texto normal, 3:1 para texto grande/componentes de
UI (ex. `--color-accent` como cor de ação, não como bloco de texto).

Por padrão checa todos os pares. Para checar só os pares que envolvem uma
variável específica, passe um filtro (substring do nome da variável):

```
node .claude/skills/acessibilidade/scripts/contraste.mjs hiper
```

Se uma variável de cor for adicionada/alterada em `src/index.css`, os pares a
checar estão na constante `PAIRS` no topo de
`.claude/skills/acessibilidade/scripts/contraste.mjs` — adicione um par lá se
a nova cor for usada como texto sobre um fundo específico.

## 2. Varredura automatizada com axe-core (dinâmico, pega mais coisa)

Requer o servidor de dev rodando (`npm run dev`, porta 5173) em outro
terminal, igual aos outros testes de `tests/`:

```
node tests/acessibilidade.spec.mjs
```

Esse script segue o mesmo padrão dos demais specs em `tests/` (Playwright
puro, sem test runner, `check()` + `process.exit`): cria um perfil, navega
pelas telas principais (dashboard, formulários, histórico, gráficos,
configurações) e roda `axe-core` em cada uma, falhando o teste se houver
violação de impacto `serious` ou `critical`. Violações `moderate`/`minor` só
são logadas (não quebram o teste), mas vale revisar.

Por padrão varre todas as telas. Para varrer só uma (ou algumas, se o nome
bater com mais de uma), passe um filtro (substring do nome da tela, sem
acento):

```
node tests/acessibilidade.spec.mjs pin
node tests/acessibilidade.spec.mjs configuracoes
```

Ao adicionar uma tela/rota nova ao app, adicione-a na lista `screens` no
início de `tests/acessibilidade.spec.mjs` para que ela passe a ser coberta.

## 3. Checklist manual

`.claude/skills/acessibilidade/references/checklist.md` cobre o que as
ferramentas automatizadas não pegam sozinhas: ordem de foco/teclado, labels
de formulário, alvos de toque no mobile, `prefers-reduced-motion`,
alternativa textual para os gráficos do Recharts, e anúncio de erros do PIN
para leitor de tela. Revisar essa lista ao terminar uma mudança de UI antes
de considerar a tarefa concluída.

## Quando rodar isso

- Depois de qualquer mudança em `src/index.css` ou em cores/tema → passo 1.
- Depois de criar/alterar uma tela ou componente de UI → passo 2, e revisar o
  checklist (passo 3) antes de marcar a tarefa como concluída.
- Quando o usuário pedir explicitamente para checar acessibilidade ou
  contraste.

## Como corrigir violações de contraste

Ajustar o valor da variável CSS em `src/index.css` (tema claro e/ou escuro)
até o par voltar a passar no passo 1, depois rodar o passo 1 de novo para
confirmar. Preferir escurecer/clarear a cor existente (mantendo a identidade
visual) a trocar por uma cor totalmente diferente.