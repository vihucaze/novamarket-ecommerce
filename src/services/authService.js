import api from './api';
import { extractAuthPayload, extractProfileUser } from './authNormalizer';

const MISSING_USER = 'El servidor no devolvió los datos del usuario.';

function readUser(data, token) {
  const payload = extractAuthPayload(data);

  if (!payload.user) {
    throw new Error(MISSING_USER);
  }

  return { token: payload.token || token, user: payload.user };
}

/**
 * `POST /auth/login` answers `{ status_code, status_description, jwt_token }`.
 * The profile is not part of that payload: it is read from `GET /auth/me`
 * with the freshly issued token.
 */
async function fetchProfile(token) {
  const response = await api.get('/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  });

  return extractProfileUser(response.data);
}

export const authService = {
  async login(email, password) {
    const response = await api.post('/auth/login', { email, password });
    const { token } = extractAuthPayload(response.data);
    const user = await fetchProfile(token);

    return { token, user };
  },

  // The backend ignores `name` and derives it from the email local part.
  async register(name, email, password) {
    const response = await api.post('/auth/register', { name, email, password });
    return readUser(response.data);
  },

  getProfile: fetchProfile,
};

export default authService;
