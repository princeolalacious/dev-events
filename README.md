This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Copy `.env.example` to `.env.local` and set `MONGODB_URI`. Event image uploads also
require a Cloudinary URL. `NEXT_PUBLIC_BASE_URL` should point to this app.

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Events and data

- `/events` lists upcoming events submitted to DevEvent and technology
  conferences synced from the community-maintained
  [Confs.tech conference-data repository](https://github.com/tech-conferences/conference-data).
- `/create-event` submits an event to the MongoDB `Event` collection. Its image
  is uploaded to Cloudinary; the resulting image URL and the event details are
  stored in MongoDB. A registration URL is optional and sends attendees to the
  organizer's registration page.
- Imported conferences are stored separately in the MongoDB `Conference`
  collection. Each record keeps the provider URL, dates, place or online status,
  topics, and last sync time. A unique source ID makes later syncs update
  existing records instead of inserting duplicates. Manual events are not
  modified by conference imports.
- The sync endpoint fetches the current year and next two years from the
  Confs.tech GitHub data repository, normalizes and deduplicates entries, then
  upserts them. It is protected by `EVENT_SYNC_SECRET`.

To enable the daily GitHub Actions sync, configure the repository secrets
`SITE_URL` (the deployed app's origin) and `EVENT_SYNC_SECRET` (the same value
as the app's environment variable). You can also run the workflow manually.
For local development, set `EVENT_SYNC_SECRET` in `.env.local` and send an
authenticated `POST` to `/api/events/sync`, for example:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/events/sync `
  -Headers @{ Authorization = "Bearer <EVENT_SYNC_SECRET>" }
```

Confs.tech supplies conference listings, not every meetup, and its records link
to the official event site. Confirm schedules and registration with organizers.
Attendee registration is handled by those organizer links; DevEvent does not
collect or persist attendee bookings.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
