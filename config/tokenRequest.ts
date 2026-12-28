// Reads no env var: scripts/api-login.project.ts loads before TEST_ENV is settled, so it cannot import variables.ts.
export const TOKEN_REQUEST = { pat_name: 'qa-automation', pat_expires_in_days: 1 };
export const TOKEN_LIFETIME_SECONDS = TOKEN_REQUEST.pat_expires_in_days * 86400;
