// =============================================================================
// LOAD TEST
// Objetivo: avaliar o comportamento sob a carga ESPERADA em produção. Sobe
// gradualmente até o volume-alvo, sustenta e desce. Responde à pergunta:
// "o sistema aguenta o dia a dia dentro dos SLOs?"
// Executor: ramping-vus (controla o número de usuários virtuais ao longo do tempo).
// =============================================================================
import { thresholds, commonOptions } from '../config/config.js';
import { browsingJourney } from '../lib/webFlow.js';
import { buildSummary } from '../lib/summary.js';

export const options = {
  ...commonOptions,
  scenarios: {
    load: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '1m', target: 20 }, // sobe até 20 usuários
        { duration: '3m', target: 20 }, // sustenta 20 usuários
        { duration: '1m', target: 0 },  // desce
      ],
      gracefulRampDown: '30s',
      tags: { test_type: 'load' },
    },
  },
  thresholds,
};

export default function () {
  browsingJourney();
}

export const handleSummary = buildSummary('load');
