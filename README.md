# Buy Together

A managed group-buying and importing platform for Bangladesh, built with Next.js App Router and JavaScript.

## Stack

- Next.js 15 (App Router)
- React 19
- JavaScript (no TypeScript)
- Tailwind CSS
- MongoDB Native Driver (no Mongoose)
- bcryptjs password hashing
- jose JWT sessions

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Environment variables

Copy `.env.example` to `.env.local` and set:

- `MONGODB_URI`: MongoDB connection string
- `MONGODB_DB`: database name (defaults to `buy_together`)
- `AUTH_SECRET`: a private random secret of at least 32 characters

Generate a secret with:

```bash
openssl rand -base64 48
```

Never commit `.env.local` or production secrets.

## Authentication

- Individual and business customer registration
- Email/password login
- Passwords hashed with bcryptjs
- Signed, HTTP-only, same-site session cookie with a 15-day expiry
- Protected customer dashboard
- Business profile record created during business registration

Configure MongoDB and `AUTH_SECRET` before testing registration or login.

## Admin campaign management

- Admin access is granted only to existing users whose MongoDB `users.role` field is manually set to `"admin"`.
- Public registration always creates `role: "customer"`; users cannot self-assign admin privileges.
- To promote the first administrator, find the user document by email in the `users` collection and set `role` to `"admin"` using a trusted MongoDB admin interface. Do not expose this operation publicly.
- Admin routes: `/admin`, `/admin/campaigns/new`, and campaign edit pages.
- Campaign fields include estimated BDT price, MOQ, maximum quantity, deadline, category, description and optional HTTPS image URL.
- Only published campaigns with a future deadline appear in the public catalogue.\n\n## Campaign joining and order management\n\n- Signed-in customers can join live campaigns, choose a quantity and create a reservation order.\n- Quantity reservations are atomically checked against the campaign maximum before they are accepted.\n- Customer order history is available at `/dashboard/orders`.\n- Admin order review is available at `/admin/orders`; admins can confirm or cancel joined reservations. Cancelling releases the reserved campaign quantity.\n- Admins can approve a campaign for manual supplier procurement only after its committed quantity reaches MOQ. This records an approval; it does not transmit a purchase order or payment.\n- Orders store a snapshot of the campaign name, unit price and estimated total at the time of joining.\n- Joining does not collect money or automatically place a supplier order. Payment, final settlement, refunds and supplier procurement remain future stages.

## Initial roadmap

1. Marketplace foundation and responsive homepage
2. Customer authentication and individual/business profiles
3. Product and group-buying campaign management
4. Orders, deposits, final settlements and refunds
5. Supplier, import batch, warehouse and delivery operations
6. Financial reporting, notifications and audit logs

## Important

When no admin-published campaigns are available, the storefront falls back to clearly labeled illustrative campaign data. Admin-published campaign prices are estimates; customer orders are reservations only, and payment collection and supplier/import execution are not enabled yet. Business account registration does not verify a business or grant administrative privileges.
