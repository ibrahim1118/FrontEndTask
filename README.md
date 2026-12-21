# Addressary — Companies Address Book (Angular frontend)

Angular single-page application for the provided Companies Address Book API (`https://localhost:7053`). It loads
companies from a double-tab separated `.txt` file, shows companies and their contacts, and provides pages for adding
new companies and new contacts under the business rules.

The backend, database and MSSQL schema belong to the separately provided API; this workspace contains only the
frontend.

## Features

| Page             | Route                         | What it does                                                                                                                                                                                                                                                                                              |
| ---------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Companies        | `/companies`                  | Lists companies with contact counts, capacity bar, age limit and contact previews. Search by company name, contact name or phone number. Refresh, delete company, open company detail, or jump to "Add contact". Shows skeleton, empty, no-results and error states.                                      |
| Import companies | `/import`                     | Upload a `.txt` file by choosing it or dragging it onto the drop zone. Runs the backend importer, shows lines read, companies added, duplicates skipped, contacts added/skipped, and every server note. The same file can be imported repeatedly. Includes a format guide and a downloadable sample file. |
| Add company      | `/companies/new`              | Creates a company with name, max contacts and optional max contact age. Explains the naming rule live, validates ranges, detects duplicates and opens the new company on success.                                                                                                                         |
| Company detail   | `/companies/:id`              | Shows company name, capacity, age limit, contacts table (name, phone, birthday, calculated age) and delete actions for contacts and the company.                                                                                                                                                          |
| Add contact      | `/companies/:id/contacts/new` | Adds a contact with name, phone number and birthday. Shows the company context, live age preview, earliest allowed birthday, capacity warning and a disabled form when the company is full.                                                                                                               |

Other behaviour:

- Typed reactive forms with inline validation messages, `min`/`max` on the birthday input and a live naming-rule hint.
- Toast notifications for success and API errors, with readable messages extracted from ProblemDetails responses.
- Lazy-loaded routes, zoneless change detection, standalone components and Angular signals throughout.
- Responsive layout (sidebar collapses to a top bar on narrow screens) and accessible labels/roles.

## Tech stack

- **Angular 22.3** — standalone components, signals/computed, typed reactive forms, lazy `loadComponent` routes,
  `provideHttpClient(withFetch())`.
