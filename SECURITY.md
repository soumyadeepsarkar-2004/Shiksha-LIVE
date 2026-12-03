# Security Policy

SikshaLive takes platform security and learner privacy seriously. Although our source code is open source, our hosted deployment runs with isolated credentials, branch protection, and secret scanning.

## Supported Versions

Only the latest release on the `main` branch receives security updates.

| Version / Branch | Supported |
| :--- | :--- |
| `main` (latest) | :white_check_mark: Yes |
| Older commits / forks | :x: No |

## Reporting a Vulnerability (Private Disclosure)

**Please do NOT open a public GitHub issue for security vulnerabilities.**

Instead, report vulnerabilities privately through **GitHub Security Advisories**:
1. Visit the **Security** tab on [github.com/soumyadeepsarkar-2004/Shiksha-LIVE/security/advisories](https://github.com/soumyadeepsarkar-2004/Shiksha-LIVE/security/advisories).
2. Click **"Report a vulnerability"** to open a private maintainer-only thread.

Include:
- Affected route, file, or component
- Clear reproduction steps or proof-of-concept (against a local clone only)
- Potential security impact (e.g., auth bypass, IDOR, SSRF, XSS, payment manipulation)

You will receive an acknowledgment within **48 hours** and a remediation timeline once verified.

## Safe Testing Rules

- Perform all security research against a **local clone** (`DATABASE_URL="file:./dev.db"`).
- Do **not** run automated scanners, brute-force attacks, or stress tests against the hosted production site (`siksha-live.vercel.app`) or third-party payment/OAuth providers.
- Never submit PRs containing real API keys, tokens, database URLs, or personal PII.
