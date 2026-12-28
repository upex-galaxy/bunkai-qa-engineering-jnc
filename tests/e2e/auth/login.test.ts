import { config, test } from '@TestFixture';

// This spec types a credential, and any recording would carry it into the published report.
test.use({ trace: 'off', screenshot: 'off', video: 'off', storageState: { cookies: [], origins: [] } });

test.describe('BK-1786: Sign-in screen', { tag: ['@critical'] }, () => {
  test('BK-3361: should show the sign-in error and stay on /login when the password is wrong', async ({ ui }) => {
    await ui.login.goto();

    await ui.login.loginWithInvalidCredentials({
      email: config.testUser.email,
      password: ui.data.createCredentials().password,
    });
  });
});
