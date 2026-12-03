## SikshaLive Pull Request

### Description
<!-- Summarize the changes and link any related issue (Closes #...) -->

### Security & Architecture Checklist
- [ ] **No secrets or PII** committed (`.env*`, keys, tokens, DB URLs excluded)
- [ ] **Strict RBAC isolation** maintained (`/admin/*` guarded, no private data exposed on public endpoints)
- [ ] **Input & URL/Upload safety** enforced (Zod validation, `isSafeExternalUrl`, `validateMagicBytes` where applicable)
- [ ] **Design system** preserved (`#084036` Forest Teal, `#8EF3B8` Mint, `#F3F2E7` Warm Cream, `#FAFBF8` Ivory)
- [ ] **Prisma dual-schema sync** updated in both `prisma/schema.prisma` and `prisma/postgresql/` if models changed
- [ ] `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `npm test` pass locally
