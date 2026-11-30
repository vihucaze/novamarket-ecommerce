/**
 * An explicit `Authorization` header always wins over the stored session
 * token. During login there is no stored token yet, and a stale one must
 * never replace the token that was just issued.
 */
export function applyStoredToken(config, storedToken) {
  if (!storedToken) {
    return config;
  }

  const headers = config.headers || {};
  const hasExplicitAuthorization =
    typeof headers.has === 'function'
      ? headers.has('Authorization')
      : Boolean(headers.Authorization);

  if (!hasExplicitAuthorization) {
    headers.Authorization = `Bearer ${storedToken}`;
  }

  config.headers = headers;
  return config;
}

export default applyStoredToken;
