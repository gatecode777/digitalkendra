# SuperfastDigitalKendra

Next.js (Pages Router). No database.

    npm install
    npm run dev      # http://localhost:3000

## Your details
Edit `config/site.js` for name, phone, WhatsApp, email, plans and services.
Save your QR image as `public/qr.png`. It is committed to the repository, so the deployed site shows it.

Set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `.env` for the admin login (see `.env.example`).

## Not working yet
- Login and registration do not save anything.
- Payments are not verified automatically.

## Deploy on Vercel

1. Import this repository in Vercel.
2. Add the environment variables `MONGODB_URI`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`.
3. In MongoDB Atlas, allow Vercel to connect (Network Access).
4. Deploy, then set `url` in `config/site.js` to the live address and push again.
