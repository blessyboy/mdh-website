# Meridian Drive Hotel

Responsive seven-page hotel website preview built with Next.js App Router, React, TypeScript, Tailwind CSS, and Lucide icons. Local fonts and photographs keep the runtime independent of third-party image and font servers.

## Start locally

Use Node.js 24 LTS and npm (`.nvmrc` selects 24) to build the static files locally. The installed tooling requires at least Node.js 22.19. On Windows PowerShell:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open http://127.0.0.1:3000. Use the URL printed by Next.js if port 3000 is already occupied.

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
```

The form tests use Node's TypeScript stripping. With a local preview running, `npm.cmd run check:routes` checks page output, internal links, images, and the 404 response. Override `PREVIEW_URL` to check another server.

## Current scope

| Route | Features |
| --- | --- |
| `/` | Hero, booking bar, introduction, featured rooms, amenities, gallery, review empty state, newsletter preview |
| `/about` | Brand story, proposed mission/vision, approach, team/history pending states, image gallery |
| `/rooms` | Five rate-sheet categories, supplied bedroom photos, GHS nightly rates, room/suite and budget filters, search, empty state, detail dialogs, room-specific booking links |
| `/amenities` | All eight PRD amenity categories, service-detail pending states, dining feature |
| `/gallery` | Category filters, six illustrative photographs, keyboard-controlled lightbox, Events empty state |
| `/contact` | Validated enquiry form that prepares an email draft, supplied email/phone/address/GhanaPostGPS details, map and review links |
| `/booking` | Dates, guest and room selection, room prefill, date validation, night count, published-rate subtotal, preview completion state, FAQs |

Shared navigation and footer connect to dedicated routes with an active-page indicator. Interior pages include breadcrumbs, page-specific titles, descriptions, and Open Graph text. Homepage section anchors remain available for in-page scrolling.

The Rooms page, homepage room cards, and booking summary use supplied hotel bedroom photographs and nightly rates from `Our rooms/Room Rates.docx`. [The room-rate mapping](docs/room-rate-mapping.md) records all five categories and source files. The separate Suite has a photo-pending state. Other imagery remains illustrative stock photography, with download URLs in `public/images/sources.json`. Room occupancy, rate inclusions/taxes/fees, reviews, address, phone, email, and social channels remain unconfirmed. The supplied logo and bedroom image originals are preserved without alteration.

Booking dates are validated locally, including check-out after check-in. Night counts use UTC calendar dates to avoid daylight-saving errors. Room capacities are unknown and are not fabricated or used to reject a party size. Room-card and homepage links preserve selected room/dates/guests on the booking page; static-page query prefills are applied in the browser. The summary uses the published room rates but does not check availability or reserve a room. The newsletter remains a local preview. The contact form validates in the browser and prepares a message in the visitor's email app; the visitor must send it there. The site remains marked noindex during review.

## Component architecture

- `src/app`: layout, homepage composition, global design tokens/styles, loading/error/not-found states.
- `src/components/site-header.tsx` and `site-footer.tsx`: shared site shell. Navigation labels and targets come from `src/data/hotel.ts`.
- `src/components/ui.tsx`: `Button` accepts native button props and `variant` (`primary`, `outline`, `light`); `SectionHeading` accepts `eyebrow`, `title`, optional `description`, and optional trailing content; `TextLink` accepts `href`, children, and optional `light`.
- `src/components/booking.tsx`: booking links and homepage booking bar; `BookButton` accepts an optional room preference, label, variant, and className. Example: `<BookButton room="Deluxe Room" variant="outline">Plan your stay</BookButton>`. Navigation now leads to `/booking` rather than the former booking modal.
- `src/components/page-intro.tsx`: shared image banner, page heading and breadcrumb; `PageCTA` provides a reusable room-exploration prompt.
- `src/components/room-filters.tsx`, `booking-form.tsx`, and `contact-form.tsx`: isolated client-side collection and form behavior.
- `src/components/preview-form.tsx`: shared hydration gate that prevents accidental native GET submissions before client-side form handling is ready.
- `src/components/modal.tsx`: native dialog wrapper with explicit forward/backward Tab containment; callers retain ownership of open/close state and focus restoration.
- `src/lib/stay.ts` and `contact.ts`: pure validation functions, date calculations, and query normalization covered by tests.
- `src/data/contact.ts`: supplied public contact details used by the page, footer, and email-draft recipient.
- Room cards, gallery, and newsletter isolate their interactive behavior. Native modal dialogs provide keyboard containment and Escape dismissal; focus is restored to the opening control.
- `src/data/rooms.ts`: the five supplied room categories, corresponding photos and GHS nightly rates, re-exported by `src/data/hotel.ts` alongside navigation and gallery content. `Gallery` accepts `items` and `filterable` props so the same lightbox serves the homepage, About, and full Gallery page.
- `design/`: the earlier visual board and its design rationale.

Next.js generates static HTML pages, CSS, JavaScript, and assets in `out/`. The hosted site does not need Node.js or a Next.js process. Interactive components run in the visitor's browser. Images and fonts are emitted as static local files.

## Architecture boundary

This deployment is a static frontend. The contact form opens a prefilled email draft; it does not send or store an enquiry on the website. If automatic delivery is needed later, connect a hosted form endpoint or deploy a separate backend without exposing the Resend key in browser code. The booking page is a planning preview only and does not check availability or create a reservation.

Before public launch: confirm hotel content and image rights; replace the low-resolution logo if a better original is available; add verified contact details, privacy information, and booking policies; connect newsletter/booking services; configure the real canonical domain, social image, and verified Hotel structured data; complete hosted/cross-browser and manual assistive-technology checks, then deliberately remove preview noindex directives. See [the production-readiness report](docs/production-readiness.md) for findings and unresolved release gates. No public deployment is claimed.

## Verification for this preview

This project includes TypeScript, unit, route, and browser audit tooling. The static export is generated into `out/` by `npm run build`. Existing browser and hosted-server audit results predate this static-hosting change and should be refreshed before relying on them.

To preview the exported site locally, build it and serve the generated `out` directory. For example, with Python installed:

```powershell
python -m http.server 3000 --directory out
```

Open `http://127.0.0.1:3000`. In another terminal, browser and performance audits can use:

