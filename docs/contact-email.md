# Contact form on static hosting

The static export does not include a server-side email API. The contact page validates the entered details in the browser, then creates a `mailto:` link addressed to `info@meridiandrivehotel.com`. The visitor must open the draft, review it, and press Send in their email application. The website does not receive or store the form contents.

The browser never receives the Resend API key. Do not add it to frontend code, a `NEXT_PUBLIC_` variable, or the static export. For automatic delivery in the future, connect a hosted form service or deploy a separate server-side endpoint with server-only credentials, abuse controls, and updated privacy disclosures.

The form's recipient is sourced from `src/data/contact.ts`. The visible contact page also provides direct email and telephone links if the visitor has no email application configured.
