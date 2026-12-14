# Implementation notes

## Delivered architecture and assumptions

- The application uses a CodeIgniter Composer appstarter in `backend` and a React TypeScript Vite app in `frontend`.
- Runtime observed: PHP 8.4.16 with intl, mbstring and SQLite3; Composer 2.9.5; Node 22.15.0; npm 10.9.2. Installed framework is CodeIgniter 4.7.7. Installed frontend runtime dependencies are React/React DOM 19.3.1 and TanStack Query 5.108.7; Vite is 7.3.8. Lockfiles capture exact dependency versions.
- CodeIgniter 4.7 requires PHP 8.2+, which satisfies the brief's 8.1+ requirement while respecting the actual framework minimum. Reference: https://codeigniter.com/user_guide/installation/upgrade_470.html
- Persistent SQLite storage was chosen because no database engine was mandated and the environment already provides its PHP extension. The migration creates the literal `USER` table and a unique email index. Application data is `backend/writable/users.sqlite`; isolated PHPUnit data is `backend/writable/tests.sqlite` with a test prefix. Neither is included in source control or the source ZIP.
- Thin HTTP controller, dedicated input normalization/rules, reusable service for persistence and the email invariant, and a Model backed by Query Builder. Unique email violations are handled both before writing and through the database constraint, allowing a user to retain their current email on PUT.
- Gender is required free text (maximum 40 characters). Age is an integer 0-130. Names are limited to 80 characters, telephone to 30, and email to 254. Telephone is optional; omitted/blank becomes null. Emails are trimmed and lowercased. PUT requires the complete set of required editable fields; unknown fields cannot mass-assign an ID.
- Explicit routes only; auto-routing disabled. API page caching and debug toolbar removed. Built-in CORS filter allows local frontend origins, CRUD/OPTIONS, Content-Type and Accept. Credentials are disabled. Error bodies consistently use message/errors and successful bodies use data, except bodyless DELETE 204.
- TanStack Query caches server data, forwards request cancellation signals to fetch and invalidates the list after successful mutations. Form/search/dialog/feedback state stays local. No mutation retry or optimistic UI is used.
- Login, authorization, CSRF for authenticated cookies, production hosting, large-dataset pagination and optimistic concurrency are outside the practical test. The written answers distinguish these proposed enhancements from delivered functionality. Current unauthenticated API is for local demonstration.

## Commands and observed results

The following commands and results were recorded during implementation and verification.

| Command | Observed result |
| --- | --- |
| `composer create-project codeigniter4/appstarter backend '4.7.*' --no-interaction` | Installed appstarter/framework 4.7.7 and test dependencies |
| `composer update --lock --no-install --no-interaction` | Lockfile refreshed after constraining framework to ~4.7.0; no advisory findings |
| `composer validate --strict` | Valid Composer configuration |
| `php spark migrate` | USER migration completed |
| `php spark db:seed UserSeeder` | Ten fictional users inserted |
| Repeat seeder, then `sqlite3 writable/users.sqlite 'SELECT COUNT(*) FROM USER;'` | Still ten users; repeat seeding does not duplicate sample emails |
| `php vendor/bin/phpunit --no-coverage` | **12 tests, 38 assertions passed**, including seven application feature tests and five appstarter checks |
| `npm install` | Dependencies installed and lockfile written after resolving the npm issue below |
| `npm test` | **3 component tests passed**: required-field validation, loading/empty state, failed-read retry |
| `npm run test:integration` with API running | **1 real-HTTP DOM workflow test passed**: create, validation, edit with same email, fresh-cache remount/persistence, cancel and confirm delete, search |
| `npm run build` | TypeScript checking and Vite production build passed; 78 modules transformed |
| `npm audit --omit=dev --audit-level=high` | Zero runtime dependency vulnerabilities reported at check time |
| `php spark serve --host 127.0.0.1 --port 8080` | API served real HTTP requests successfully |
| `npm run dev -- --host localhost` | Vite served the frontend on port 5173 |
| `curl` GET with allowed and untrusted Origin headers | Allowed frontend gets matching CORS header; untrusted origin gets no permission header |
| `curl` OPTIONS with PUT/content-type preflight | HTTP 204; expected origin, headers and methods returned |
| `npx playwright install chromium` | Browser and headless shell downloaded successfully |
| `npm run test:e2e` | **Blocked before test execution**: Chromium exits with SIGTRAP before opening a page; browser logs include failure to register macOS power notifications. No browser scenario is reported as passed |

## Fixes made during verification

- npm 10.9.2 initially failed resolving Vitest's optional peer graph with `Cannot read properties of null (reading 'edgesOut')`. Pinning compatible Vitest 4.0.18 resolved installation without bypassing peer checks. The frontend retains a normal reproducible package-lock.json.
- The initial CORS feature test retained an earlier request's header inside the framework test process. An untrusted-origin test passes in isolation and real HTTP requests behave correctly. The test now clears that shared response header before its separate request; all API tests pass together.
- A component test detected inline error text being included in a field's accessible label. Error messages were moved outside labels while keeping aria-describedby links; the test then passed.
- Code-coverage generation is disabled for the normal test command because this PHP installation has no coverage driver. Test execution and assertions run normally; no coverage percentage is claimed.


## Browser testing and verification limits

The Playwright suite covers browser reload and mobile viewport behavior. Chromium was installed successfully, but the browser process exited with SIGTRAP before opening a page in the original environment. No Playwright scenario is claimed as passed. The real-HTTP DOM integration test passed, but it does not verify native browser focus, layout, or real-browser CORS behavior.

To rerun the browser suite, start the backend with a migrated and seeded local database, then run:

```sh
cd frontend
npx playwright install chromium
npm run test:e2e
```

Use a local test environment rather than a shared or production database. Confirm the reload and mobile scenarios before marking browser verification complete.

The backend suite (12 tests, 38 assertions), frontend component suite (3 tests), production build and real-API DOM workflow (1 test) were also reported passing during the subsequent verification run. These are recorded results, not a new execution of the tests.

## Repository and submission

Source: https://github.com/aliwaqassi/people-directory

The completed technical assessment is submitted separately. The application does not require Python or a PDF generation tool.