- **TypeScript 6.0**, **RxJS 7.8**.
- **Vitest 5** with jsdom for unit tests (Angular's `@angular/build:unit-test` builder).
- Plain CSS design system in `src/styles.css` plus component-scoped styles; no UI framework.
- **Backend:** existing .NET Core API at `https://localhost:7053` (Swagger at `/swagger/index.html`).

## Business rules and how they are enforced

The backend remains the source of truth. The frontend mirrors the rules so users get immediate feedback and invalid
requests are avoided.

| Rule                | Details                                                                                                                                                                                                                                | Frontend location                                                                                |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Company naming rule | A company is accepted only when its name contains a digit **directly before** one of `§`, `®`, `™`, `©`, `ʬ`, `@` (for example `the7™`, `Al2ʬageriStore`, `Sunrise4©`, `Nova9@Labs`). `®amyToys`, `Ja®ir` and `ʬukiTuki` are rejected. | `src/app/core/validation/business-rules.ts`, `validators.ts`, Add company form                   |
| Contact capacity    | A company may hold at most `NumContacts` contacts (`1`–`100` when created manually). Adding a contact is blocked when the company is full.                                                                                             | Companies list, detail and add-contact pages; backend enforces the final limit                   |
| Contact age         | When `MaxContactAge` is set (`0`–`120`), a contact may not be older than that. Age is calculated from the birthday to today's local calendar date, equality is allowed, and future birthdays are rejected.                             | `src/app/core/utils/date-only.ts`, `maxContactAgeRule`, add-contact form                         |
| Phone number        | Optional leading `+`, digits, spaces, dashes and parentheses only, with 7–15 digits in total (mirrors the backend).                                                                                                                    | `isValidPhoneNumber`, `phoneNumberRule`                                                          |
| Name lengths        | Company and contact names are trimmed, required, at most 200 characters, and may not contain control characters.                                                                                                                       | `business-rules.ts`, `validators.ts`                                                             |
| Duplicates          | Importing the same file again skips company names that already exist (case-insensitive).                                                                                                                                               | Backend importer; Add company translates `skippedCompanies > 0` into an "already exists" message |

## Project structure

```text
.
├── angular.json                     # Build/serve/test config; dev proxy wired to `ng serve`
├── proxy.conf.json                  # Proxies /api to https://localhost:7053 during development
├── public/
│   ├── favicon.svg
│   ├── sample-companies.txt         # Ready-to-import sample (valid + invalid names)
│   └── web.config                   # IIS: SPA fallback + /api reverse proxy to the backend
└── src/
    ├── index.html
    ├── main.ts
    ├── styles.css                   # Global design tokens and shared component classes
    └── app/
        ├── app.ts / app.html / app.css      # Shell: sidebar navigation + toast stack
        ├── app.config.ts                    # Providers (router, HttpClient with fetch)
        ├── app.routes.ts                    # Lazy-loaded routes
        ├── core/
        │   ├── models/company.ts            # Domain models + API DTOs
        │   ├── services/
        │   │   ├── companies-api.service.ts # Single place that talks to /api/companies
        │   │   └── notification.service.ts  # Signal-based toast store
        │   ├── utils/
        │   │   ├── api-error.ts             # HttpErrorResponse -> readable message
        │   │   ├── company-import-file.ts   # Builds one-line import File for Add company
        │   │   ├── date-only.ts             # Local YYYY-MM-DD parsing, age, formatting
        │   │   └── display.ts               # Monogram initials and file size formatting
        │   └── validation/
        │       ├── business-rules.ts        # Pure rule functions and constants
        │       └── validators.ts            # Angular ValidatorFn wrappers
        ├── shared/icon/                     # Small inline SVG icon component
        └── features/
            ├── companies/                   # Companies list page
            ├── company-detail/              # Company detail + contacts table
            ├── add-company/                 # Add company form
            ├── add-contact/                 # Add contact form
            └── import-companies/            # Import page, upload and summary
```

Unit tests live next to the code they cover as `*.spec.ts`.

## API consumed

All requests use the relative base URL `/api/companies`. In development `proxy.conf.json` forwards `/api` to
`https://localhost:7053` (with `secure: false` for the local development certificate). In production `web.config`
forwards `/api` through IIS. This keeps the browser on one origin, which matters because the provided backend does not
send CORS headers.

| Method   | Endpoint                                          | Used by                                         |
| -------- | ------------------------------------------------- | ----------------------------------------------- |
| `GET`    | `/api/companies`                                  | Companies list, lookup after adding a company   |
| `GET`    | `/api/companies/{id}`                             | Company detail, add-contact page                |
| `DELETE` | `/api/companies/{id}`                             | Delete company                                  |
| `POST`   | `/api/companies/{companyId}/contacts`             | Add contact (`{ name, phoneNumber, birthday }`) |
| `DELETE` | `/api/companies/{companyId}/contacts/{contactId}` | Delete contact                                  |
| `POST`   | `/api/companies` (multipart field `file`)         | Import page and Add company                     |

### Import file format

One company per line, fields separated by **two consecutive tab characters**:

```text
CompanyName ⇥⇥ NumContacts ⇥⇥ MaxContactAge [⇥⇥ ContactName ⇥⇥ Phone ⇥⇥ Birthday]...
```

- A header row and blank lines are ignored by the importer.
- Extra contacts repeat the last three fields for each contact.
- `MaxContactAge` may be omitted (or left empty) when a company has no age limit.
- `public/sample-companies.txt` is a working example: 7 company rows, 4 valid names and 3 names rejected by the rule.

### Backend behaviours the frontend works around

These were observed against the live backend at `https://localhost:7053`:

1. **Importing contact triplets currently fails with HTTP 500.** Any import line that would insert a contact returns
   `500 {"title":"An unexpected error occurred."}` and the company on that line is not created. The import page
   surfaces this error; the Add company page therefore sends only a company line (no contacts), and contacts are
   added through `POST /api/companies/{id}/contacts`, which works.
2. **There is no JSON endpoint to create a company.** `CompaniesApiService.createCompany()` builds a one-line
   `.txt` `File` and posts it to the same import endpoint as the Import page.
3. **`skippedCompanies` only counts duplicate existing company names.** Rows rejected by the naming rule do not
   increment any counter; they appear in `messages` and in the import notes list. The UI therefore labels the counter
   "Duplicates skipped".
4. **Importer ranges differ slightly from the manual form.** The importer accepts `NumContacts` from 0 to 100 and
   `MaxContactAge` from 0 to 120; the Add company form requires 1 to 100 contacts. Names over 200 characters are not
   accepted by the API, so the frontend enforces the 200-character limit.

## Run locally (development)

Prerequisites:

- Node.js matching Angular 22's engines: `^22.22.3 || ^24.15.0 || >=26.0.0` (developed with Node.js 26.13.0 and
  npm 11.20.0).
