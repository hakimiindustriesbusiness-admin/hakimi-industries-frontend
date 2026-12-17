# Hakimi Industries Frontend

Official Next.js frontend for **Hakimi Industries**, containing the public website and the admin application in one repository.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS v4
- react-icons
- Axios + TanStack Query
- React Hook Form + Zod

## Getting started

```bash
cp .env.example .env.local
npm install
npm run dev
```

Default URLs:

- Website: [http://localhost:3000](http://localhost:3000)
- API (separate repo): configure `NEXT_PUBLIC_API_BASE_URL` (default in `.env.example`: `http://localhost:5173`; run frontend on another port, e.g. `3001`)

### Backend CORS

Add the frontend origin to backend `CORS_ORIGINS` (comma-separated). Example:

```env
CORS_ORIGINS=http://localhost:3001
NEXT_PUBLIC_APP_URL=http://localhost:3001
```

Run the frontend on that port:

```bash
npm run dev -- -p 3001
```

## Brand assets

Official logo path: `public/brand/hakimi-industries-logo.png`

Theme presets: `src/config/appearance/presets/hakimi-default.ts`

## Admin routes

| Route                                    | Purpose                             |
| ---------------------------------------- | ----------------------------------- |
| `/admin/login`                           | Sign in                             |
| `/admin/change-password`                 | Mandatory temporary password change |
| `/admin/overview`                        | Dashboard overview                  |
| `/admin/people-access/users`             | User Directory                      |
| `/admin/people-access/my-profile`        | My Profile                          |
| `/admin/people-access/roles-permissions` | Roles & Permissions                 |

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run typecheck
```
