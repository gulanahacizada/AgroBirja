# AgroBirja

**AgroBirja** is an initiative focused on establishing Azerbaijan's first agricultural commodity exchange. The platform aims to create a transparent and competitive digital marketplace connecting farmers, agricultural producers, and buyers.

🌐 **Live Website:** [https://agrobirja.az/](https://agrobirja.az/)

## Project Overview

The platform is designed to digitalize agricultural trade processes and facilitate structured market relationships between agricultural producers and buyers.

## My Contribution

- Frontend development and implementation of user interfaces.
- Development of reusable React components.
- Integration with backend APIs.
- Implementation of responsive layouts and interactive features.
- Working with application state and data management.

## Technologies

- React 19
- TypeScript
- Vite
- React Router
- Axios

## Installation

```bash
npm install
cp .env.example .env
```

Update `VITE_API_URL` in the `.env` file if necessary.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server at `http://localhost:3000` |
| `npm run build` | Creates a production build in the `dist/` directory |
| `npm run preview` | Previews the production build |
| `npm run typecheck` | Runs TypeScript type checking |

## Configuration

- `VITE_API_URL`: Backend API URL. Defaults to `https://api.agrobirja.az/api/` if not specified.

## Project Structure

- `src/api` – Axios instance and API configuration
- `src/contexts` – Application contexts (Auth, Account, File, Information, etc.)
- `src/hooks/useApi.ts` – Reusable API request hook
- `src/pages` – Application pages
- `src/components` – Reusable UI components
- `src/mockData` – Mock data and translations for sections not yet connected to the API

## Deployment

The application uses React Router. The web server must redirect unknown routes (such as `/birja` and `/news/5`) to `index.html` to support client-side routing.

Supported deployment configurations:

- IIS – `public/web.config`
- Apache – `public/.htaccess`
- Nginx – `deploy/nginx.conf`
- Netlify / Cloudflare Pages – `public/_redirects`
- Vercel – `vercel.json`