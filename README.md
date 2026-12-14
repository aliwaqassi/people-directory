# People directory

A working user management assessment for As Development S.A.S., built with CodeIgniter 4.7.7, React 19, TypeScript, Vite 7, and TanStack Query. The API uses a persistent SQLite database and a migrated `USER` table. No account or external database service is required.

## Requirements

- PHP **8.2+** with intl, mbstring, SQLite3, DOM, XML and standard Composer extensions. CodeIgniter 4.7 raises the PHP minimum to 8.2, despite the brief's general 8.1+ wording.
- Composer 2
- Node **22.12+** (tested on 22.15.0), npm 10+
- Two terminals, ports 8080 and 5173 free

## Run locally

From the project root, terminal one:

```sh
cd backend
composer install
cp .env.example .env
php spark migrate
php spark db:seed UserSeeder
php spark serve --host 127.0.0.1 --port 8080
```

Terminal two:

```sh
cd frontend
npm ci
cp .env.example .env
npm run dev -- --host localhost
```

Open **http://localhost:5173**. The frontend's API base URL is **http://localhost:8080**, configurable with `VITE_API_BASE_URL` (restart Vite after changing it). CORS permits localhost and 127.0.0.1 on port 5173; change the origin list through the backend `.env` when using another host. Only `backend/public` should be served by a web server.

SQLite data persists in `backend/writable/users.sqlite`. Do not put it in Git. The seeder adds ten fictional users and skips existing sample emails, so running it again is safe. No existing database was reused. Tests use an isolated SQLite test database, never the application database. `php spark migrate:rollback` removes the table and its data; use only when intentionally resetting your local database.

## Demo

1. See ten sample people and search by name or email.
2. Add a user. Submit an empty form to see required-field errors, then supply valid values.
3. Edit the age or telephone, keeping the email unchanged; reload to confirm persistence.
4. Try an existing email to see the API's field-level uniqueness error.
5. Delete a user. First cancel the confirmation, then confirm deletion.
6. Stop the API and reload to demonstrate connection-error feedback and retry.

## Checks

```sh
cd backend
php vendor/bin/phpunit --no-coverage
cd ../frontend
npm test
npm run build
```

To test the complete React form workflow against the real API without launching a browser, keep the backend running and run `npm run test:integration` in `frontend`. This uses a DOM environment with real HTTP requests and cleans up its test user.

For real-browser tests, keep the backend running with a migrated, seeded local database. The tests create and delete their own uniquely named user; do not point them at a shared or production database. Playwright starts Vite if it is not already running.

```sh
cd frontend
npx playwright install chromium
npm run test:e2e
```

The backend tests exercise HTTP routing, validation, migrations, seeding, the model, and database writes. Frontend tests verify accessible validation and loading/error/empty states. The DOM integration test verifies real API CRUD, persistence after remount, cancelled deletion and search. Playwright scenarios cover reload and mobile viewport behavior, but could not execute here because the downloaded Chromium process exits with SIGTRAP before opening a page. Run the browser command above on an unrestricted local machine. The production build runs TypeScript checks. See `IMPLEMENTATION_NOTES.md` for actual observed results.

## API contract

| Method | Path | Response |
| --- | --- | --- |
| GET | `/users` | 200 `{ "data": [User, ...] }`, newest ID first |
| GET | `/users/{id}` | 200 `{ "data": User }` or 404 |
| POST | `/users` | 201 `{ "data": User }` with Location header, or 422 |
| PUT | `/users/{id}` | 200 `{ "data": User }`, 422, or 404 |
| DELETE | `/users/{id}` | 204 with no body, or 404 |

Errors use `{ "message": "...", "errors": { "field": "..." } }`; non-field errors have an empty object. Submit JSON objects using Content-Type `application/json`. PUT replaces the editable fields and requires every required field. Omitted/empty telephone becomes null. IDs are server generated; unknown fields are ignored. Age and IDs are JSON integers.

```sh
curl http://localhost:8080/users
curl -i -X POST http://localhost:8080/users \
  -H 'Content-Type: application/json' \
  -d '{"first_name":"Demo","last_name":"Person","email":"demo@example.com","gender":"Prefer not to say","age":30,"telephone":null}'
```

Names allow 80 characters each, email 254, gender 40, telephone 30. All strings are trimmed; email is normalized to lowercase. Gender is required free text rather than an invented restricted enumeration. Age is an integer from 0 to 130. Telephone format is intentionally flexible for international numbers. Both API and UI validate; a database unique constraint protects email uniqueness during concurrent inserts.

## Organization and scope

- `backend/app/Controllers/Users.php`: HTTP orchestration and JSON responses
- `backend/app/Validation/UserInput.php`: request normalization and validation rules
- `backend/app/Services/UserService.php`: persistence operations and reusable unique-email invariant
- `backend/app/Models/UserModel.php`: allowlisted fields and Query Builder-backed access
- `backend/app/Database`: migration and repeatable seeder
- `frontend/src/components`: native accessible dialogs, form, delete confirmation
- `frontend/src/api.ts`: fetch adapter and structured API errors
- `docs/completed-assessment.md`: candidate fields and six technical answers

The small assessment deliberately has no login, server-side pagination, optimistic concurrency, or deployment. CORS is a browser origin policy, not authentication. This API is for local demonstration; production authentication, authorization and CSRF protections are described as proposed work in the written answers. Search currently filters the fetched list locally; the 500,000-row design is discussed separately.

## Submission

The supplied name, email, profile URL and experience years are filled in. Review these details and complete the genuine personal reflection in Q6 before submission. The PDF preserves all original assessment requirements and questions, with answers immediately below each Section 3 question. It is reflowed for readability rather than a visual replica of the Word template. The original Word file was reviewed against the implementation. Re-export the PDF after editing its Markdown source.

To regenerate the answer PDF from the project root (Python 3.10+):

```sh
python3 -m venv .venv
.venv/bin/pip install reportlab==4.4.10
.venv/bin/python scripts/generate_assessment_pdf.py
```

This writes `docs/completed-assessment.pdf`. The application itself does not require Python.

Create an empty public GitHub/GitLab repository in your chosen account, then:

```sh
git add .
git commit -m "Complete user management technical assessment"
git branch -M main
git remote add origin YOUR_PUBLIC_REPOSITORY_URL
git push -u origin main
```

Before committing, inspect `git status --short` and `git diff --cached --stat`. Do not add `.env`, database files, `vendor`, `node_modules`, test output or local caches. Both lockfiles and `.env.example` files belong in the submission. Share the public repository link and finalized PDF/Word answer document. A source ZIP excluding dependencies and local data is also provided as the allowed alternative. No repository has been published or deployment provisioned by this task.