- The backend API running and reachable at `https://localhost:7053` (Swagger:
  `https://localhost:7053/swagger/index.html`). If your browser has not trusted the ASP.NET development certificate,
  open the Swagger URL once and accept it, or run `dotnet dev-certs https --trust`.

Steps:

```bash
npm install
npm start
```

Open `http://localhost:4200`. `ng serve` reads `proxy.conf.json` and forwards `/api/*` to `https://localhost:7053`.

Useful commands:

| Command                     | Purpose                                                     |
| --------------------------- | ----------------------------------------------------------- |
| `npm start`                 | Dev server on `http://localhost:4200` with API proxy        |
| `npm run build`             | Production build into `dist/companies-address-book/browser` |
| `npm test -- --watch=false` | Run the unit test suite once                                |
| `npm run watch`             | Development build in watch mode                             |

Quick manual test: open **Import file**, download or use `public/sample-companies.txt`, import it (4 companies added,
3 notes), import it again (0 added, 4 duplicates skipped). Open a company and add a contact; a company with
`MaxContactAge 30` rejects a 31-year-old and accepts someone who turns 30 today. Create a company with **Add company**.

## Build for production

```bash
npm run build
```

Output goes to `dist/companies-address-book/browser` and includes:

- hashed JS/CSS bundles and `index.html`
- `web.config` (copied from `public/`)
- `sample-companies.txt` and `favicon.svg`

The production configuration enables output hashing and the budgets in `angular.json` (initial bundle warning 800 kB /
error 1.5 MB, component styles warning 8 kB / error 16 kB).

## Deploy on IIS

Prerequisites on the IIS machine:

- IIS 10 (Windows 10/11 or Windows Server 2016+) with an application pool running **No Managed Code** (Integrated
  pipeline).
- **URL Rewrite 2.1** module (required for the rules in `web.config`).
- **Application Request Routing (ARR) 3.0** (required so the rewrite module can proxy `/api` to the backend).
  In IIS Manager click the server node → **Application Request Routing Cache** → **Server Proxy Settings** →
  check **Enable proxy** → **Apply**. Equivalent command:

  ```bat
  "%windir%\system32\inetsrv\appcmd.exe" set config -section:system.webServer/proxy /enabled:"True" /commit:apphost
  ```

- The backend running and reachable from the IIS machine at `https://localhost:7053` (or edit the target URL in
  `web.config` if it lives elsewhere).
- Node.js is **not** needed on the production server.

Deployment steps:

1. On a build machine (or the server itself) run:

   ```bash
   npm ci
   npm run build
   ```

2. Copy **everything inside** `dist/companies-address-book/browser` (including `web.config`) into the IIS site's
   physical folder, for example `C:\inetpub\wwwroot\addressary`.
3. Create an IIS site (or application at the site root) whose physical path is that folder, using an app pool with
   **.NET CLR Version = No Managed Code**. Bind it to port 80 (host name optional). Make sure the app pool identity can
   read the folder.
