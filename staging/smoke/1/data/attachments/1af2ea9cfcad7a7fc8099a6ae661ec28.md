# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: setup/ui-auth.setup.ts >> UI Setup: authenticate via UI
- Location: tests/setup/ui-auth.setup.ts:12:1

# Error details

```
Error: Test user for TEST_ENV=staging is not set: STAGING_USER_EMAIL, STAGING_USER_PASSWORD (declared in config/variables.ts, values in .env). No login in your app? Remove the ui-setup / api-setup projects from playwright.config.ts.
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e2]:
    - banner [ref=e3]:
      - generic [ref=e5]:
        - link "UPEX Obi Wan" [ref=e6] [cursor=pointer]:
          - /url: /
          - generic [ref=e7]: UPEX
          - generic [ref=e8]: Obi Wan
        - navigation "Primary" [ref=e9]:
          - link "Exercises" [ref=e10] [cursor=pointer]:
            - /url: /#components-section
          - link "QA" [ref=e15] [cursor=pointer]:
            - /url: /qa
          - link "Guide" [ref=e20] [cursor=pointer]:
            - /url: /guide
          - link "API Docs" [ref=e24] [cursor=pointer]:
            - /url: /api/docs
          - button "Switch to light mode" [ref=e29] [cursor=pointer]
          - link "Login" [ref=e30] [cursor=pointer]:
            - /url: /login
          - link "Register" [ref=e35] [cursor=pointer]:
            - /url: /register
    - main [ref=e37]:
      - generic [ref=e38]:
        - generic [ref=e39]:
          - generic [ref=e40]:
            - generic [ref=e41]: Instant private practice board
            - paragraph [ref=e45]: Creates an isolated disposable account in one click so your tasks never collide with other testers.
          - button "Try a private board" [ref=e46] [cursor=pointer]
          - paragraph [ref=e47]:
            - text: Signing out closes access to this temporary board. Use
            - link "Register" [ref=e48] [cursor=pointer]:
              - /url: /register
            - text: for an account you plan to revisit.
        - generic [ref=e49]:
          - generic [ref=e50]:
            - generic [ref=e51]: Sign in to your board
            - generic [ref=e52]: Use your UPEX Obi Wan account credentials
          - generic [ref=e53]:
            - generic [ref=e54]:
              - generic [ref=e55]:
                - text: Email
                - textbox "Email" [ref=e56]:
                  - /placeholder: [redacted]
              - generic [ref=e57]:
                - text: Password
                - textbox "Password" [ref=e58]:
                  - /placeholder: [redacted]
            - generic [ref=e59]:
              - button "Sign in" [ref=e60] [cursor=pointer]
              - paragraph [ref=e61]:
                - text: Don't have an account?
                - link "Create one" [ref=e62] [cursor=pointer]:
                  - /url: /register
    - contentinfo [ref=e63]:
      - generic [ref=e64]:
        - paragraph [ref=e66]: Experimenta el futuro de QA con nuestro revolucionario espacio de trabajo Galaxy
        - generic [ref=e67]:
          - link "Web Oficial" [ref=e68] [cursor=pointer]:
            - /url: https://www.upexgalaxy.com
          - link "Github" [ref=e76] [cursor=pointer]:
            - /url: https://github.com/upex-galaxy
          - link "Comunidad" [ref=e84] [cursor=pointer]:
            - /url: https://upexgalaxy.slack.com
        - generic [ref=e91]: © 2026 UPEX Quality LLC. | Todos los Derechos Reservados
  - region "Notifications (F8)":
    - list
  - alert [ref=e92]
```

# Test source

