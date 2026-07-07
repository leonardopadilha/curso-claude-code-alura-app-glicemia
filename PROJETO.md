# App de Acompanhamento de Glicemia — Documento de Premissas

> Documento gerado a partir de entrevista com o autor do projeto. Serve como base para as próximas etapas (design, arquitetura, desenvolvimento). Autor tem conhecimento limitado sobre diabetes e não programa — decisões técnicas foram propostas e justificadas por Claude.

## 1. Visão Geral

Aplicativo web para acompanhamento de glicemia (nível de açúcar no sangue), pensado para uso tanto em computadores quanto em celulares, **funcionando de forma responsiva** independentemente do tamanho de tela.

## 2. Público-Alvo

- Múltiplos pacientes, cada um com seu **perfil próprio** dentro do app (ver seção 5 sobre por que não há login remoto).
- Não é voltado a um tipo específico de diabetes — deve ser **genérico o suficiente** para servir a diferentes contextos (Tipo 1, Tipo 2, gestacional, pré-diabetes). Isso deve ser revisitado conforme o app evoluir, pois cada tipo tem necessidades um pouco diferentes (ex: Tipo 1 costuma exigir contagem de carboidratos e múltiplas doses de insulina por dia; Tipo 2 tende a focar mais em medicação oral e alimentação).

## 3. Escopo Funcional — O que o app registra

- **Glicemia** (medida central do app), na unidade **mg/dL** (padrão usado no Brasil).
- **Insulina**: tipo e dose aplicada, com data/hora.
- **Medicamentos orais**: nome do remédio e horário.
- **Refeições / carboidratos**: o que foi comido e/ou quantidade de carboidratos, para relacionar com variações da glicemia.
- **Atividade física e notas livres**: exercícios e observações (ex: sintomas como tontura), que também podem influenciar a glicemia.

## 4. Requisitos de Plataforma

- Web app responsivo: deve funcionar bem em qualquer tamanho de tela (celular, tablet, notebook, monitor).
- Deve funcionar **offline** (o paciente pode precisar registrar uma medição sem internet disponível).

## 5. Armazenamento e Autenticação

- **Dados ficam armazenados localmente no dispositivo** do usuário (não em um servidor na nuvem).
- Consequência direta: **não há login remoto de verdade**. As "contas" de pacientes são **perfis locais dentro do mesmo aparelho**, não credenciais validadas por um servidor.
- Isso significa que **não é possível** acessar os dados de um paciente a partir de outro dispositivo automaticamente, nem um médico/cuidador visualizar dados remotamente em tempo real.
- **Compartilhamento com terceiros (médico, cuidador) acontece via exportação de relatório em PDF** (ver seção 8), não via acesso direto/remoto ao app.
- Ponto em aberto para o futuro: se algum dia for necessário sincronizar entre dispositivos ou dar acesso remoto a cuidadores/médicos, será preciso reconsiderar essa decisão e introduzir um backend com login real.

## 6. Privacidade e Segurança

- Dados de saúde são considerados **dados sensíveis** pela LGPD — o projeto adota um **nível de cuidado alto** nesse tema.
- Como os dados são só locais, o maior risco de vazamento por transmissão pela internet já é reduzido por natureza (nada é enviado a servidores).
- Ainda assim, o app deve:
  - Deixar claro ao usuário, dentro do próprio app, que os dados ficam só no dispositivo dele.
  - Permitir que o usuário **exclua todos os seus dados** facilmente (direito de eliminação).
  - Não incluir rastreadores/analytics que capturem informação de saúde.
  - Considerar uma trava de acesso local (ex: PIN/senha do próprio app) já que qualquer pessoa com acesso físico ao dispositivo veria os dados — a definir em detalhe na fase de design.

## 7. Lembretes e Notificações

- O app deve oferecer **lembretes configuráveis** (ex: horário de medir a glicemia, horário de medicação).
- **Limitação técnica conhecida**: notificações agendadas quando o app está fechado têm suporte limitado em navegadores mobile, especialmente no Safari/iOS. O lembrete deve funcionar de forma confiável com o app aberto ou recém-usado; comportamento com o app fechado por muito tempo pode ser inconsistente dependendo do aparelho.
- Se essa limitação se mostrar um problema real de uso, a solução seria adicionar um servidor de notificações — o que exigiria revisar a decisão de "sem backend" (seção 5).

## 8. Relatórios e Compartilhamento

- O app deve gerar **gráficos** mostrando a evolução da glicemia ao longo do tempo (tendências, médias).
- Deve permitir **exportar um relatório em PDF**, para o paciente compartilhar com o médico — esse é o mecanismo principal de "compartilhamento" do app, já que não há acesso remoto direto (seção 5).

## 9. Faixas de Referência de Glicemia

- O app deve sugerir **faixas médicas padrão** (ex: hipoglicemia abaixo de 70 mg/dL) para classificar os valores registrados.
- Essas faixas devem ser **personalizáveis por usuário**, já que o valor ideal pode variar por orientação médica individual.
- Nota: os valores padrão exatos (limites de hipo/hiperglicemia) precisam ser validados com uma fonte médica confiável antes da implementação, dado o conhecimento limitado sobre diabetes do autor do projeto.

## 10. Stack Tecnológica Escolhida

Como o autor do projeto não programa, a tecnologia foi escolhida por Claude, priorizando: simplicidade de manutenção, ampla documentação/suporte da comunidade, e aderência direta aos requisitos (responsivo, offline, sem backend, gráficos, exportação PDF).

| Necessidade | Tecnologia | Por quê |
|---|---|---|
| Interface web responsiva | **React** | Biblioteca mais usada do mundo para interfaces; muita documentação e suporte; facilita telas que se adaptam a qualquer tamanho |
| Funcionar como app + offline | **PWA (Progressive Web App)** | Permite "instalar" o site como app no celular/computador e funcionar sem internet, com um único código-fonte para todas as plataformas |
| Guardar dados no dispositivo | **IndexedDB via Dexie.js** | Armazenamento local estruturado e confiável no navegador, funciona offline |
| Gráficos de evolução | **Recharts** | Biblioteca de gráficos simples e responsiva para React |
| Exportação de relatório | **jsPDF** | Gera PDF direto no navegador, sem precisar de servidor |
| Backend/servidor | **Nenhum (por enquanto)** | Dados são só locais (seção 5); evita custo, complexidade e risco de exposição de dados sensíveis em servidor |

## 11. Pontos em Aberto / Decisões Futuras

- Tipo de diabetes atendido: começar genérico, revisar conforme uso real mostrar necessidades específicas de Tipo 1 vs Tipo 2 vs gestacional.
- Notificações com app fechado: limitação técnica em iOS/Safari, monitorar se isso é um problema real no uso.
- Sincronização entre dispositivos / acesso remoto de cuidador ou médico: hoje resolvido via exportação de PDF; se a necessidade crescer, exigirá adicionar backend com login real.
- Valores exatos das faixas de referência de glicemia (hipo/normal/hiperglicemia): validar com fonte médica confiável antes de implementar.
- Trava de acesso local (PIN/senha do app) para proteger dados no próprio dispositivo: detalhar na fase de design.
