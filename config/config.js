// =============================================================================
// Configuração central do projeto.
// Tudo que muda entre ambientes (URL, SLOs) fica aqui, para não repetir em
// cada teste. Sobrescreva via variável de ambiente na hora de rodar, ex.:
//   k6 run -e BASE_URL=https://staging.minhaapi.com tests/02-load.test.js
// =============================================================================

// API REST de demonstração oficial do k6 (a "Crocodile API").
// Usada nos testes de fluxo/CRUD com autenticação por token.
export const BASE_URL = __ENV.BASE_URL || 'https://test-api.k6.io';

// Site de demonstração oficial do k6.
// Usado nos testes de perfil de carga (smoke, load, stress, spike, soak).
export const WEB_URL = __ENV.WEB_URL || 'https://test.k6.io';

// -----------------------------------------------------------------------------
// SLOs (Service Level Objectives) reutilizados como thresholds.
// Um threshold que estoura faz o k6 encerrar com exit code != 0 — é isso que
// transforma o teste em um "quality gate" dentro do pipeline de CI.
// -----------------------------------------------------------------------------
export const thresholds = {
  // Menos de 1% das requisições podem falhar.
  http_req_failed: ['rate<0.01'],
  // 95% das respostas abaixo de 500ms, 99% abaixo de 1500ms.
  http_req_duration: ['p(95)<500', 'p(99)<1500'],
  // Mais de 99% dos checks funcionais precisam passar.
  checks: ['rate>0.99'],
};

// Opções aplicadas a todos os cenários.
export const commonOptions = {
  // Mantém os corpos de resposta para permitir validações de conteúdo.
  discardResponseBodies: false,
  // User-Agent próprio ajuda a identificar o tráfego de teste nos logs do alvo.
  userAgent: 'k6-portfolio-loadtest/1.0 (+https://github.com)',
};
