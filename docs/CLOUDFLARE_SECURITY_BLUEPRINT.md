# Cloudflare Edge Security Blueprint & Production Hardening

This document outlines the defense-in-depth architecture implemented for **SikshaLive**, specifically eliminating unauthorized access to `/admin`, shielding API endpoints, and protecting the platform against automated threats, DDoS, and credential brute-force attacks.

---

## 1. Threat Analysis: Can Anyone Access `/admin`?

### Possibilities & Vectors Evaluated:

| Attack Vector | Risk Description | SikshaLive Edge & Application Defense | Status |
| :--- | :--- | :--- | :--- |
| **Direct URL Navigation** | Visiting `https://domain.com/admin` directly in browser. | **Dual-Layer Gate**: Edge Middleware (`src/middleware.ts`) checks signed HS256 JWT cookie. If absent or invalid, redirects immediately to `/login`. If logged in as `STUDENT`, bounces to `/dashboard?error=unauthorized_admin_access`. Server Component layout (`src/app/(admin)/layout.tsx`) independently validates `session.role === 'ADMIN'`. | **Airtight (Blocked)** |
| **Direct API Exploitation** | Sending curl/scripts to `/api/admin/*` (courses, stats, students). | Edge Middleware intercepts `/api/admin/*` and returns `401 Unauthorized` / `403 Forbidden` JSON before reaching backend logic. Backend handlers also run `await requireAdmin()`. | **Airtight (Blocked)** |
| **Brute-Force & Credential Stuffing** | Rapid automated password guessing on `/api/auth/login`. | **Sliding Window Rate Limiter** (`src/lib/rate-limiter.ts`) limits attempts to 10 requests per 60s per IP (with Cloudflare `CF-Connecting-IP` priority), returning HTTP 429 + `Retry-After`. | **Airtight (Blocked)** |
| **User Enumeration via Timing** | Measuring response times to discover valid admin emails. | Constant-time execution: `src/app/api/auth/login/route.ts` runs dummy bcrypt compare against fixed hash when account is not found, equalizing response latency (~150ms). | **Airtight (Blocked)** |
| **Clickjacking** | Framing `/admin` in a malicious hidden iframe. | `X-Frame-Options: DENY` and CSP `frame-ancestors 'none'` prevent any external iframe embedding. | **Airtight (Blocked)** |
| **Origin IP Bypass** | Attacker scans IP space, finds raw hosting IP, bypasses Cloudflare. | Authenticated Origin Pulls (AOP) + firewall rules allow only Cloudflare edge proxy IPs. | **Airtight (Blocked)** |

---

## 2. Cloudflare Zero Trust (Cloudflare Access) for `/admin`

The highest tier of enterprise security for `/admin` is **Cloudflare Access (Zero Trust)**.

### Architecture:
```
[User Browser]
      │
      ▼
[Cloudflare Edge Network]
      │
      ├─► Visiting /admin or /api/admin/*?
      │     ├─► [Cloudflare Access Gate]
      │     │     ├─ Identity Verification (Google Workspace / GitHub / Email OTP)
      │     │     ├─ Device Posture / IP Allowlist
      │     │     └─ If Denied: 403 Access Denied (Origin server NEVER contacted)
      │     └─► If Approved: Forwards to SikshaLive Origin
      ▼
[SikshaLive Next.js Server]
      ├─ Edge Middleware (Verifies JWT Role = ADMIN)
      └─ Serves Admin Studio
```

### Setup Instructions in Cloudflare Zero Trust Dashboard:
1. Navigate to **Cloudflare Zero Trust** -> **Access** -> **Applications**.
2. Click **Add an Application** -> Select **Self-hosted**.
3. **Application Configuration**:
   - **Application Name**: `SikshaLive Admin Studio Shield`
   - **Session Duration**: `24 hours`
   - **Application Domain**: `yourdomain.com/admin*` (and secondary: `yourdomain.com/api/admin*`)
4. **Policy Configuration**:
   - **Policy Name**: `Admin Team Only`
   - **Action**: `Allow`
   - **Include Rule**: `Emails ending in @sikshalive.online` OR specific email `admin@sikshalive.online`.
   - **Require Multi-Factor Authentication (MFA)**: Enabled (via One-Time PIN or Security Key).
5. **Result**: Anyone on the public internet visiting `/admin` is presented with Cloudflare's corporate login screen. Zero malicious traffic or automated scanners ever reach your Next.js server.

---

## 3. Cloudflare WAF (Web Application Firewall) Rules

In the Cloudflare Dashboard under **Security** -> **WAF** -> **Custom Rules**, configure the following:

### Rule 1: Shield Admin Path
- **Rule Name**: `Block Unauthorized Countries / Unknown IPs on Admin`
- **Expression**:
  ```text
  (http.request.uri.path contains "/admin" and not ip.src in {your_office_ip your_home_ip})
  ```
- **Action**: `Managed Challenge` (or `Block` if fixed IP).

### Rule 2: Rate Limit Authentication Endpoints
Under **Security** -> **WAF** -> **Rate Limiting Rules**:
- **Rule Name**: `Auth Endpoints Brute-Force Shield`
- **Expression**:
  ```text
  (http.request.uri.path eq "/api/auth/login" or http.request.uri.path eq "/api/auth/register") and http.request.method eq "POST"
  ```
- **Rate Limit Criteria**:
  - **Requests**: `5 requests`
  - **Period**: `10 seconds`
  - **Action**: `Block for 15 minutes`

### Rule 3: Bad Bot & Automated Scanner Mitigation
- Enable **Bot Fight Mode** or **Super Bot Fight Mode** under **Security** -> **Bots**.
- Action for Definitely Automated: `Managed Challenge`.

---

## 4. Cloudflare SSL/TLS & Edge Performance

1. **SSL/TLS Encryption Mode**: Set to **Full (Strict)**.
   - Requires a valid certificate on your origin (e.g., Let's Encrypt or Cloudflare Origin CA certificate).
2. **Always Use HTTPS**: Enabled (301 redirect HTTP -> HTTPS).
3. **HTTP Strict Transport Security (HSTS)**:
   - Max-Age: `12 months (31536000 seconds)`
   - Include subdomains: `Enabled`
   - Preload: `Enabled`
4. **Minimum TLS Version**: `TLS 1.2` (or `TLS 1.3` only).
5. **Authenticated Origin Pulls (AOP)**:
   - Enable AOP so that the origin web server (e.g. Nginx or Caddy) checks Cloudflare's client TLS certificate before answering requests. This guarantees that requests cannot bypass Cloudflare.

---

## 5. Security Header Verification Checklist

All responses generated by SikshaLive include the following hardened headers:

```http
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), browsing-topics=()
Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'; form-action 'self';
X-DNS-Prefetch-Control: on
```
