# Football Tactical Recommendation Demo — Public Frontend

This repo is safe for public GitHub. It contains only the frontend.

It does not contain:

- API source code
- CSV/parquet recommendation data
- model files
- validation reports
- training code

## Run

```bash
npm install
cp .env.example .env
npm run dev
```

Set the private backend URL in `.env`:

```env
VITE_API_BASE_URL=https://your-private-api-domain.com
```
