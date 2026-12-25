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
- `PAYMENT_DEPOSIT_PERCENT`: deposit target percentage (defaults to 30)
- `BKASH_PAYMENT_NUMBER`, `BKASH_ACCOUNT_NAME`, `BKASH_ACCOUNT_TYPE`: bKash receiving account details
- `NAGAD_PAYMENT_NUMBER`, `NAGAD_ACCOUNT_NAME`, `NAGAD_ACCOUNT_TYPE`: Nagad receiving account details
- `BANK_NAME`, `BANK_ACCOUNT_NUMBER`, `BANK_ACCOUNT_NAME`: optional bank transfer details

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
- Only published campaigns with a future deadline appear in the public catalogue.

## Campaign joining and order management

- Signed-in customers can join live campaigns, choose a quantity and create a reservation order.
- Quantity reservations are atomically checked against the campaign maximum before they are accepted.
- Customer order history is available at `/dashboard/orders`.
- Admin order review is available at `/admin/orders`; admins can confirm or cancel joined reservations. Cancelling releases the reserved campaign quantity.
- Admins can approve a campaign for manual supplier procurement only after its committed quantity reaches MOQ. This records an approval; it does not transmit a purchase order or payment.
- Orders store a snapshot of the campaign name, unit price and estimated total at the time of joining.
- Joining does not collect money or automatically place a supplier order.

## Manual deposits and payment verification

- After an admin confirms an individual order, the customer can open `/dashboard/orders/[orderId]/payment` and submit a bKash, Nagad or bank transfer reference.
- The default deposit target is 30% of the estimated order total; set `PAYMENT_DEPOSIT_PERCENT` to change it. The percentage and target are snapshotted when the first payment is submitted.
- Configure the receiving account details in Vercel environment variables (see `.env.example`). Unconfigured methods are disabled.
- Customers can submit partial deposits up to the remaining target. Pending submissions count against the remaining amount to prevent accidental over-submission.
- Admins verify transaction references manually at `/admin/payments`. Approval updates the order payment balance; rejection leaves the amount outstanding.
- Transaction references are unique per payment method. This is a manual proof-of-payment workflow, not an automatic gateway integration. Never ask customers for PINs, OTPs or passwords.
- Final landed-cost settlement, refunds and automated provider APIs remain future work.

## Supplier and import operations\n\n- Admin supplier directory at `/admin/suppliers` stores supplier contacts, country, website and internal notes. Suppliers can be archived/restored.\n- Create a draft supplier purchase order at `/admin/procurement` only for a campaign that has reached MOQ and received admin procurement approval. PO snapshots campaign quantity and records supplier unit cost/currency and terms.\n- Track PO stages: Draft → Placed → Confirmed → In production → Ready to ship → Shipped → Received. Cancellation is blocked after shipment. Status changes are internal records; no supplier email, purchase transmission or supplier payment is triggered.\n- Create import batches at `/admin/imports` from placed or later POs. Track origin/destination ports, freight forwarder, tracking reference, ETD/ETA, and estimated/actual freight, insurance, customs duty, VAT, port and broker costs in BDT.\n- Import stages: Planning → Booked → In transit → Customs → Warehouse → Completed, with an On hold state. Cost entries are internal records, not official tax/customs calculations.\n- The platform does not act as a licensed importer by virtue of these screens. Use a qualified importer/freight-forwarder partner for permits, declarations, tax and clearance.\n\n## Initial roadmap

1. Marketplace foundation and responsive homepage
2. Customer authentication and individual/business profiles
3. Product and group-buying campaign management
4. Orders, deposits, final settlements and refunds
5. Supplier, import batch, warehouse and delivery operations
6. Financial reporting, notifications and audit logs

## Important

When no admin-published campaigns are available, the storefront falls back to clearly labeled illustrative campaign data. Admin-published campaign prices are estimates; customer orders are reservations, and manual deposits are only accepted after admin confirmation and remain unverified until approved. Supplier/import execution is not automated. Business account registration does not verify a business or grant administrative privileges.
