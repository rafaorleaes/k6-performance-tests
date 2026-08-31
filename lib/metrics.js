// =============================================================================
// Métricas customizadas.
// Além das métricas nativas do k6, criamos as nossas para medir coisas que
// importam para o NEGÓCIO, não só para o protocolo HTTP.
// =============================================================================
import { Trend, Rate, Counter } from 'k6/metrics';

// Tempo só da etapa de login (isolado do resto do fluxo). O segundo argumento
// `true` marca a métrica como tempo, para o k6 formatar em ms no relatório.
export const loginDuration = new Trend('login_duration', true);

// Taxa de erros de negócio (ex.: resposta 200 mas payload inválido).
// Diferente de http_req_failed, que só enxerga o status HTTP.
export const businessErrors = new Rate('business_errors');

// Contador de recursos efetivamente criados durante o teste de escrita.
export const createdCrocodiles = new Counter('created_crocodiles');
