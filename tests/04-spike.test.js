// =============================================================================
// SPIKE TEST
// Objetivo: simular um PICO súbito e curto de tráfego (ex.: Black Friday, uma
// notícia viral) e verificar se o sistema absorve, quebra ou se recupera.
// A assinatura do spike é a subida quase vertical e a queda logo em seguida.
// =============================================================================
import { commonOptions } from '../config/config.js';
import { browsingJourney } from '../lib/webFlow.js';
import { buildSummary } from '../lib/summary.js';

export const options = {
  ...commonOptions,
  scenarios: {
    spike: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 10 },  // tráfego normal
        { duration: '20s', target: 300 }, // PICO súbito
        { duration: '1m', target: 300 },  // sustenta o pico
        { duration: '20s', target: 10 },  // volta ao normal
        { duration: '1m', target: 10 },   // observa a recuperação
        { duration: '20s', target: 0 },
      ],
      gracefulRampDown: '30s',
      tags: { test_type: 'spike' },
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.10'], // durante o pico, até 10% de erro é aceitável
    http_req_duration: ['p(95)<3000'],
  },
};

export default function () {
  browsingJourney();
}

export const handleSummary = buildSummary('spike');
