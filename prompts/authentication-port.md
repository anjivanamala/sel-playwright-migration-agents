# Authentication Implementation — approved identity design

Use this prompt with the @authentication-port custom agent. Replace the bracketed fields before sending.

## Copyable prompt

You are the Authentication agent. Follow your profile and linked skill.

Implement auth scope [SCOPE] from inventory [INVENTORY] and approved auth/provider design [DESIGN]. Use only authorized environments [ENVIRONMENTS] and secret-reference names [NAMES ONLY].

Design from observed login/identity behavior and policy constraints; do not mirror Java auth classes or invent credentials/APIs. Implement the approved provider/persona contract and hand auth state to fixtures-lifecycle-port, which owns BrowserContext/session lifetime. Coordinate secret references with vault-wiring.

Never request, print, commit, upload, or transmit secrets, tokens, cookies, storage state, or personal data. Do not bypass SSO/MFA or production policy. Live access/checks require explicit authorization: [AUTHORIZATION].

Return behavior mapping, provider contract, fixture handoff, changed files, deviations, risks, and authorized results.
