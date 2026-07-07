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

## Tecnologia

React + Vite (JavaScript), Dexie.js (dados locais no navegador), Recharts (gráficos), jsPDF (relatório em PDF), vite-plugin-pwa (offline/instalável), Playwright (testes automatizados).
