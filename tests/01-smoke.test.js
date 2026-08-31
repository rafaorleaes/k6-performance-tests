// =============================================================================
// SMOKE TEST
// Objetivo: verificar, com carga mínima (1-2 usuários), que o sistema está de
// pé e que o próprio script funciona. É o teste que roda a cada push no CI.
// Se o smoke falha, não faz sentido rodar os testes mais pesados.
// =============================================================================
import { thresholds, commonOptions } from '../config/config.js';
import { browsingJourney } from '../lib/webFlow.js';
import { buildSummary } from '../lib/summary.js';

export const options = {
  ...commonOptions,
  vus: 1,
  iterations: 5,
  thresholds,
};

export default function () {
  browsingJourney();
}

export const handleSummary = buildSummary('smoke');
