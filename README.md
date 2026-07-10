Simple budget:

Create your own budget in a simple way
Note: this is the UI/Ux portion in react for simple-budget: https://github.com/voidreamer/simple_budget

<img width="1289" height="724" alt="image" src="https://github.com/user-attachments/assets/63c9797c-8a8a-4150-aba8-e0bc95af7fe0" />

## Deployment

Deploys to **Cloudflare Pages** on every push to `main` (GitHub Actions builds
the Vite bundle and runs `wrangler pages deploy`). The backend API runs on the
Oracle Cloud VM behind a Cloudflare Tunnel — see
[simple_budget/docs/ORACLE_DEPLOYMENT.md](https://github.com/voidreamer/simple_budget/blob/main/docs/ORACLE_DEPLOYMENT.md).

Build-time env vars (GitHub Actions secrets, baked into the bundle):

- `VITE_API_BASE_URL` — the backend base URL **including the `/api` suffix**,
  e.g. `https://budget-api.<your-domain>/api`
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` — Supabase auth project

Also needed: `CLOUDFLARE_API_TOKEN` secret (Pages: Edit) and the
`CLOUDFLARE_ACCOUNT_ID` variable. The old S3 + CloudFront deploy is kept in
the workflow but disabled (repo variable `DEPLOY_AWS` unset).

Local dev: `npm install && npm run dev` (expects the API on
`http://localhost:8001/api` unless `VITE_API_BASE_URL` is set).
