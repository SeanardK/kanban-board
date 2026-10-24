# Kanban

Team boards with columns and cards, drag and drop, live updates, and sign in through Keycloak.

## Features

- Boards with their own columns and cards, reordered by dragging or from a menu that works with the keyboard and on a phone
- Card details with a description, an assignee, and comments
- Board roles (owner, admin, member) and invitations by email
- Changes show up for everyone on the board without reloading
- Activity history per board

## Tech stack

| Layer | Choice |
|---|---|
| Web | Vue 3, TypeScript, Pinia, Vue Router, Tailwind CSS |
| API | NestJS, TypeORM, WebSocket |
| Database | PostgreSQL |
| Auth | Keycloak, authorization code with PKCE |
| Mail | SMTP, Mailpit for local use |
| Tests | Jest, Vitest with Testing Library, Storybook |

## Layout

```
be/src/features   auth, users, members, boards, columns, cards, comments, activity, realtime, health
be/src/shared     config, db, http, mail
fe/src/features   auth, boards, columns, cards, comments, members, activity
fe/src/components shared interface pieces
keycloak          realm used by the local stack
```

The API checks every access token (signature, expiry, issuer, audience, realm role) and every board role itself. Someone who is not a member of a board gets 404 for everything under it.

## Run everything locally

You need Docker.

```
cp .env.example .env
docker compose up -d --build
```

Replace `POSTGRES_PASSWORD` and `KEYCLOAK_ADMIN_PASSWORD` in `.env` for anything but a local try. Use letters and digits in the database password, since it goes into a connection URL.

| What | Address |
|---|---|
| App | http://localhost:4400 |
| API | http://localhost:3400/api |
| Keycloak | http://localhost:8280 |
| Mail inbox | http://localhost:8025 |

With `RUN_SEED=true` there is a demo board, and three accounts for local use only: `demo-ana` (owner), `demo-budi` (admin), and `demo-citra` (member), all with the password `password`. You can also register; the confirmation mail lands in the local inbox.

The realm is imported when the Keycloak container is first created.

## Sign in with Google

1. In Google Cloud, create an OAuth client of type web application.
2. Add the redirect URI `<Keycloak address>/realms/seanard-portfolio/broker/google/endpoint`.
3. For the local stack, set `GOOGLE_ENABLED=true`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` in `.env`, then recreate Keycloak with `docker compose up -d --force-recreate keycloak`.
4. For your own Keycloak, add Google under Identity providers with the same client id and secret.

Someone who already has an account with the same email is asked to confirm before the two are linked. Keep Keycloak's default first broker login flow for that.

## Use your own Keycloak, PostgreSQL, and mail server

```
cp .env.external.example .env.external
docker compose -f docker-compose.external.yml --env-file .env.external up -d --build
```

`.env.external` is ignored by git.

### Keycloak

In the existing realm `seanard-portfolio`:

1. Create the client `kanban-web`: client authentication off, standard flow on, direct access grants off, PKCE method `S256`.
2. Set valid redirect URIs to `<app address>/*`, web origins to `<app address>`, and valid post logout redirect URIs to `+`.
3. Add an audience mapper to that client with the custom audience `kanban-api`, included in the access token.
4. Make sure the realm roles `portfolio-user` and `portfolio-admin` exist, and give one of them to every account that should use the app, including accounts that already exist. A default group or default role covers new ones.
5. Turn on email verification, so invitations only reach the owner of an address.

Existing accounts keep working; nothing about them has to be recreated. `KEYCLOAK_URL` is the address people's browsers use, without a trailing slash. If the API cannot reach Keycloak at that address, set `KEYCLOAK_JWKS_URL` to the realm's certificate URL as seen from the container.

### Database

1. Create an empty database and a user that owns it, and put the address in `DATABASE_URL`.
2. Back up the server, then start once with `RUN_MIGRATIONS=true`.
3. Leave `RUN_SEED=false`. Turning it on adds the demo board, only when there are no boards yet.

Both switches default to `false`, and an empty database stays empty until you turn them on.

### Mail

Fill in the `SMTP_*` values and `MAIL_FROM`. With `SMTP_HOST` empty no mail is sent; invitations are still stored and take effect when that address signs in.

### Reverse proxy

Serve the app over HTTPS and forward WebSocket upgrades for `/api/realtime`. Set `TRUST_PROXY` to the number of proxies in front of the API, counting the one in the web container.

## Development

With the root `.env` from above, start Keycloak and a PostgreSQL you can reach from your computer (the one in compose is not published), then run the two applications from source:

```
docker compose up -d keycloak
docker run -d --name kanban-dev-db -p 127.0.0.1:5432:5432 -e POSTGRES_USER=kanban -e POSTGRES_PASSWORD=fake-password -e POSTGRES_DB=kanban postgres:17-alpine
```

```
cd be
cp .env.example .env
npm install
npm run dev
```

```
cd fe
npm install
npm run dev
```

The web app runs on http://localhost:5173 and reads `fe/public/config.json`.

## Tests

The API tests need a disposable PostgreSQL. They erase the database they point at.

```
docker run -d --rm --name p06-test-db -p 5435:5432 -e POSTGRES_USER=kanban -e POSTGRES_PASSWORD=kanban -e POSTGRES_DB=kanban_test postgres:17-alpine
cd be
npm test
npm run typecheck
npm run lint
```

```
cd fe
npm test
npm run typecheck
npm run lint
npm run build-storybook
```

## Known limitations

- Rate limits and live connections are kept in memory, so the API runs as a single process.
- The bundled Keycloak keeps its data inside the container. Removing the container drops registered accounts; it is meant for local use.
- The member list does not refresh while it is open.
- The activity panel shows at most the latest 100 entries.
- There is no screen for renaming or deleting a board, although the API supports both.
