# Eventer — Accessibility Workshop App

A small, static **Events platform** used as the starting point for an accessibility
workshop. It is intentionally built with **many natural accessibility issues** for participants to find and fix.

> There is **no backend**. All data is dummy and stored in `localStorage`, seeded on
> first load.

## Tech stack

- React + TypeScript + Vite
- Tailwind CSS
- React Router
- Vitest + React Testing Library

## Getting started

```bash
npm install
npm run dev
```

Other scripts:

```bash
npm run build       # typecheck + production build
npm run test        # run unit/component tests
npm run test:watch  # watch mode
npm run lint        # eslint
```

## Demo accounts

Seeded automatically on first load (also shown on the login screen):

| Role  | Email               | Password   |
| ----- | ------------------- | ---------- |
| Admin | `admin@eventer.app` | `admin123` |
| User  | `demo@eventer.app`  | `demo123`  |

## Resetting the demo data

There is a discreet **`reset`** link in the footer. It wipes `localStorage`
(registrations, session) and reseeds the demo users and events — handy between
workshop runs.

## Pages

- **Register / Login** — account creation and sign-in.
- **Dashboard** — greeting, "My events", and an "Upcoming events" carousel.
- **Events** — filterable card list; each event has a detail page with a Buy Ticket flow.
  Three events fail on payment, one routes to a 404, the rest succeed.
- **Admin — Users** (admin only) — paginated, sortable table with row selection, bulk
  delete and per-user editing.
- **Admin — All events** (admin only) — full event list plus an Add Event form.

## Accessibility behavior

- Modals and chat use native modal dialogs: background content is inert, focus
  stays inside the topmost dialog, Escape closes it, and focus returns to its opener.
- Eva chat opens only when its launcher is activated. New chat messages use one
  polite live log to avoid duplicate announcements.
- Carousel navigation announces the visible range, total items, and the number
  of newly shown items (including overlapping windows at the end).
- Input errors are announced politely, field by field as users type, and are
  associated with their invalid inputs. Submitting an invalid form reveals and
  focuses its first invalid field instead of announcing every error at once.
  Payment failures are assertive alerts that interrupt, including repeat attempts.

## Deploying (for devs during the workshop)

The app is a static SPA. On Netlify/Vercel:

- Build command: `npm run build`
- Publish directory: `dist`
- Add an SPA fallback so client routes resolve, e.g. a `public/_redirects` file
  containing `/* /index.html 200` (Netlify).

## QA bug-log template

Use this format when logging accessibility bugs so results are consistent and comparable
across teams:

```
Title:        <short, specific summary>
Page/flow:    <where it happens>
Priority:     <Critical | High | Medium | Low>
Why priority: <impact on users / who is blocked>
WCAG rule:    <e.g. 1.1.1 Non-text Content, 2.1.1 Keyboard>
Steps:        1. ...
              2. ...
Expected:     <accessible behaviour>
Actual:       <what happens now>
```
