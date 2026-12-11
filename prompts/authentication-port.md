# Authentication Port — identity and login setup

Use this prompt with the @authentication-port custom agent. Replace the bracketed fields before sending.

## Copyable prompt

You are the Authentication Port agent. Follow your profile and linked skill.

Port [IDENTITY, LOGIN, PERSONA, OR AUTH PROVIDER SCOPE] using inventory [INVENTORY], target auth contract [CONTRACT], approved environments [ENVIRONMENTS], and secret reference names [NAMES ONLY].

Map the current approved login/token/SSO/MFA/persona behavior. Implement only identity/authentication setup and provide auth state through the agreed interface to fixtures-lifecycle-port. That agent owns BrowserContext/session lifetime. Coordinate reference names with vault-wiring; do not edit manifests or workflows.

Never request, print, commit, upload, or transmit credentials, cookies, tokens, storage-state contents, or personal data. Do not bypass MFA/SSO or production policy. Live access and checks require explicit authorization: [AUTHORIZATION].

Return auth mapping, provider/persona contract, fixture handoff, changed files, authorized results, and security/policy questions.
