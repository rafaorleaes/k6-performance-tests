// =============================================================================
// FLUXO DE API END-TO-END (a "vitrine" do projeto)
// Demonstra, em um único arquivo, os recursos que um teste de performance sério
// usa no dia a dia:
//   - Dois cenários rodando em paralelo com EXECUTORES diferentes
//   - Autenticação por token (register -> login -> Bearer)
//   - CRUD completo agrupado por etapas (group)
//   - Métricas customizadas de negócio (Trend / Rate / Counter)
//   - Dados parametrizados via SharedArray (data/users.json)
//   - Thresholds por cenário usando tags
//
// Alvo: API REST de demonstração do k6 (test-api.k6.io).
// =============================================================================
import http from 'k6/http';
import { group, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import { BASE_URL, commonOptions } from '../config/config.js';
import { authenticate, buildUniqueUser } from '../lib/helpers.js';
import { checkStatus, checkJsonHasKey } from '../lib/checks.js';
import { businessErrors, createdCrocodiles } from '../lib/metrics.js';
import { buildSummary } from '../lib/summary.js';

// SharedArray carrega o JSON UMA vez e compartilha entre todos os VUs
// (economia de memória — cada VU não recria a lista).
const userProfiles = new SharedArray('user profiles', function () {
  return JSON.parse(open('../data/users.json'));
});

const JSON_HEADERS = { headers: { 'Content-Type': 'application/json' } };

export const options = {
  ...commonOptions,
  scenarios: {
    // Cenário 1: leitura constante do catálogo público (carga previsível).
    browse_public: {
      executor: 'constant-arrival-rate',
      rate: 10, // 10 iterações por segundo
      timeUnit: '1s',
      duration: '2m',
      preAllocatedVUs: 20,
      maxVUs: 50,
      exec: 'browsePublic',
      tags: { flow: 'read' },
    },
    // Cenário 2: usuários autenticados executando o CRUD (carga de escrita).
    authenticated_crud: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 5 },
        { duration: '1m', target: 5 },
        { duration: '30s', target: 0 },
      ],
      exec: 'authenticatedCrud',
      tags: { flow: 'write' },
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.02'],
    'http_req_duration{flow:read}': ['p(95)<500'],
    'http_req_duration{flow:write}': ['p(95)<800'],
    business_errors: ['rate<0.05'],
    login_duration: ['p(95)<1000'],
    checks: ['rate>0.98'],
  },
};

// --- Cenário 1: apenas leitura pública -------------------------------------
export function browsePublic() {
  const res = http.get(`${BASE_URL}/public/crocodiles/`);
  const ok = checkStatus(res, 200) && checkJsonHasKey(res, '0.id');
  businessErrors.add(!ok);
  sleep(1);
}

// --- Cenário 2: CRUD autenticado -------------------------------------------
export function authenticatedCrud() {
  // Escolhe um perfil-base aleatório e o torna único para esta iteração.
  const profile = userProfiles[Math.floor(Math.random() * userProfiles.length)];
  const user = buildUniqueUser(profile);

  let auth;
  group('Auth - registro e login', function () {
    auth = authenticate(user);
  });
  if (!auth) {
    businessErrors.add(true);
    return; // sem token não dá para seguir o fluxo
  }

  let crocodileId;
  group('Create - cadastrar crocodilo', function () {
    const payload = JSON.stringify({
      name: `Croc ${user.username}`,
      sex: 'M',
      date_of_birth: '2001-05-10',
    });
    const res = http.post(`${BASE_URL}/my/crocodiles/`, payload, {
      headers: { ...JSON_HEADERS.headers, ...auth.authHeaders.headers },
    });
    const ok = checkStatus(res, 201) && checkJsonHasKey(res, 'id');
    businessErrors.add(!ok);
    if (ok) {
      crocodileId = res.json('id');
      createdCrocodiles.add(1);
    }
  });

  if (!crocodileId) return;

  group('Read - consultar o crocodilo criado', function () {
    const res = http.get(`${BASE_URL}/my/crocodiles/${crocodileId}/`, auth.authHeaders);
    checkStatus(res, 200);
  });

  group('Update - atualizar o nome', function () {
    const res = http.patch(
      `${BASE_URL}/my/crocodiles/${crocodileId}/`,
      JSON.stringify({ name: `Croc ${user.username} (editado)` }),
      { headers: { ...JSON_HEADERS.headers, ...auth.authHeaders.headers } }
    );
    checkStatus(res, 200);
  });

  group('Delete - remover o crocodilo', function () {
    const res = http.del(`${BASE_URL}/my/crocodiles/${crocodileId}/`, null, auth.authHeaders);
    checkStatus(res, 204);
  });

  sleep(1);
}

export const handleSummary = buildSummary('api-crud-flow');
