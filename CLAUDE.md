# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Production site of Fundacja Obok Ciebie (fundacjaobokciebie.com), a Polish charity. Visitors browse fundraisers ("zbiórki"), donate through Stripe Payment Links, and see donations. Next.js 14 App Router, TypeScript, Tailwind, MongoDB via Mongoose.

UI copy, route names and many model fields are in Polish: zbiorka = fundraiser, wpłata = donation, cel = goal, opis = description, choroba = illness.

## Commands

```bash
npm run dev
npm run build
npm run lint
npx tsc --noEmit   # type check
```

There is no test suite. Both `package-lock.json` and `yarn.lock` are committed, so update both when changing dependencies.

## Environment variables

Read from `.env` (gitignored): `MONGODB_URI`, `STRIPE_LIVE_KEY`, `GITHUB_ID`, `GITHUB_SECRET`, `FORMSPREE_CONTACT_FORM_URL`, `FORMSPREE_NOWA_ZBIORKA_FORM_URL`, `FORMSPREE_WOLONTARIAT_FORM_URL`. NextAuth also uses its standard `NEXTAUTH_SECRET` / `NEXTAUTH_URL`.

## Architecture

### Donation flow

1. Each `Zbiorka` document stores a `paymentLinkUrl` (target of the "Wspieram" button) and a `paymentLinkId`. The site never creates checkout sessions itself.
2. Stripe sends `checkout.session.completed` to `app/api/donation/webhook/route.ts`. Custom field 0 is the donor name, field 1 the comment.
3. The handler creates a `Donation`, finds the `Zbiorka` by `paymentLinkId`, pushes the donation to it and increments the denormalised `totalDonated`. If no fundraiser matches, the donation is still saved.

The handler does not verify the Stripe signature or deduplicate by `stripeId`, so a retried event is counted twice.

Pages read donations from MongoDB, not Stripe. `lib/actions/stripe.actions.ts` and the functions at the bottom of `donation.actions.ts` (`testFunction`, `testTheDonationFromStripe`, `connectTheDonationsToTheZbiorka`) are leftovers from one-off imports. They write to the database, so don't call them casually.

### Data access

All database access goes through server actions in `lib/actions/`. Conventions:

- Read actions return `JSON.stringify(...)` strings and callers `JSON.parse` them. `getZbiorkaByPaymentLinkId` is the exception: it returns a live Mongoose document because the webhook calls `.save()` on it.
- Errors are caught and logged, and read actions then return `''`, which makes the caller's `JSON.parse` throw.
- The landing page (`force-dynamic`) and `/Zbiorki` (`revalidate = 0`) are deliberately dynamic, because `revalidatePath` in the actions did not refresh them.

### Data gotchas

- `amount` and `totalDonated` are in grosze; `totalGoal` is in złoty. Convert with `centsToValue` before comparing.
- `getZbiorki` selects public fundraisers with `isHidden: { $exists: false }`, so `isHidden: false` still hides a fundraiser from the listing.
- `href` is both the URL slug (`/Zbiorka/[href]`) and the image folder. Photos are committed as `public/images/zbiorki/<href>/1.jpg` … `N.jpg`, with N equal to `photosCount`; `1.jpg` is the card cover. Changing `href` means renaming the folder.

### Admin

`/admin` and `/admin/zbiorka/[href]` use NextAuth with GitHub. `middleware.ts` only requires a signed-in user. The actual admin check is a hard-coded email comparison in `app/(authenticated)/admin/page.tsx`; the edit page and the `updateZbiorkaById` action have no such check.

The edit form saves the whole loaded document back, including `totalDonated` and `donations`, so it can overwrite a donation that arrived while the form was open. New fundraisers, `photosCount` and the dates have to be set directly in MongoDB.

Import auth config from `app/api/auth/[[...nextauth]]/options.ts`. `lib/auth/index.ts` is an unused stub with no providers.

### Forms

Contact, new fundraiser and volunteering forms each consist of a component in `components/forms/`, a Zod schema in `lib/validations/` and a Formspree action in `lib/actions/formSpree.actions.ts`. Submissions go to Formspree only; "Nowa zbiórka" does not create a database record.

### UI

- Landing page sections live in `components/sections/`, and some (such as `Zbiorki`) are reused by standalone pages.
- Most static copy is in `constants/data.json`. Navbar links come from `constants/NavbarLinks.tsx`, not the `navbar` key in `data.json`.
- Headings use the local `snap` font from `app/fonts.ts`. Theme colours (`primary`, `myGray`, `myGray2`, `success`) are in `tailwind.config.ts`.
- `components/animations/` wraps Framer Motion as client components so server components can use it.
- `components/snowfall/` is a seasonal effect that is currently not mounted in the root layout.
- New public pages must be added to `app/sitemap.ts` by hand.