```powershell
$env:PREVIEW_URL = 'http://127.0.0.1:3000'
# Optional when Chrome is installed elsewhere:
# $env:CHROME_PATH = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
npm.cmd run check:routes
npm.cmd run audit:browser
npm.cmd run audit:performance
```

The scripts use the locally installed Chrome without downloading another browser. Browser screenshots and Lighthouse reports are written to ignored `qa/`. Confirm the deployed pages and hosting headers over HTTPS after upload. Preview noindex deliberately prevents search-engine indexing until you intentionally remove it for launch.

## Deployment preparation

Build the site on your computer with Node.js 22.19 or later, then deploy only the contents of the generated `out/` folder to the domain's document root (usually `public_html/`). In cPanel File Manager, upload the contents of `out/` so that `index.html`, `.htaccess`, `_next/`, and `images/` are directly inside the document root. Do not create a cPanel Node.js application or upload the repository root for this static deployment. The included `.htaccess` configures Apache/LiteSpeed security headers and the exported 404 page. If cPanel hides dotfiles, enable “Show Hidden Files” and confirm `.htaccess` was uploaded.

Build locally with `npm ci` followed by `npm run build`; the ready-to-upload artifact is `out/`. This export does not include a server-side email API. The contact form prepares an email draft on the visitor's device; an external form service or separate backend can be connected later if automatic delivery is required.

### Automatic GitHub-to-StormerHost deployment

`.github/workflows/verify.yml` builds and checks the site on pushes to `main`. After those checks pass, its optional deployment job transfers `out/` to StormerHost using `rsync` over SSH. It is disabled until `STORMERHOST_DEPLOY_ENABLED` is set to `true`. StormerHost documents SFTP on port 22; this workflow uses SSH and additionally requires `rsync` to be available on the hosting account. Confirm that with StormerHost support or from the cPanel Terminal using `command -v rsync` before enabling the job. See StormerHost's [SFTP upload guide](https://support.stormerhost.com/knowledgebase/upload-website-files-using-sftp-filezilla/).

Before enabling the deployment job:

1. In cPanel, open **Domains** and copy the exact document root for `meridiandrivehotel.com`. Back up that folder. The workflow uses `rsync --delete-after` to remove obsolete deployed files from this directory; it preserves `.well-known/`, `cgi-bin/`, and `.ftpquota`.
2. In cPanel **SSH Access**, enable SSH and create/authorize a dedicated deployment key pair with no passphrase. Keep its private key secret. Get the SSH server host key and verify its fingerprint with StormerHost support before trusting it.
3. In GitHub, open **Settings → Secrets and variables → Actions** for `blessyboy/mdh-website`. Add these repository variables:

   | Variable | Value |
   | --- | --- |
   | `STORMERHOST_DEPLOY_ENABLED` | `true` (set this last) |
   | `STORMERHOST_SSH_HOST` | The SSH hostname shown by StormerHost/cPanel |
   | `STORMERHOST_SSH_PORT` | `22`, unless the host specifies another port |
   | `STORMERHOST_DOCUMENT_ROOT` | The exact absolute document root, ending in `/` |

   Add these repository secrets:

   | Secret | Value |
   | --- | --- |
   | `STORMERHOST_SSH_USER` | Your cPanel SSH username |
   | `STORMERHOST_SSH_PRIVATE_KEY` | The dedicated private deployment key |
   | `STORMERHOST_SSH_KNOWN_HOSTS` | The verified SSH host-key line for that host and port |

4. Set `STORMERHOST_DEPLOY_ENABLED` to `true` only after checking the hostname, key, and destination path. A successful workflow run on a push to `main` will then publish the verified static site. Pull requests and other branches do not deploy.

Saving a file does not push it to GitHub. Commit and push changes to `main` (or use VS Code Source Control to commit and Sync Changes); GitHub Actions then builds and deploys them automatically. The workflow builds `out/` in GitHub, so cPanel does not need Node.js.
