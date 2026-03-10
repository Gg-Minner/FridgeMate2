# Deploy FridgeMate to the internet (Vercel + InstantDB)

Your app uses **InstantDB** for the database (already in the cloud). To put the **website** online, deploy the Next.js app to Vercel and point it at your InstantDB app.

---

## 1. Log in to Vercel (one-time)

In your project folder, run:

```bash
npx vercel login
```

A browser window will open. Sign in with GitHub (or email). After that, you can deploy from the terminal.

---

## 2. Add environment variables in Vercel

Your deployed app needs the same env vars as local. **Do this before or right after the first deploy.**

1. Go to [vercel.com](https://vercel.com) → your **FridgeMate** project (it will exist after step 3).
2. **Settings** → **Environment Variables**.
3. Add these (use your real values from `.env.local` or [InstantDB dashboard](https://instantdb.com/dash)):

| Name | Where to get it | Required |
|------|------------------|----------|
| `NEXT_PUBLIC_INSTANT_APP_ID` | InstantDB dashboard → your app | Yes |
| `INSTANT_APP_ADMIN_TOKEN` | InstantDB dashboard → your app | Yes (for auth) |
| `TWILIO_ACCOUNT_SID` | [Twilio Console](https://console.twilio.com) | If using phone magic code |
| `TWILIO_AUTH_TOKEN` | Twilio Console | If using phone magic code |
| `TWILIO_PHONE_NUMBER` | Twilio Console | If using phone magic code |

4. **Redeploy** after adding/changing variables: **Deployments** → ⋮ on latest deployment → **Redeploy**.

---

## 3. Deploy

From the project folder:

```bash
npm run deploy
```

Or:

```bash
npx vercel --prod
```

The first time, Vercel will ask to link the project (confirm with Enter). It will build and deploy, then print your live URL (e.g. `https://fridgemate-xxx.vercel.app`).

---

## Summary

- **InstantDB** = your database (no extra “upload”; same app ID in production).
- **Vercel** = hosts the Next.js site; set env vars there and run `npm run deploy` after `npx vercel login`.
