# Implementation notes

## Delivered architecture and assumptions

- Fresh workspace inspected before changes; no pre-existing project or user work was replaced. A CodeIgniter Composer appstarter was installed in `backend`, with a React TypeScript Vite app in `frontend`.
- Runtime observed: PHP 8.4.16 with intl, mbstring and SQLite3; Composer 2.9.5; Node 22.15.0; npm 10.9.2. Installed framework is CodeIgniter 4.7.7. Installed frontend runtime dependencies are React/React DOM 19.3.1 and TanStack Query 5.108.7; Vite is 7.3.8. Lockfiles capture exact dependency versions.
- CodeIgniter 4.7 requires PHP 8.2+, which satisfies the brief's 8.1+ requirement while respecting the actual framework minimum. Reference: https://codeigniter.com/user_guide/installation/upgrade_470.html
- Persistent SQLite storage was chosen because no database engine was mandated and the environment already provides its PHP extension. The migration creates the literal `USER` table and a unique email index. Application data is `backend/writable/users.sqlite`; isolated PHPUnit data is `backend/writable/tests.sqlite` with a test prefix. Neither is included in source control or the source ZIP.
- Thin HTTP controller, dedicated input normalization/rules, reusable service for persistence and the email invariant, and a Model backed by Query Builder. Unique email violations are handled both before writing and through the database constraint, allowing a user to retain their current email on PUT.
- Gender is required free text (maximum 40 characters). Age is an integer 0-130. Names are limited to 80 characters, telephone to 30, and email to 254. Telephone is optional; omitted/blank becomes null. Emails are trimmed and lowercased. PUT requires the complete set of required editable fields; unknown fields cannot mass-assign an ID.
- Explicit routes only; auto-routing disabled. API page caching and debug toolbar removed. Built-in CORS filter allows local frontend origins, CRUD/OPTIONS, Content-Type and Accept. Credentials are disabled. Error bodies consistently use message/errors and successful bodies use data, except bodyless DELETE 204.
- TanStack Query caches server data, forwards request cancellation signals to fetch and invalidates the list after successful mutations. Form/search/dialog/feedback state stays local. No mutation retry or optimistic UI is used.
- Login, authorization, CSRF for authenticated cookies, production hosting, large-dataset pagination and optimistic concurrency are outside the practical test. The written answers distinguish these proposed enhancements from delivered functionality. Current unauthenticated API is for local demonstration.

## Commands and observed results

Commands below are portable forms; this host needed the PHP executable from Laravel Herd because it is added by the login-shell profile. Downloads and caches were kept under ignored `work/`.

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
| Alternate in-app browser | Observed rendered directory with all ten sample users. Connection subsequently became unstable; full interactive verification was not completed through this channel |
| PDF generator and page rendering | Answer PDF produced; rendered page images visually inspected |
| Git status and ignore checks | Local repository initialized; `.env`, dependencies, SQLite data, build/test output and caches excluded. No commit or remote publication performed |

## Fixes made during verification

- npm 10.9.2 initially failed resolving Vitest's optional peer graph with `Cannot read properties of null (reading 'edgesOut')`. Pinning compatible Vitest 4.0.18 resolved installation without bypassing peer checks. The frontend retains a normal reproducible package-lock.json.
- The initial CORS feature test retained an earlier request's header inside the framework test process. An untrusted-origin test passes in isolation and real HTTP requests behave correctly. The test now clears that shared response header before its separate request; all API tests pass together.
- A component test detected inline error text being included in a field's accessible label. Error messages were moved outside labels while keeping aria-describedby links; the test then passed.
- Code-coverage generation is disabled for the normal test command because this PHP installation has no coverage driver. Test execution and assertions run normally; no coverage percentage is claimed.
- PDF tooling was installed only into ignored task-local directories. The delivered generator needs Python 3.10+ and ReportLab 4.4.10, while the web application itself does not need Python.

## Submission and remaining candidate work

The source ZIP includes README, both example environment files, lockfiles, migration, seeder, all tests, answer Markdown/PDF and its regeneration script. It excludes vendor, node_modules, actual environment files, database files, Git metadata, caches and generated build/test results. The ZIP is the brief's permitted alternative to publishing a public repository; no account or repository URL was guessed.

Muhammad Ali has supplied his email, exact experience years for all nine technology categories and GitHub profile. These are filled in the answer source and PDF. A genuine technical-decision reflection remains pending. Before submission, regenerate the PDF after completing Q6. If using a public repository instead of the ZIP, choose the destination account/repository and follow the README commands. Optional live deployment was not provisioned.

The only outstanding execution check is the Playwright browser suite. Run `npx playwright install chromium` and `npm run test:e2e` on a machine where Chromium can launch, with the backend running. The passing real-HTTP DOM test checks application behavior but does not replace visual, layout, native focus or real-browser CORS verification. The browser tests and their exact commands remain included.

## Original document reconciliation

The candidate subsequently supplied Developer_Technical_Test.docx. Its complete original requirements and tables were reviewed against the implementation. No additional compulsory Section 2 feature was identified. The answer PDF was corrected to retain the original questions and put answers beneath them; it is a reflowed PDF, not a visual replica of the Word template. The original-file-unavailable statement was removed from README and the current answer document. See docs/original-requirements-review.md for the detailed mapping, SQLite interpretation and remaining candidate work.

During this review, the backend suite (12 tests, 38 assertions), component suite (3 tests), production build and real-API DOM workflow (1 test) passed again. An initial live-API retry was blocked by local network permissions (EPERM); it passed after permission was restored. The existing browser-suite limitation remains disclosed. No personal details were inferred from local application records.

## Candidate details update

Filled Section 1 using the candidate-supplied name, email, GitHub profile and nine experience values, interpreted as years. The Q6 reflection is unchanged, honoring the instruction to hold the discussed example out of the PDF. No personal history was inferred. The PDF remains a draft until Q6 is completed.
