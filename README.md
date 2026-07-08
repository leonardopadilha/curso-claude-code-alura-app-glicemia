# Acompanhamento de Glicemia

Aplicativo web para registro e acompanhamento de glicemia, insulina, medicamentos, refeições e atividade física. Funciona no navegador (computador ou celular), pode ser instalado como app e funciona offline. Todos os dados ficam salvos **somente no dispositivo** de quem usa — não há servidor nem envio de dados para a internet.

Este projeto está sendo desenvolvido com a ajuda do [Claude Code](https://claude.com/claude-code), em acompanhamento do curso [Claude Code: criando sua primeira aplicação](https://www.alura.com.br/curso-online-claude-code-criando-sua-primeira-aplicacao), da Alura.

> ## ⚠️ Aviso importante
> Este é um **projeto de estudo/teste**, feito como exercício de desenvolvimento. Ele **não foi criado por, nem revisado por nenhum profissional de saúde** (medicina, nutrição ou educação em diabetes).
>
> As faixas de referência de glicemia usadas no app (o que é considerado "baixo", "normal" ou "alto") são valores genéricos de exemplo — **não são orientação médica**. Não use este app para tomar decisões reais sobre sua saúde, ajustar doses de insulina/medicamentos ou substituir o acompanhamento com um médico ou nutricionista. Em caso de dúvida sobre sua glicemia, procure sempre um profissional de saúde.

## O que o app faz

- Perfis por pessoa, sem login remoto (dados só neste aparelho)
- Registro de glicemia, insulina, medicamentos, refeições e atividade/notas
- Faixas de referência configuráveis por perfil
- Gráficos de tendência e histórico combinado
- Relatório em PDF para levar a uma consulta
- Lembretes configuráveis
- Funciona offline e pode ser instalado como app (PWA)
- PIN de acesso opcional por perfil e opção de excluir todos os dados

Veja `PROJETO.md` para o documento completo de requisitos do projeto.

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org) instalado.

Instalar as dependências (só na primeira vez, ou quando o projeto mudar de dependências):
```
npm install
```

Rodar em modo desenvolvimento:
```
npm run dev
```
Abre em `http://localhost:5173`.

Gerar a versão de produção e rodá-la localmente (é essa versão que tem o modo offline/instalável ativado de verdade):
```
npm run build
npm run preview
```
Abre em `http://localhost:4173`.

## Testes automatizados

Os testes ficam na pasta `tests/` (um navegador automatizado usa o app sozinho e confere o resultado). Com o `npm run dev` rodando em um terminal, em outro terminal:
```
node tests/glicemia.spec.mjs
```
Troque pelo nome de qualquer arquivo dentro de `tests/`. O `tests/pwa-offline.spec.mjs` é exceção: precisa de `npm run build` + `npm run preview` (porta 4173) ao invés do `npm run dev`.

## Skill de acessibilidade

Fica em `.claude/skills/acessibilidade/` (skill do Claude Code deste projeto) e tem três partes:

- **`SKILL.md`** — as instruções que o Claude segue quando a skill é acionada: quando rodar cada verificação, o que fazer com o resultado e como corrigir problemas de contraste.
- **`scripts/contraste.mjs`** — script que lê as variáveis de cor direto de `src/index.css` (tema claro e escuro) e calcula a razão de contraste WCAG entre os pares texto/fundo usados no app (texto normal, texto secundário, cor de destaque, e as cores de status `hipo`/`normal`/`hiper`). Não precisa do servidor rodando, roda em segundos.
- **`references/checklist.md`** — checklist manual do que ferramenta automática não pega sozinha: ordem de foco/teclado, labels de formulário, alvos de toque no mobile, `prefers-reduced-motion`, alternativa textual pros gráficos do Recharts, e anúncio de erros do PIN pra leitor de tela. É pra revisar visualmente, não é um script.

Além disso, a skill também usa `tests/acessibilidade.spec.mjs` (fica na pasta `tests/`, junto dos outros testes automatizados) — esse varre as telas principais do app com [axe-core](https://github.com/dequelabs/axe-core) em busca de violações de acessibilidade (contraste, labels, aria, semântica, etc.).

### Como rodar só a skill, pelo Claude

No chat do Claude Code:
```
/acessibilidade
```
Roda tudo: contraste de todas as cores + axe-core em todas as telas + lembrete do checklist.

### Como rodar para um alvo específico

```
/acessibilidade <alvo>
```
O `<alvo>` é o nome de uma **tela** (roda só o axe-core naquela tela) ou de uma **cor** (roda só o contraste daquela variável). Não existe "rodar por arquivo `.jsx`" — a skill trabalha com telas/rotas e variáveis de cor, então o `<alvo>` sempre aponta pra um desses dois grupos:

| Digite | O que roda | Onde fica o arquivo real |
|---|---|---|
| `pin` | tela `/configuracoes/pin` | `src/pages/settings/Pin.jsx` |
| `privacidade` | tela `/configuracoes/privacidade` | `src/pages/settings/Privacy.jsx` |
| `lembretes` | tela `/configuracoes/lembretes` | `src/pages/settings/Reminders.jsx` |
| `faixas` | tela `/configuracoes/faixas` | `src/pages/settings/ReferenceRanges.jsx` |
| `configuracoes` | tela `/configuracoes` | `src/pages/Settings.jsx` |
| `graficos` | tela `/graficos` | `src/pages/Charts.jsx` |
| `historico` | tela `/historico` | `src/pages/History.jsx` |
| `dashboard` | tela inicial do perfil | `src/pages/Dashboard.jsx` |
| `glicemia` | tela de novo registro de glicemia | `src/pages/GlucoseForm.jsx` |
| `insulina` | tela de novo registro de insulina | `src/pages/RecordForm.jsx` |
| `perfil` | tela de seleção de perfil | `src/pages/ProfilePicker.jsx` |
| `text`, `bg`, `surface`, `muted`, `accent`, `hipo`, `normal`, `hiper` | contraste da variável `--color-<nome>` | `src/index.css` |

Exemplos:
```
/acessibilidade pin        → só a tela de PIN (src/pages/settings/Pin.jsx)
/acessibilidade hiper       → só o contraste de --color-hiper (src/index.css)
/acessibilidade graficos    → só a tela de gráficos (src/pages/Charts.jsx)
```

Se preferir rodar sem passar pelo Claude, os mesmos filtros funcionam direto no terminal:
```
node .claude/skills/acessibilidade/scripts/contraste.mjs hiper
node tests/acessibilidade.spec.mjs pin
```
(o segundo comando precisa do `npm run dev` rodando em outro terminal, igual aos demais testes de `tests/`).

## Tecnologia

React + Vite (JavaScript), Dexie.js (dados locais no navegador), Recharts (gráficos), jsPDF (relatório em PDF), vite-plugin-pwa (offline/instalável), Playwright (testes automatizados).