4. `web.config` already contains both rules:
   - `ReverseProxyApi`: requests matching `^api/(.*)` are rewritten to `https://localhost:7053/api/{R:1}` (ARR proxies
     them; the browser still sees same-origin `/api`).
   - `AngularRoutes`: any request that is not an existing file or directory is rewritten to `./index.html`, so deep
     links such as `/companies/7` or `/import` survive a refresh.
   - MIME types for `.json` and `.txt` are registered so the sample file downloads correctly.
5. If ARR cannot validate the backend's HTTPS certificate (typically an ASP.NET development certificate on
   `localhost`), trust that certificate on the IIS machine before starting the site, for example run
   `dotnet dev-certs https --trust` from an elevated prompt on the machine that owns the certificate, or import the
   certificate into **Local Computer → Trusted Root Certification Authorities**. Then run `iisreset`. Alternatively,
   point the rewrite target at a backend URL whose certificate is trusted by the server.
6. Verify:
   - `http://localhost/` loads the Companies page and lists companies from the API.
   - Refreshing `http://localhost/import` or `http://localhost/companies/7` still loads the app (SPA fallback).
   - The sample file downloads from `/sample-companies.txt`.

To deploy an update, rebuild and copy the new contents of `dist/companies-address-book/browser` over the site folder
again (keep `web.config`).

Notes:

- The app is built with base href `/`. Deploy it at the root of an IIS site. For a virtual directory you would also
  need to rebuild with an appropriate `--base-href` and adjust the rewrite rules.
- The `ReverseProxyApi` rule uses `stopProcessing="true"` so API requests are never rewritten to `index.html`, and the
  SPA rule only rewrites when no physical file or directory matches, so hashed assets, `sample-companies.txt` and
  `favicon.svg` are served directly.

## Tests

```bash
npm test -- --watch=false
```

49 unit tests across 7 spec files:

- `business-rules.spec.ts` — valid/invalid company names (including all six special characters, length and control
  characters), contact names, phone numbers.
- `date-only.spec.ts` — local date parsing, leap years, age boundaries (equality, future dates, leap-day birthdays),
  latest allowed birthday, display formatting.
- `validators.spec.ts` — required/length/control-character rules, naming rule, phone rule, integer ranges, date
  validation, dynamic max-age rule.
- `company-import-file.spec.ts` — double-tab line generation with and without an age limit.
- `api-error.spec.ts` — network failure, plain-text body, ProblemDetails validation errors/detail/title, fallback.
- `companies-api.service.spec.ts` — URL/method/body checks with `HttpTestingController`, DTO normalization, trimmed
  contact payload, multipart file upload, Add company one-line file generation.
- `app.spec.ts` — shell renders brand and navigation.

## Scope, limitations and remaining items

- **Frontend only.** The .NET backend, MSSQL database and its schema diagram are not part of this workspace and were
  supplied already running at `https://localhost:7053`. Any backend repository/deployment deliverables from the
  original assignment must be added there.
- **Backend import with contacts returns 500** (see above). Until that backend defect is fixed, contacts must be added
  one at a time on a company page. The frontend handles the error gracefully and shows the server message.
- **GitHub push not performed.** This workspace is not a git repository and no remote/credentials were provided, so
  the code has not been committed or pushed anywhere.
- **IIS deployment was not executed here.** No IIS/Windows Server environment was available in this workspace. The
  production build, `web.config` and reverse proxy were configured and the production build output was checked, while
  all functional verification was done on the Angular dev server against the live backend.
- **AI assistance disclosure.** This frontend project (scaffolding, implementation and documentation) was created with
  the assistance of Qoder's AI coding agent. If you submit it under the original assignment's rules, review the code so
  you can explain every part of it.

## Verified behaviour (dev server + live backend)

- Import sample file: 7 lines read, 4 valid companies added, 3 notes for ignored names; re-importing added 0 companies
  and reported 4 duplicates skipped.
- Add company: naming-rule hints, range validation, duplicate detection, creation and redirect to the new company.
- Add contact: required fields, phone format, future birthday, age limit boundary (31 rejected, 30 accepted), full
  company disabled state, contact creation and deletion.
- Companies list: search by name, contact name and phone; company deletion from the list and from the detail page.