```ts
  45  | // Nothing validates these up front: not the installer, not the doctor, not the
  46  | // env schema, not `test:env:check`. The framework has no opinion on whether
  47  | // your app has a login. The one consumer that needs a value is `config.testUser`
  48  | // below, which throws a NAMED error the moment something reads it while the
  49  | // pair for the active environment is empty. The two auth setups in
  50  | // `tests/setup/` read it at t=0, so a missing credential is the first line of
  51  | // the run instead of an app-side login failure.
  52  | // ============================================
  53  | 
  54  | const {
  55  |   LOCAL_USER_EMAIL, // Used when TEST_ENV=local
  56  |   LOCAL_USER_PASSWORD, // Used when TEST_ENV=local
  57  |   STAGING_USER_EMAIL, // Used when TEST_ENV=staging
  58  |   STAGING_USER_PASSWORD, // Used when TEST_ENV=staging
  59  | } = process.env;
  60  | 
  61  | const userCredentialsMap: [redacted] { email: string, password: [redacted] }> = {
  62  |   local: {
  63  |     email: LOCAL_USER_EMAIL ?? '',
  64  |     password: [redacted] ?? '',
  65  |   },
  66  |   staging: {
  67  |     email: STAGING_USER_EMAIL ?? '',
  68  |     password: [redacted] ?? '',
  69  |   },
  70  | };
  71  | 
  72  | /**
  73  |  * The names `.env` uses for each environment's pair, for the error message
  74  |  * only. Keep in step with the destructuring above when you rename them.
  75  |  */
  76  | const userCredentialVarNames: [redacted] { email: string, password: [redacted] }> = {
  77  |   local: { email: 'LOCAL_USER_EMAIL', password: '[redacted]' },
  78  |   staging: { email: 'STAGING_USER_EMAIL', password: '[redacted]' },
  79  | };
  80  | 
  81  | // ============================================
  82  | // Environment Detection
  83  | // ============================================
  84  | 
  85  | export const env = {
  86  |   ...CORE_ENV,
  87  |   current: CORE_ENV.current as Environment,
  88  |   isLocal: CORE_ENV.current === 'local',
  89  |   isStaging: CORE_ENV.current === 'staging',
  90  | } as const;
  91  | 
  92  | // ============================================
  93  | // ENV DATA Mapping (hardcoded - not secrets because these are not sensitive data like credentials)
  94  | // ============================================
  95  | 
  96  | const { STAGING_BASE_URL, STAGING_API_URL } = process.env;
  97  | 
  98  | const envDataMap: Record<
  99  |   Environment,
  100 |   { base: string, api: string, user: { email: string, password: [redacted] } }
  101 | > = {
  102 |   local: {
  103 |     base: 'http://localhost:3000',
  104 |     api: 'http://localhost:3000/api',
  105 |     user: userCredentialsMap.local,
  106 |   },
  107 |   staging: {
  108 |     base: STAGING_BASE_URL || 'https://dojo.upexgalaxy.com',
  109 |     api: STAGING_API_URL || 'https://dojo.upexgalaxy.com/api',
  110 |     user: userCredentialsMap.staging,
  111 |   },
  112 | };
  113 | // The point of use for TEST_ENV. A value this file does not declare used to
  114 | // crash on `undefined.base` a few lines down; now it says which variable, which
  115 | // value, and which names this project accepts.
  116 | function resolveEnvData(): (typeof envDataMap)[Environment] {
  117 |   const data: (typeof envDataMap)[Environment] | undefined = envDataMap[env.current];
  118 |   if (data === undefined) {
  119 |     throw new Error(
  120 |       `TEST_ENV=${String(env.current)} names an environment this project does not declare. `
  121 |       + `Valid values (config/variables.ts envDataMap): ${Object.keys(envDataMap).join(', ')}. `
  122 |       + 'Add the environment there (and to the Environment type) or fix TEST_ENV in .env.',
  123 |     );
  124 |   }
  125 |   return data;
  126 | }
  127 | const envData = resolveEnvData();
  128 | 
  129 | /**
  130 |  * The active environment's test user, read at the point of use.
  131 |  *
  132 |  * Throws a NAMED error when either half is empty, so an unset credential fails
  133 |  * on the first read (the `ui-setup` / `api-setup` projects, or `bun run
  134 |  * api:login`) with the variable names, instead of surfacing later as a login
  135 |  * rejected by the app under test. A project whose app has no login never reads
  136 |  * this and never sees the error: remove the setup projects from
  137 |  * `playwright.config.ts` and `testUser` is simply never touched.
  138 |  */
  139 | function readTestUser(): { email: string, password: [redacted] } {
  140 |   const user = envData.user;
  141 |   if (user.email !== '' && user.password !== '') { return user; }
  142 |   const names = userCredentialVarNames[env.current];
  143 |   const missing = [user.email === '' ? names.email : null, user.password === '' ? names.password : null]
  144 |     .filter((n): n is string => n !== null);
> 145 |   throw new Error(
      |             ^ Error: Test user for TEST_ENV=staging is not set: STAGING_USER_EMAIL, STAGING_USER_PASSWORD (declared in config/variables.ts, values in .env). No login in your app? Remove the ui-setup / api-setup projects from playwright.config.ts.
  146 |     `Test user for TEST_ENV=${env.current} is not set: ${missing.join(', ')} `
  147 |     + '(declared in config/variables.ts, values in .env). '
  148 |     + 'No login in your app? Remove the ui-setup / api-setup projects from playwright.config.ts.',
  149 |   );
  150 | }
  151 | 
  152 | // ============================================
  153 | // Main Configuration Object
  154 | // ============================================
  155 | 
  156 | export const config = {
  157 |   // URLs - selected by TEST_ENV from urlMap
  158 |   baseUrl: envData.base,
  159 |   apiUrl: envData.api,
  160 | 
  161 |   // Authentication config (UPEX Dojo endpoints - relative to apiUrl)
  162 |   auth: {
  163 |     loginEndpoint: '/auth/login',
  164 |     tokenEndpoint: '[redacted]', // Endpoint to intercept for token (used by page.waitForResponse)
  165 |     meEndpoint: '/auth/me',
  166 |     tokenLifetimeSeconds: [redacted] // 24 hours (1 day)
  167 |     // Storage paths for authenticated sessions
  168 |     storageStatePath: '.auth/user.json',
  169 |     apiStatePath: '.auth/api-state.json',
  170 |   },
  171 | 
  172 |   // Test User (configure in .env). A getter: validated on first read, by name.
  173 |   get testUser(): { email: string, password: [redacted] } {
  174 |     return readTestUser();
  175 |   },
  176 | 
  177 |   // TMS / Browser / Reporting — synced (config/variables.core.ts)
  178 |   tms: TMS_CONFIG,
  179 |   browser: BROWSER_CONFIG,
  180 |   reporting: REPORTING_CONFIG,
  181 | } as const;
  182 | 
```