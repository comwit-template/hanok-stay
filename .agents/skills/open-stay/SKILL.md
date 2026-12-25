---
name: open-stay
description: Turn the sample hanok stay site into the owner's own booking site. Fits the name, logo, colors, copy, rooms, weekday prices, contact details, tab titles and share image to the business, connects database and storage, copies the rooms, prices, booking questions, stay details and photos into them, prepares the admin and switches the site to live data. Use when the user sends the setup message with their business details, asks to fit the site to their stay, connect a database or storage ("DB 연동해줘"), receive real bookings, edit rooms, prices or photos in the admin, or asks why the admin does not open or a booking was not received.
---

# Open the stay

The tables, migrations and admin already exist; only the database and storage are
not connected. What visitors see now is a sample from `src/lib/sample-stay`, and
booking requests stay in their own browser. This skill makes that sample the owner's
stay, then moves it into the database so the owner edits it in the admin.

Run it from start to finish.

- The setup message with business details, or "우리 숙소에 맞게 바꿔 줘": fit the site first
  (steps 1 to 3), then connect.
- "DB 연동해줘" or "스토리지 연동해줘" alone: start at step 4 with the sample as it is.
  Copying needs both resources, so say in one sentence that you will connect both.

## Check what is already done

Run only the missing steps. Never print environment values.

| Step | Done when |
| --- | --- |
| Database, storage | `list_cloud_resources` shows both `ready`, and `.env` has `DATABASE_URL` and `COMWIT_STORAGE_PUBLIC_BASE_URL` |
| Tables and sample | `pnpm seed:stay` succeeds and reports 0 new items (safe to rerun) |
| Admin account | The owner can sign in |
| Live | `list_envs` has `NEXT_PUBLIC_SITE_MODE` and the last deployment is newer |

## Steps

1. **Check what was given.** Read the message, any attached files and
   `src/lib/sample-stay/items.ts`. Note what is filled in, what is blank and what still
   says 에이브 or a placeholder. If the site is already live, change it in the admin
   instead of the sample files and skip to what is missing.
2. **Ask for the blanks once.** One message with everything you still need: the blank
   lines, check-in and check-out times, each room's size and extra-person price, refund
   rule, bank account, map link, owner, business number and lodging number, a logo and
   photos if they have any, and the admin email and password (step 9). Do not ask again
   for what was given. If the owner says to decide or leaves something open, keep the
   sample there and list it at the end. Keep working on what is already known.
3. **Fit the site to the stay.** Change every place in the table below, then open the
   home, `/rooms`, one room, `/reserve`, `/around` and `/location` at 1440px and 390px.
   `grep -rn "에이브" src docs/brand README.md` must find nothing.
4. **Say what will happen.** A database and a public file storage will be created, the
   site copied in, and switched to the real one at the end. The setup message or a request
   to connect is the approval for the remaining steps, migration included: go on without
   asking again. When you are the one suggesting it, wait for a yes.
5. **Connect.** Call `setup_database`, then `setup_storage` with `"public": true`, and run
   every returned `nextSteps`. Keep the existing schema, `src/server/db/index.ts`,
   `src/server/storage/index.ts` and `src/lib/image.ts`; do not install a generic
   scaffold over them.
6. **Create the tables.** Summarize `migrations/`, then run `pnpm drizzle-kit migrate`.
   If the database already holds other tables, stop and ask.
7. **Copy the stay.** Run `pnpm seed:stay`. It uploads the photos and registers the rooms,
   weekday prices, booking questions and stay details. The sample bookings are made up, so
   they are not copied: every night starts open. It never overwrites what the owner edited.
8. **Settings.** Put these in the local `.env` and in `upsert_envs`:
   `NEXT_PUBLIC_SITE_MODE=live`, a long random `ADMIN_AUTH_SECRET` if missing, and
   `APP_URL` (the deployed address in `upsert_envs`, `http://localhost:<PORT>` in `.env`).
   Put `SITE_URL` (the deployed address) in `upsert_envs` only. Set the admin path with
   `pnpm admin:path` and register `NEXT_PUBLIC_ADMIN_BASE_PATH` too. Keep an existing
   secret, since changing it signs everyone out.
9. **Admin account.** The owner chooses the email and password. Put them in `.env` as
   `ADMIN_INITIAL_EMAIL` and `ADMIN_INITIAL_PASSWORD`, run `pnpm admin:create`, which
   removes both lines on success. Never invent or show them.
   See `src/services/admin/.ai.md`.
10. **Block taken dates.** Block every date already sold elsewhere and every closed day in
   관리자 → 가격과 막기. **Do not switch to live while a date already sold elsewhere is still
   open on the calendar**: ask about it by name.
