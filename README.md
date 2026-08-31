# 🚀 Testes de Performance com k6

![k6](https://img.shields.io/badge/k6-load%20testing-7d64ff)
![JavaScript](https://img.shields.io/badge/language-JavaScript-f7df1e)
![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088ff)

Suíte de testes de performance construída com [k6](https://k6.io) (Grafana), cobrindo os cinco tipos clássicos de teste de carga (**smoke, load, stress, spike e soak**) e um **fluxo de API end-to-end** com autenticação, CRUD e métricas de negócio.

O projeto foi escrito para ser **executável de imediato**: os testes apontam para as APIs públicas de demonstração do próprio k6 (`test.k6.io` e `test-api.k6.io`), então qualquer pessoa consegue clonar e rodar sem precisar de um backend próprio. Para testar o seu sistema, basta trocar a URL (veja [Configuração](#-configuração)).

---

## 📁 Estrutura

```
k6-performance-tests/
├── config/
│   └── config.js              # URLs, SLOs/thresholds e opções comuns
├── lib/
│   ├── checks.js              # Checks funcionais reutilizáveis
│   ├── metrics.js             # Métricas customizadas (Trend/Rate/Counter)
│   ├── helpers.js             # Autenticação e geração de dados aleatórios
│   ├── webFlow.js             # Jornada de navegação compartilhada
│   └── summary.js             # Geração de relatório HTML/JSON/console
├── data/
│   └── users.json             # Dados de teste (carregados via SharedArray)
├── tests/
│   ├── 01-smoke.test.js       # Carga mínima — quality gate
│   ├── 02-load.test.js        # Carga esperada em produção
│   ├── 03-stress.test.js      # Além do limite — ponto de quebra
│   ├── 04-spike.test.js       # Pico súbito de tráfego
│   └── 05-soak.test.js        # Longa duração — vazamentos/degradação
├── scenarios/
│   └── api-crud-flow.test.js  # Fluxo de API completo (a vitrine)
├── .github/workflows/k6.yml   # CI: smoke a cada push, demais sob demanda
└── package.json               # Scripts npm de conveniência
```

---

## 🔧 Pré-requisitos

Instale o k6 (não precisa de Node.js — o k6 é um binário único):

| Sistema | Comando |
|---|---|
| **macOS** | `brew install k6` |
| **Windows** | `winget install k6 --source winget` |
| **Linux (Debian/Ubuntu)** | veja o [guia oficial](https://grafana.com/docs/k6/latest/set-up/install-k6/) |
| **Docker** | `docker pull grafana/k6` |

Confirme a instalação:

```bash
k6 version
```

---

## ▶️ Como rodar

Cada teste é um arquivo independente:

```bash
k6 run tests/01-smoke.test.js       # começe por aqui
k6 run tests/02-load.test.js
k6 run tests/03-stress.test.js
k6 run tests/04-spike.test.js
k6 run tests/05-soak.test.js
k6 run scenarios/api-crud-flow.test.js
```

Ou, se preferir, pelos scripts do `package.json`:

```bash
npm run test:smoke
npm run test:load
npm run test:api
```

Cada execução gera um relatório **HTML** e **JSON** em `reports/`, além do resumo no console.

---

## ⚙️ Configuração

Nada de URL "chumbada" no meio do código — tudo é sobrescrevível por variável de ambiente:

```bash
# Apontar para o seu próprio ambiente
k6 run -e BASE_URL=https://staging.minhaapi.com scenarios/api-crud-flow.test.js
k6 run -e WEB_URL=https://meu-site.com tests/02-load.test.js
```

Os SLOs (thresholds) ficam centralizados em `config/config.js` e podem ser ajustados num único lugar.

---

## 📊 Os cinco tipos de teste

| Teste | Pergunta que responde | Formato da carga |
|---|---|---|
| **Smoke** | O sistema e o script funcionam? | 1–2 usuários, poucas iterações |
| **Load** | Aguenta o dia a dia dentro do SLO? | Sobe até a carga esperada e sustenta |
| **Stress** | Até onde aguenta e como degrada? | Acima do normal até saturar |
| **Spike** | Absorve um pico súbito e se recupera? | Subida quase vertical e queda |
| **Soak** | Degrada ou vaza recursos com o tempo? | Carga moderada por longo período |

> No teste de **stress** e **spike**, os thresholds são propositalmente mais tolerantes — o objetivo ali é observar a degradação, não exigir perfeição.

---

## 🎯 Thresholds (os quality gates)

Thresholds transformam o teste em um portão de qualidade: se um deles estoura, o k6 encerra com _exit code_ diferente de zero e **quebra o pipeline de CI**. Exemplos usados aqui:

```js
thresholds: {
  http_req_failed: ['rate<0.01'],              // menos de 1% de erro
  http_req_duration: ['p(95)<500', 'p(99)<1500'],
  checks: ['rate>0.99'],                        // >99% dos checks passam
}
```

---

## 🧪 O que o fluxo de API demonstra

O arquivo `scenarios/api-crud-flow.test.js` reúne, de propósito, os recursos que aparecem em projetos reais:

- **Dois cenários em paralelo** com executores diferentes (`constant-arrival-rate` para leitura, `ramping-vus` para escrita)
- **Autenticação por token** (registro → login → `Bearer`)
- **CRUD completo** organizado em `group()` (Create, Read, Update, Delete)
- **Métricas customizadas de negócio**: tempo de login (`Trend`), taxa de erros de negócio (`Rate`) e recursos criados (`Counter`)
- **Dados parametrizados** carregados uma única vez via `SharedArray`
- **Thresholds por cenário** usando _tags_

---

## 🔄 Integração Contínua

O workflow em `.github/workflows/k6.yml` usa as actions oficiais do Grafana (`grafana/setup-k6-action` + `grafana/run-k6-action`):

- **A cada push/PR** → roda o **smoke test** (rápido, serve de quality gate).
- **Sob demanda** (aba *Actions* → *Run workflow*) → você escolhe qual teste executar.
- O relatório HTML fica disponível como _artifact_ ao final de cada execução.

> Para exibir o badge de status no topo, troque o placeholder por:
> `![CI](https://github.com/SEU_USUARIO/SEU_REPO/actions/workflows/k6.yml/badge.svg)`

---

## 📈 Como ler os resultados

Ao final da execução, olhe primeiro para:

- **`http_req_duration`** → tempo de resposta. Foque no **p(95)/p(99)**, não na média (a média esconde os piores casos).
- **`http_req_failed`** → percentual de requisições que falharam.
- **`checks`** → percentual de validações funcionais que passaram.
- **`iterations` / `vus`** → volume executado e concorrência atingida.
- Um ✓ verde nos thresholds = SLO atendido; um ✗ vermelho = SLO violado.

---

## 📌 Observações

- Os testes usam ambientes públicos de demonstração do k6, feitos para receber carga. **Não aponte estes testes para sistemas de terceiros sem autorização** — gerar carga em serviços que você não controla pode ser abusivo ou ilegal.
- As durações do **soak** foram reduzidas para caber em um portfólio/CI. Em um cenário real, ele rodaria por horas.

---

## 📄 Licença

MIT — sinta-se à vontade para usar como base nos seus próprios estudos e projetos.
