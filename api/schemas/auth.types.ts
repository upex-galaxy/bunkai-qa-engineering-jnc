import type { components, paths } from '@openapi';

type SigninPath = paths['/api/v1/auth/signin']['post'];

export type LoginPayload = components['schemas']['SigninBody'];
export type TokenResponse = SigninPath['responses']['200']['content']['application/json'];
export type AuthErrorResponse = components['schemas']['ErrorEnvelope'];
export type UserInfoResponse = components['schemas']['MeResponse'];
