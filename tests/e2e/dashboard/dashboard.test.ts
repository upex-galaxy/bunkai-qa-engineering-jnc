import { config, expect, test } from '@TestFixture';

test.describe('BK-1786: Saved session', { tag: ['@critical'] }, () => {
  // eslint-disable-next-line kata/no-raw-page-in-spec -- infrastructure check: the saved storage state loads; no Page component exists for it
  test('BK-1786: should open the app when a saved session is restored', async ({ page }) => {
    await page.goto('/');

    await expect(page).not.toHaveURL(/.*\/login.*/);
    await expect(page.getByTestId('account-menu-trigger')).toBeVisible();
  });

  test('BK-1786: should return the current user when the API session is valid', async ({ api }) => {
    const [response, userInfo] = await api.auth.getCurrentUser();

    expect(response.status()).toBe(200);
    expect(userInfo.user.email).toBe(config.testUser.email.toLowerCase());
  });
});
