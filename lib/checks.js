// =============================================================================
// Checks reutilizáveis.
// Um "check" no k6 valida uma condição sem interromper a iteração (ao contrário
// de um assert). Centralizar aqui evita duplicação e padroniza os nomes que
// aparecem no relatório.
// =============================================================================
import { check } from 'k6';

export function checkStatus(res, expected = 200) {
  return check(res, {
    [`status é ${expected}`]: (r) => r.status === expected,
  });
}

export function checkResponseTime(res, maxMs) {
  return check(res, {
    [`resposta abaixo de ${maxMs}ms`]: (r) => r.timings.duration < maxMs,
  });
}

export function checkHasBody(res) {
  return check(res, {
    'corpo da resposta não está vazio': (r) => r.body && r.body.length > 0,
  });
}

// Valida que a resposta é um JSON contendo determinada chave.
export function checkJsonHasKey(res, key) {
  return check(res, {
    [`JSON contém a chave "${key}"`]: (r) => {
      try {
        return r.json(key) !== undefined;
      } catch (e) {
        return false;
      }
    },
  });
}
