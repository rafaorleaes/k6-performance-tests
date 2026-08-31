// =============================================================================
// Jornada de usuário reutilizada por TODOS os testes de perfil de carga.
// A ideia: escrever o comportamento uma vez e apenas variar a "forma" da carga
// (quantos usuários, por quanto tempo) em cada teste. Isso é o que diferencia
// smoke, load, stress, spike e soak — o roteiro é o mesmo, a intensidade muda.
// =============================================================================
import http from 'k6/http';
import { group, sleep } from 'k6';
import { WEB_URL } from '../config/config.js';
import { checkStatus, checkResponseTime, checkHasBody } from './checks.js';

export function browsingJourney() {
  group('01 - Home', function () {
    const res = http.get(`${WEB_URL}/`);
    checkStatus(res, 200);
    checkResponseTime(res, 800);
    checkHasBody(res);
  });
  sleep(Math.random() * 2 + 1); // "think time" entre 1s e 3s

  group('02 - Contatos', function () {
    const res = http.get(`${WEB_URL}/contacts.php`);
    checkStatus(res, 200);
    checkResponseTime(res, 800);
  });
  sleep(Math.random() * 2 + 1);

  group('03 - Notícias', function () {
    const res = http.get(`${WEB_URL}/news.php`);
    checkStatus(res, 200);
    checkResponseTime(res, 800);
  });
  sleep(Math.random() * 2 + 1);
}
