# Crosspost (Phase 1)
1. `cp .env.example .env` and fill it in.
2. `npm install && npx prisma migrate dev --name init && npm run dev`
3. Google redirect URI: `APP_URL/api/auth/callback/google`
4. Threads redirect URI: `APP_URL/api/accounts/callback/threads` (HTTPS; use a tunnel locally and open the app via the tunnel URL). Add yourself as a Threads tester.
5. Cron test: `curl -H "Authorization: Bearer $CRON_SECRET" APP_URL/api/cron/publish`

## Push to GitHub
Create an empty private repository, then run:

    git init
    git add .
    git commit -m "Phase 1: Threads publishing MVP"
    git branch -M main
    git remote add origin https://github.com/YOUR_USERNAME/crosspost.git
    git push -u origin main

Check the Actions tab for the build result. Commit `prisma/migrations` after your first migration.

## Production
Set every variable from `.env.example` in your host, then run `npx prisma migrate deploy` against the production database.
