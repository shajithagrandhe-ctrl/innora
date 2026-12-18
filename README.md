# INNORA
A responsive hotel demo with the supplied Corbel React dashboard. Serve `dist` with any static web server (for example, `python -m http.server 8000 --directory dist`), then select Admin demo or Employee demo. No credentials are stored. The data layer is DemoStore (`dist/store.js`).

## React component
`components/ui/corbel-sales-dashboard.tsx` contains the supplied component, including its charts, channel filters, order sheet, appearance settings, and Motion transitions. Dashboard keeps the existing hotel demo metrics and actions at the top, with the React component in a **Component demo** section below. The sidebar continues to open bookings, rooms, and other hotel screens.

Corbel uses sample retail data in USD, independently of INNORA's INR booking data. Changes inside Corbel live only until you leave the screen; a background refresh preserves them. Some supplied navigation destinations describe features of the paid template rather than implementing them. No external account, message, payment, or team invitation is created by the component's demo controls.

The React dashboard is served in a same-origin iframe to isolate Tailwind's reset, the component's global styles, and its viewport-based layout from the existing hotel app. Its source entry is `dashboard/main.tsx`, styles are `dashboard/styles.css`, and output is `dist/dashboard`. The source component's malformed pasted CSV newline was repaired, its CSS layer wrapper was adjusted for Tailwind 3, and export failures now show an error. Lucide provides icons; its charts use SVG/CSS and require no stock images.

## Development and setup
The project now includes React, TypeScript, Tailwind 3.4, Motion, Lucide, and a Vite build, with shadcn-compatible aliases and `components.json`. Shared React components live in `components/ui`, imported as `@/components/ui/...`; this gives shadcn and application code a consistent location. The existing hotel styles remain in `dist/style.css`. Rollup uses the WASM package because Windows Application Control blocks its native module on this machine.

```sh
npm ci
npm run build
npm run dev
```

`npm run dev` opens the React dashboard source server; rebuild and serve `dist` to preview it inside the full hotel app. `npm run build` typechecks and rebuilds only `dist/dashboard`, then updates the service worker's dashboard asset list. The rest of `dist` is preserved. React/Tailwind/TypeScript are already configured, so a shadcn CLI initialization is unnecessary; add future components with `npx shadcn@latest add <component>` after reviewing its proposed changes.

```sh
npm test
npm run typecheck
# With the full app served and Microsoft Edge installed:
npm run test:browser
```

Set `PREVIEW_URL` for browser checks if the server is not at `http://127.0.0.1:59134/`. The browser check covers the sales component controls and hotel navigation, draft preservation, offline loading, and mobile layout.

## Screen transitions
The hotel screens use the earlier native fade/slide adaptation in `dist/components/ui/screen-transition.js`. The embedded React dashboard now uses the supplied `motion/react` components directly.

Navigation and booking steps transition while the sidebar and header stay mounted. Same-screen filters and room selection update immediately. The native hotel transitions honor reduced-motion preferences and interrupt previous effects safely. Corbel uses `MotionConfig reducedMotion="user"` and its own reduced-motion hooks; its background CSS motion is disabled for that preference.
## Demo boundaries
Browser-local persistence only; role selector is not authenticating, no secure backend enforcement, cross-device sync, database-level locks or scheduled expiry/backups. Holds are checked at read/write time. Sample deposits and rates are illustrative, not hotel-approved. Payment/refund actions record demo transactions, not money transfers. PDF uses browser print/save as PDF. WhatsApp opens a manual sharing composer.
Production requires Supabase project credentials and migrations, server-side transactional service/RPC methods, RLS, real Auth and role enforcement, tested nightly backups, full acceptance testing, and policy/rate confirmation. Remaining refinements include existing-customer picker, editable guest/customer details, calendar, no-show controls, cancellation slabs, reversal flow, read receipts, exact audit diffs, and real PDF download. Do not enter real guest records in demo.
