# Job Applications Tracker

A small full-stack job application tracker, built to practice server-side rendering and progressive enhancement 
with React Router 7 and TypeScript. Also used MUI for frontend components – a library I don't reach for often, and Playwright
for testing.

## Stack

- **React Router v7** (framework mode) — SSR via a Node server, not a SPA
- **SQLite** via `better-sqlite3` — for simple synchronous queries and no async overhead
- **MUI** — adding frontend components, themed via `ThemeProvider` (no use of Tailwind)
- **TypeScript**
- **Playwright** — 4 end-to-end tests, including a dedicated no-JS test for SSR

## What it does

- Add job applications (company + role)
- Track their status through `applied → interviewing → offer/rejected`
- Edit company/role inline, and
- Delete with a confirmation step. 

A single route handles all four operations through one `action`, 
branching on an `intent` field in each form.

## Design decisions

**Progressive enhancement, verified, not assumed:** 
Every mutation (create, status update, delete) works as a real HTML form POST with JavaScript
disabled — not just "degrades gracefully."

This shaped several choices:

- **Deliberately using `NativeSelect` instead of MUI's `Select`**.
`Select` is built on a non-native, JS-driven listbox that doesn't work at all without
  JavaScript. `NativeSelect` wraps a real `<select>` element, so status
  updates still work with JS off.
- **`DeleteButtonWithConfirm`** is a real submit button wrapped in a
  `preventDefault`-gated `Dialog`. With JS on, clicking it intercepts the
  click and opens a confirmation dialog; the actual delete happens via
  `requestSubmit()` on confirm. With JS off, there's no handler to intercept
  anything, so the button just acts as a native submit button —
  deletes immediately, no confirmation step. So, same button, two
  behaviours depending on what's actually running in the browser.
- **Editing company/role uses always-visible inline `TextField`s**, not a
  `Dialog`. A `Dialog`'s contents don't exist in the DOM until JS opens
  them — so unlike delete (where clicking alone is enough to act), editing
  needs visible inputs for the user to type into, and those can't live only
  inside a dialog without breaking the no-JS case entirely. A dialog-based
  "Edit" button was considered and deliberately set aside in favour of
  keeping this mutation genuinely progressive too, at the cost of a busier
  row (inputs are always showing, not hidden by a dialog).
- **A POST/redirect/GET pattern on every mutation** — the action always
  redirects after a successful write, so reloading (or toggling JS back on
  mid-session) can't resubmit the same form data and cause duplicate rows.
- **Success/error feedback via a "flash" query param.** Since every mutation
  redirects (throwing away any direct return value), the outcome is encoded
  in the redirect URL itself (`?flash=created`) and read back client-side to
  drive a `Snackbar`, then stripped from the URL so a refresh doesn't
  re-trigger it. This is a JS-only enhancement — without JS, mutations still
  work, they just don't show a toast.

**Server-side validation, not just `required`.** The `required` attribute is
a UI nicety the browser enforces — it does nothing against a raw POST (curl,
a modified request, or JS disabled with a tampered form). Company/role are
re-validated inside the `action` itself.

## Known limitations

- Tests run against the real dev SQLite file rather than an isolated test
  database — fine for a small learning project, but a real next step would
  be pointing test runs at a separate throwaway database.
- No authentication — this is a single-user local tool.

## Running it locally

```bash
nvm use
npm install
npm run dev
```

## Running the tests

```bash
npm run test
# or
npm run test:ui
```

---

## Author

Daniel – [Github](https://github.com/danielzigo), [shydeveloper.com](https://shydeveloper.com)

## Licence
MIT – see [LICENCE](LICENCE.md)
