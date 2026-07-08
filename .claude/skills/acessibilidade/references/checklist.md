# Checklist manual de acessibilidade

Itens que o `contraste.mjs` e o axe-core (`tests/acessibilidade.spec.mjs`) não
conseguem verificar sozinhos porque dependem de julgamento humano ou de
interação real. Revisar ao terminar uma mudança de UI.

## Teclado e foco
- Todo elemento interativo (botão, link, input, item de nav) é alcançável só de teclado (Tab/Shift+Tab).
- A ordem do Tab segue a ordem visual/lógica da tela.
- O indicador de foco (outline) é visível em todos os temas (claro/escuro) — não usar `outline: none` sem substituir por um estilo de foco visível.
- Modais e telas de PIN prendem o foco dentro deles e devolvem o foco ao fechar.

## Formulários (GlucoseForm, RecordForm, configurações)
- Todo `input`/`select` tem um `label` associado (via `htmlFor`/`id` ou aninhado), não só placeholder.
- Mensagens de erro de validação são anunciadas (associadas via `aria-describedby`) e não dependem só de cor.
- Campos obrigatórios são indicados por texto/atributo (`required`, `aria-required`), não só por asterisco visual.

## Semântica e estrutura
- Uma única `h1` por tela; hierarquia de headings (`h1`→`h2`→`h3`) sem pular níveis.
- Um landmark `main` por página (o axe já acusa `landmark-one-main`/`region` — ver `AppShell`).
- Ícones puramente decorativos (ex. barras de navegação) têm `aria-hidden="true"`; ícones que são o único conteúdo de um botão/link têm `aria-label`.

## Toque e mobile (o app é usado bastante no celular)
- Alvos de toque (botões da bottom nav, ações de linha no histórico) têm pelo menos ~44x44px.
- Nada de essencial depende só de hover (não existe em touch).

## Movimento e mídia
- Animações/transições respeitam `prefers-reduced-motion` quando não são puramente decorativas.
- Gráficos (Recharts) têm uma alternativa textual (resumo, tabela ou tooltip acessível) para quem não enxerga cor/forma.

## Conteúdo sensível (PIN, exclusão de dados)
- Erros no PIN (`configuracoes/pin`) são anunciados por texto, não só cor vermelha.
- Confirmações destrutivas (excluir todos os dados) são claras para leitor de tela, não só um modal visual.

## Idioma e textos
- `index.html` declara `lang="pt-BR"`.
- Textos de botão/link descrevem a ação fora de contexto ("Editar registro de insulina", não só "Editar" repetido em uma lista).
