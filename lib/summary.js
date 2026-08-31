// =============================================================================
// Geração de relatório.
// handleSummary() é chamado uma vez ao final do teste. Aqui produzimos três
// saídas ao mesmo tempo: resumo no console, relatório HTML e JSON bruto.
// Os imports remotos são baixados pelo k6 em tempo de execução (precisa de rede).
// =============================================================================
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.3/index.js';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';

// Uso nos testes:  export const handleSummary = buildSummary('load');
export function buildSummary(reportName) {
  return function handleSummary(data) {
    return {
      stdout: textSummary(data, { indent: ' ', enableColors: true }),
      [`reports/${reportName}.html`]: htmlReport(data),
      [`reports/${reportName}.json`]: JSON.stringify(data, null, 2),
    };
  };
}
