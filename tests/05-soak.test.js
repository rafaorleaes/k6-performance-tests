// =============================================================================
// SOAK TEST (teste de resistência / endurance)
// Objetivo: sustentar carga moderada por um período LONGO para revelar problemas
// que só aparecem com o tempo — vazamento de memória, esgotamento de conexões,
// degradação gradual de performance.
// Aqui a duração está reduzida (10m) para caber no portfólio/CI. Em um caso real
// isso rodaria por horas — ajuste os `duration` conforme a necessidade.
// =============================================================================
import { thresholds, commonOptions } from '../config/config.js';
import { browsingJourney } from '../lib/webFlow.js';
import { buildSummary } from '../lib/summary.js';

export const options = {
  ...commonOptions,
  scenarios: {
    soak: {
      executor: 'constant-vus',
      vus: 15,
      duration: '10m',
      tags: { test_type: 'soak' },
    },
  },
  thresholds,
};

export default function () {
  browsingJourney();
}

export const handleSummary = buildSummary('soak');
