// =============================================================================
// Funções auxiliares compartilhadas entre os testes.
// =============================================================================
import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from '../config/config.js';
import { loginDuration } from './metrics.js';

const JSON_HEADERS = { headers: { 'Content-Type': 'application/json' } };

// Gera uma string alfanumérica aleatória — útil para criar dados únicos
// (usernames, e-mails) e evitar colisões entre iterações/VUs.
export function randomString(length = 8) {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let out = '';
  for (let i = 0; i < length; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

// Monta um usuário único a partir de um perfil-base vindo do data/users.json.
export function buildUniqueUser(baseProfile) {
  const suffix = randomString(6);
  return {
    first_name: baseProfile.first_name,
    last_name: baseProfile.last_name,
    username: `${baseProfile.username_base}_${suffix}`,
    email: `${baseProfile.username_base}_${suffix}@example.com`,
    password: baseProfile.password,
  };
}

// Registra o usuário e devolve o token de acesso (fluxo da Crocodile API do k6).
// Retorna null se algo falhar, para o chamador decidir o que fazer.
export function authenticate(user) {
  // 1) Cadastro
  http.post(`${BASE_URL}/user/register/`, JSON.stringify(user), JSON_HEADERS);

  // 2) Login -> retorna { access, refresh }
  const start = Date.now();
  const loginRes = http.post(
    `${BASE_URL}/auth/token/login/`,
    JSON.stringify({ username: user.username, password: user.password }),
    JSON_HEADERS
  );
  loginDuration.add(Date.now() - start);

  const ok = check(loginRes, {
    'login retornou 200': (r) => r.status === 200,
    'token de acesso recebido': (r) => !!r.json('access'),
  });

  if (!ok) return null;

  const token = loginRes.json('access');
  return { token, authHeaders: { headers: { Authorization: `Bearer ${token}` } } };
}
