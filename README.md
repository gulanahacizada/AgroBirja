# Agro Birja

Kənd təsərrüfatı məhsullarının ticarət və informasiya platformasının frontend hissəsi.

**Texnologiyalar:** React 19, TypeScript, Vite, React Router, Axios.

## Quraşdırma

```bash
npm install
cp .env.example .env   # lazım olduqda VITE_API_URL dəyərini dəyişin
```

## Əmrlər

| Əmr | Təsvir |
|---|---|
| `npm run dev` | Development server: http://localhost:3000 |
| `npm run build` | Production build (`dist/` qovluğuna) |
| `npm run preview` | Build olunmuş versiyanı yoxlamaq |
| `npm run typecheck` | TypeScript tip yoxlaması |

## Konfiqurasiya

- `VITE_API_URL`: backend API ünvanı. Təyin edilməyibsə `https://api.agrobirja.az/api/` istifadə olunur.

## Struktur

- `src/api`: axios instance (token, dil başlığı, 401 idarəsi)
- `src/contexts`: API modulları üzrə context-lər (Auth, Account, File, Information və s.)
- `src/hooks/useApi.ts`: ümumi sorğu hook-u
- `src/pages`, `src/components`: səhifələr və komponentlər
- `src/mockData`: hələ API-yə bağlanmamış bölmələr üçün test məlumatları və tərcümələr (i18n)

## Yerləşdirmə (deploy)

Sayt React Router ilə işləyir, ona görə server mövcud olmayan bütün yolları (`/birja`, `/news/5` və s.) `index.html`-ə yönləndirməlidir. Əks halda səhifə yeniləndikdə 404 alınır.

| Server | Fayl |
|---|---|
| IIS (Windows) | `public/web.config` → build zamanı `dist/`-ə köçür (IIS **URL Rewrite** modulu quraşdırılmalıdır) |
| Apache | `public/.htaccess` → `dist/`-ə köçür (`mod_rewrite` aktiv, `AllowOverride All` olmalıdır) |
| Nginx | `deploy/nginx.conf` — nümunə; əsas sətir: `try_files $uri $uri/ /index.html;` |
| Netlify / Cloudflare Pages | `public/_redirects` |
| Vercel | `vercel.json` |
