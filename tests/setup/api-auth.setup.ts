import type { ApiState } from '@data/types';

import { writeFileSync } from 'node:fs';
import { test as setup } from '@TestFixture';
import { attachRequestResponseToAllure } from '@utils/allure';
import { config } from '@variables';

const apiStateFile = config.auth.apiStatePath;

setup('API Setup: authenticate via API', async ({ api }) => {
  console.log('[API Setup] Starting API authentication...');
  console.log(`[API Setup] Target: ${config.apiUrl}${config.auth.loginEndpoint}`);

  const credentials = {
    email: config.testUser.email,
    password: config.testUser.password,
    ...config.auth.tokenRequest,
  };
  const [response, tokenData] = await api.auth.authenticateSuccessfully(credentials);

  await attachRequestResponseToAllure({
    url: response.url(),
    method: 'POST',
    responseBody: tokenData,
    requestBody: { ...credentials, password: '***' },
  });

  console.log('[API Setup] Authentication successful');
  console.log(`[API Setup] Token expires at: ${tokenData.pat.expires_at}`);

  const apiState: ApiState = {
    token: tokenData.pat.token,
    tokenType: 'Bearer',
    expiresIn: config.auth.tokenLifetimeSeconds,
    refreshToken: null,
    source: 'api-login',
    createdAt: new Date().toISOString(),
  };

  writeFileSync(apiStateFile, JSON.stringify(apiState, null, 2));
  console.log(`[API Setup] Token saved to ${apiStateFile}`);
});