11. **Check, then publish.** Locally compare the home, a room and the calendar with what you
   checked in step 3 (or the sample), send one booking request, confirm it in 관리자 → 예약,
   cancel it and delete it. Run `pnpm run validate` and `pnpm test`, commit, push, publish
   and open the live site.

## What to change for the business

Use only what the owner gave. Never invent years in business, reviews, awards,
certifications, facilities or walking distances; leave out what is unknown and list it at
the end.

| What | Where |
| --- | --- |
| First-screen title, the notice line, contact, address, opening hours, check-in and check-out, house rules, refund, bank account, business numbers | `stay` in `src/lib/sample-stay/items.ts`. Header, footer and the guide screens follow it. |
| Name | `src/lib/brand.json`: `name`, and `initial` for the app icon. Logo, tab titles, app name, account holder and share image read it. |
| Tab titles and search descriptions | `src/lib/seo/site-config.ts` and `buildMetadata` in `src/app/(app)/rooms/page.tsx`, `around/page.tsx` and `location/page.tsx` |
| Rooms, people, minimum nights, weekday prices | `rooms` in `items.ts`. `week(weekdays, friday, saturday)` sets the prices. Replace the sample rooms; do not mix them with real ones. |
| What guests are asked | `questions` in the same file |
| Neighbourhood and map | `around` and `location` in the same file. The map is a drawing of an invented village: replace `map`, or point the pins (`x`, `y` in percent) at the right places. Remove sample places that do not exist. |
| Words such as 한옥, 채, 마당 | `src/services/app/page/home/hero.tsx` ("한옥 세 채"), then `grep -rn "한옥\|마당\|다른 채" src/services src/app` |
| Colors | The `:root` block under "숙소 테마" in `src/app/globals.css`, the same background in `src/app/manifest.ts` and `themeColor` in `src/app/layout.tsx`. Keep text contrast at 4.5:1 or more. |
| Heading font | The `@fontsource-variable` package imported in `src/app/layout.tsx` and `.storybook/preview.tsx`, `--display-font` and `--font-serif` |
| Photos | `public/stay/`, with a 640px copy named `-s`. Use the owner's photos and set their sizes. Without photos, keep the sample ones that still fit and give the owner the list of what to replace. |
| Logo | Letters only, `src/lib/components/brand-mark.tsx`; its font is `--font-brand` in `globals.css` |
| Favicon, app icon | Serve the repository folder (`python3 -m http.server`), open `/docs/brand/icon.html` at 1024×1024, save the screenshot and run `pnpm brand:icons <screenshot>`; or pass the owner's square logo |
| Share image | Open `/docs/brand/og.html` the same way at 1200×630 and save the screenshot as `public/og.png` |
| Refund table | `stay.refund` in `items.ts`: percent kept back by days before check-in, peak periods and notes. It is a recommendation, so follow the owner, but tell them when their rule is harsher for guests. Remove the line naming the notice if the table no longer follows it. |

## If something fails

| Problem | Do |
| --- | --- |
| `seed:stay` stops | Check that both resources are `ready` and the migration ran, then run it again. It continues where it stopped and skips uploaded files. |
| Photos point to an old storage | Remove `.agents/state/seed-files.json` and run it again before anything is registered. |
| "숙소 정보가 아직 없어요" after switching | Step 7 did not finish. Take `NEXT_PUBLIC_SITE_MODE` out, publish, finish step 7, then switch again. |
| Something did not change on a rerun | Intended: rooms, questions and details the owner edited or deleted are never overwritten. Edit them in the admin. |
| Admin sign-in fails only on the live site | `APP_URL` must be the exact address the owner opens. |

## Tell the user

- What still uses the sample: photos, texts and details the owner did not give.
- The live site looks like the one just checked, except that every night not blocked is open. Give the full admin address and
  say where things are: 예약 to confirm requests, 가격과 막기 for prices and closed days,
  객실과 사진, 숙소 정보 for the first screen and every guide text.
- Nobody is notified automatically. The owner opens 예약, confirms, and calls or texts the
  guest. Payment is a bank transfer after confirming; there is no online payment.
- Bookings taken by phone or on another service are not synced. Block those dates in
  가격과 막기 right away.
- Whatever is still a sample (rooms, neighbourhood, AI-made photos) must be replaced with the
  real place before taking bookings.
- Names and phone numbers are kept until the owner deletes them. The consent text promises
  one year, so delete old bookings with 개인정보까지 완전히 지우기.

## Do not

- Do not switch to live before step 7 succeeds.
- Do not edit `src/lib/sample-stay` to change a live site. Use the admin.
- Do not delete `src/lib/sample-stay` or `public/stay`: stories and tests use them.
- Do not remove the primary key of `resource_slots` or write a booking without its slots:
  that table is what stops two guests from getting the same night.
