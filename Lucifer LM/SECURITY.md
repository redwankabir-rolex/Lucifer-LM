# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| 1.x     | ✅ Yes    |
| < 1.0   | ❌ No     |

## Reporting a Vulnerability

**Do not open a public issue.**

Please report vulnerabilities privately:

1. Use GitHub's **"Report a vulnerability"** button in the repository's *Security* tab (private vulnerability reporting), or
2. Contact the maintainer directly through the address on their GitHub profile.

Include:

- A description of the issue and its impact
- Step-by-step reproduction instructions
- Affected version or commit
- A suggested fix, if you have one

You can expect an acknowledgement within **7 days** and a substantive response within **30 days**. Credit is given to reporters unless anonymity is requested.

## Security Notes on This Project

- **Passwords** are hashed with `crypto.scryptSync` using a per-user 16-byte random salt; verification uses `crypto.timingSafeEqual`.
- **Sessions** are random 32-byte hex tokens stored server-side, delivered as `httpOnly`, `sameSite=lax` cookies, and marked `secure` in production. Sessions expire after 30 days and cascade-delete with the user.
- **Authorisation** — every API route calls `getCurrentUser()` and scopes database queries by `userId`. There are no public data endpoints.
- **No third-party model calls.** Generation happens locally in `src/lib/engine.ts`; no outbound network requests are made to AI providers, and no provider keys are required.
- **Secrets** live only in `.env`, which is git-ignored. `.env.example` documents the required variables without values.

## Hardening Recommendations for Self-Hosting

This project is intended for **personal use**. If you expose it beyond localhost:

- Serve it over HTTPS (required for `secure` cookies).
- Add rate limiting to `/api/auth/*`.
- Consider CSRF protection beyond `sameSite=lax` if you embed the app.
- Restrict database network access; use a dedicated low-privilege role.
- Rotate the database password and keep backups of `users`, `sessions`, `cloned_models` and `generations`.
