# Microstudio eCommerce template adaptation

Buy Together uses the MIT-licensed
[microstudio-official/ecommerce-template](https://github.com/microstudio-official/ecommerce-template)
as a reference and starting point for its eCommerce structure and interface patterns.

The upstream template currently uses Next.js 14, TypeScript, Mongoose, NextAuth v4,
and Stripe. This repository intentionally keeps its existing Next.js App Router
application on JavaScript and uses the official MongoDB Node.js driver instead
of Mongoose. Upstream TypeScript files must be converted to JavaScript before
they are brought into this repository.

## Product-specific changes

- Replace the standard add-to-cart purchase flow with group-buying campaigns.
- Show campaign target quantity, joined quantity, deadline, and progress.
- Support individual and business customer accounts.
- Use deposit and final-settlement payment stages.
- Add supplier, purchase-order, import-batch, warehouse, and delivery operations.
- Keep landed-cost estimates and final cost reconciliation transparent.

## Upstream license

The upstream project declares the MIT License. Its license notice must be retained
for any upstream code copied or adapted into this project. This document records
the source; it does not claim that all current Buy Together files originate from
the upstream template.
