// =============================================================================
// STRESS TEST
// Objetivo: empurrar o sistema ACIMA da carga normal para encontrar o ponto de
// saturação — onde a latência dispara ou os erros começam. Responde: "até onde
// aguenta e como ele degrada?".
// Aqui os thresholds são propositalmente mais frouxos: espera-se degradação.
// =============================================================================
import { commonOptions } from '../config/config.js';
import { browsingJourney } from '../lib/webFlow.js';
import { buildSummary } from '../lib/summary.js';

export const options = {
  ...commonOptions,
  scenarios: {
    stress: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '1m', target: 50 },
        { duration: '2m', target: 100 },
        { duration: '2m', target: 200 },
        { duration: '2m', target: 200 },
        { duration: '1m', target: 0 },
      ],
      gracefulRampDown: '30s',
      tags: { test_type: 'stress' },
    },
  },
  thresholds: {
    // Sob estresse toleramos até 5% de erro e p(95) até 2s.
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<2000'],
  },
};

export default function () {
  browsingJourney();
}

export const handleSummary = buildSummary('stress');
