# BariCare — Acompanhamento Pós-Operatório Bariátrico

Aplicação multiplataforma (Web e Android) desenvolvida para auxiliar pacientes no acompanhamento pós-operatório de cirurgia bariátrica, oferecendo monitoramento contínuo de hidratação fracionada, gestão de suplementação com validação de interações, registro de refeições, evolução de peso e acompanhamento de intercorrências clínicas.

---

## Arquitetura e Rastreabilidade (ECB + ADRs)

O projeto foi estruturado seguindo rigorosamente o padrão arquitetural **Entity-Control-Boundary (ECB)**, garantindo rastreabilidade direta entre o código-fonte, os diagramas de sequência (SD01 a SD09) modelados no Astah e as Architectural Decision Records (ADRs):

* **`src/entities/` (Entidades):** Representação dos objetos de domínio (`E_Usuario`, `E_Refeicao`, `E_Suplemento`, `E_RegistroHidratacao`, `E_HistoricoPeso`, `E_IntercorrenciaSintoma`).
* **`src/controls/` (Controles):** Regras de negócio e orquestração dos casos de uso (`C_Login`, `C_CadastrarUsuario`, `C_BloqueioNotificacao`, `C_Hidratacao`, `C_Incompatibilidade`, `C_EvolucaoPeso`, `C_GestaoSintoma`, `C_Usuario`).
* **`src/boundaries/` (Fronteiras):** Interfaces de usuário e integração com recursos nativos do dispositivo (`F_Login`, `F_CadastroUsuario`, `F_PainelPrincipal`, `F_RegistrarRefeicao`, `F_Hidratacao`, `F_GestaoSuplemento`, `F_RegistrarPeso`, `F_RegistrarIntercorrencia`, `F_NotificadorLocal`).
* **`src/database/` (Persistência Local):** Banco de dados relacional embarcado (`BancoDadosSQLite.js` e `schema.sql`) utilizando `sql.js` com WebAssembly (`sql-wasm.wasm` local) e persistência offline.

---

## Principais Funcionalidades e Regras de Negócio

* **Adaptação Clínica por Perfil (RF01 / RF12):** Ajuste automático da meta diária de hidratação, fase da dieta pós-operatória, sugestão de gole reduzido (30 ml) para pacientes idosos ($\ge 60$ anos) e alerta informativo sobre anticoncepcionais orais para mulheres em idade fértil ($< 50$ anos).
* **Assistência Contínua de Hidratação (RF04 / RF08):** Lembretes periódicos fracionados a cada 15 minutos via notificações locais nativas no Android (`@capacitor/local-notifications`), mantendo a fila ativa mesmo que um aviso seja ignorado ou dispensado.
* **Janela de Bloqueio Pós-Refeição (RN03):** Pausa automática nos lembretes de hidratação e suplementação após o registro de uma refeição, com retomada automática ao término da janela de restrição.
* **Prevenção de Incompatibilidade Nutricional (RF11 / RN15):** Verificação automática de conflito entre suplementos de **Cálcio** e **Ferro**, exigindo intervalo mínimo de 2 horas e realizando o reagendamento automático.
* **Evolução de Peso e Sintomas:** Registro histórico de peso com cálculo de IMC e acompanhamento de intercorrências/sintomas pós-operatórios.
* **Acessibilidade (RNF03):** Suporte a tipografia expansível e modo de alto contraste.

---

## Tecnologias Utilizadas

* **Frontend:** React + Vite
* **Banco de Dados Local:** SQLite via `sql.js` (WebAssembly local)
* **Empacotamento Mobile & Notificações Nativas:** Capacitor (`@capacitor/android` e `@capacitor/local-notifications`)
* **Ícones:** Lucide React

---

## Como Executar o Projeto

### 1. Pré-requisitos
* Node.js (v18+) e `npm`
* Android Studio (apenas para geração do APK)

### 2. Executar em Ambiente Web (Desenvolvimento)
```bash
# Instalar dependências
npm install
```

---

### 3. Gerar Build e Sincronizar com Android (Capacitor)
```bash
# Iniciar servidor local
npm run dev

# Gerar build de produção
npm run build

# Sincronizar arquivos e plugins nativos com o projeto Android
npx cap sync android

# Abrir no Android Studio para gerar o APK (Build > Build Bundle(s) / APK(s) > Build APK(s))
npx cap open android
