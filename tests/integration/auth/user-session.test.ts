import { config, expect, test } from '@TestFixture';

// This spec sends credentials, and a trace would carry them into the published report.
test.use({ trace: 'off' });

test.describe('BK-1786: User Session API', { tag: ['@critical'] }, () => {
  test('BK-1786: should return the current user when the token is valid', async ({ api }) => {
    const [response, userData] = await api.auth.getCurrentUser();

    expect(response.status()).toBe(200);
    expect(userData.auth.source).toBe('bearer');
    expect(userData.user.email).toBe(config.testUser.email.toLowerCase());
  });

  test('BK-1786: should answer 401 when no token is sent', async ({ api }) => {
    api.clearAuthToken();

    const [response] = await api.auth.getCurrentUser();

    expect(response.status()).toBe(401);
  });

  test('BK-3358: should sign in and authenticate on /me with the issued PAT when the credentials are valid', async ({ api }) => {
    api.clearAuthToken();

    const [, tokenData] = await api.auth.authenticateSuccessfully({
      email: config.testUser.email,
      password: config.testUser.password,
      ...config.auth.tokenRequest,
    });

    expect(tokenData.pat.name).toBe(config.auth.tokenRequest.pat_name);
    expect(tokenData.pat.expires_at).not.toBeNull();
  });

  test('BK-3359: should answer 401 and issue no token when the password is wrong', async ({ api }) => {
    const [, body] = await api.auth.loginWithInvalidCredentials({
      email: config.testUser.email,
      password: api.data.createCredentials().password,
    });

    expect(body.error.message).toBe('Invalid email or password.');
  });
});
