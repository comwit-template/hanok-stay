---
name: open-stay
description: Turn the sample hanok stay site into a real one that takes booking requests. Connects database and storage, copies the sample rooms, weekday prices, booking questions, stay details and photos into them, prepares the admin and switches the site to live data. Use when the user asks to connect a database or storage ("DB 연동해줘"), receive real bookings, edit rooms, prices or photos in the admin, or asks why the admin does not open or a booking was not received.
---

# Open the stay

The tables, migrations and admin already exist; only the database and storage are
not connected. What visitors see now is a sample from `src/lib/sample-stay`, and
booking requests stay in their own browser. This skill moves the same site into the
database, so the screens stay as they are and the owner edits them.

Run it from start to finish. "DB 연동해줘" or "스토리지 연동해줘" alone also means all of it:
copying the sample needs both, so say in one sentence that you will connect both.

## Check what is already done

Run only the missing steps. Never print environment values.

| Step | Done when |
| --- | --- |
| Database, storage | `list_cloud_resources` shows both `ready`, and `.env` has `DATABASE_URL` and `COMWIT_STORAGE_PUBLIC_BASE_URL` |
| Tables and sample | `pnpm seed:stay` succeeds and reports 0 new items (safe to rerun) |
| Admin account | The owner can sign in |
| Live | `list_envs` has `NEXT_PUBLIC_SITE_MODE` and the last deployment is newer |

## Steps

1. **Say what will happen.** A database and a public file storage will be created, the
   sample copied in, and the site switched to the real one at the end. When the user
   asked for the connection, that request is the approval for steps 2 to 8, migration
   included: start without asking again. When you are the one suggesting it, wait for a
   yes. In one message now, ask for the admin email and password (step 6) and the stay
   details (step 7), and keep working while they answer.
2. **Connect.** Call `setup_database`, then `setup_storage` with `"public": true`, and run
   every returned `nextSteps`. Keep the existing schema, `src/server/db/index.ts`,
   `src/server/storage/index.ts` and `src/lib/image.ts`; do not install a generic
   scaffold over them.
3. **Create the tables.** Summarize `migrations/`, then run `pnpm drizzle-kit migrate`.
   If the database already holds other tables, stop and ask.
4. **Copy the sample.** Run `pnpm seed:stay`. It uploads about 64 photo files and registers
   the rooms, weekday prices, booking questions and stay details. The sample bookings are
   made up, so they are not copied: every night starts open.
5. **Settings.** Put these in the local `.env` and in `upsert_envs`:
   `NEXT_PUBLIC_SITE_MODE=live`, a long random `ADMIN_AUTH_SECRET` if missing, and
   `APP_URL` (the deployed address in `upsert_envs`, `http://localhost:<PORT>` in `.env`).
   Put `SITE_URL` (the deployed address) in `upsert_envs` only. Set the admin path with
   `pnpm admin:path` and register `NEXT_PUBLIC_ADMIN_BASE_PATH` too. Keep an existing
   secret, since changing it signs everyone out.
6. **Admin account.** The owner chooses the email and password. Put them in `.env` as
   `ADMIN_INITIAL_EMAIL` and `ADMIN_INITIAL_PASSWORD`, run `pnpm admin:create`, which
   removes both lines on success. Never invent or show them.
   See `src/services/admin/.ai.md`.
7. **Stay details.** Ask for the name, address, map link, phone, check-in and check-out
   times, each room's name, size, people and weekday prices, dates that are already taken,
   refund rule, bank account, owner, business number and lodging number. Save them in
   관리자 → 숙소 정보 and 객실과 사진, block taken dates in 가격과 막기, and change the name
   and description in `src/lib/seo/site-config.ts` and the picture in `public/og.png`.
   Until they are given, keep the placeholders and say so. **Do not switch to live while a
   date already sold elsewhere is still open on the calendar**: ask about it by name.
8. **Check, then publish.** Locally compare the home, a room and the calendar with the
   sample, send one booking request, confirm it in 관리자 → 예약, cancel it and delete it.
   Run `pnpm run validate` and `pnpm test`, commit, push, publish and open the live site.

## If something fails

| Problem | Do |
| --- | --- |
| `seed:stay` stops | Check that both resources are `ready` and the migration ran, then run it again. It continues where it stopped and skips uploaded files. |
| Photos point to an old storage | Remove `.agents/state/seed-files.json` and run it again before anything is registered. |
| "숙소 정보가 아직 없어요" after switching | Step 4 did not finish. Take `NEXT_PUBLIC_SITE_MODE` out, publish, finish step 4, then switch again. |
| Something did not change on a rerun | Intended: rooms, questions and details the owner edited or deleted are never overwritten. Edit them in the admin. |
| Admin sign-in fails only on the live site | `APP_URL` must be the exact address the owner opens. |

## Tell the user

- The site looks the same except that every night is open. Give the full admin address and
  say where things are: 예약 to confirm requests, 가격과 막기 for prices and closed days,
  객실과 사진, 숙소 정보 for the first screen and every guide text.
- Nobody is notified automatically. The owner opens 예약, confirms, and calls or texts the
  guest. Payment is a bank transfer after confirming; there is no online payment.
- Bookings taken by phone or on another service are not synced. Block those dates in
  가격과 막기 right away.
- The rooms, neighbourhood and photos are examples and the photos are AI-made. Replace them
  with the real place before taking bookings.
- Names and phone numbers are kept until the owner deletes them. The consent text promises
  one year, so delete old bookings with 개인정보까지 완전히 지우기.

## Do not

- Do not switch to live before step 4 succeeds.
- Do not edit `src/lib/sample-stay` to change a live site. Use the admin.
- Do not delete `src/lib/sample-stay` or `public/stay`: stories and tests use them.
- Do not remove the primary key of `resource_slots` or write a booking without its slots:
  that table is what stops two guests from getting the same night.
