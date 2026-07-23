---
id: 1
title: perfume-ecommerce-spec
stage: spec
date: 2026-07-22
surface: agent
model: oc/deepseek-v4-flash-free
feature: perfume-ecommerce
branch: 001-perfume-ecommerce
user: Mrkhan9914626
command: /sp.specify
labels: [spec, ecommerce, perfume-shop, al-noor-perfumes]
links:
  spec: specs/001-perfume-ecommerce/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/001-perfume-ecommerce/spec.md
  - specs/001-perfume-ecommerce/checklists/requirements.md
  - .specify/scripts/powershell/create-new-feature.ps1 (executed)
tests:
  - null
---

## Prompt

I want to build an e-commerce website for a perfume shop named "Al-Noor Perfumes".

## Pages
The website must have the following pages:
- Home page
- Product Listing page (a single grid of all products, no categories, no search/filter for v1)
- Product Detail page
- Shopping Cart page
- Checkout page
- Order Confirmation page
- Order Lookup page (customer enters an Order ID to view order status)
- Admin Login page
- Admin Dashboard (product management + order management)

## Customer Accounts
There is no customer login or registration. All customers check out as guests.

## Products
Each product (perfume) has:
- Name
- Description
- One main image (shared across all size variants)
- Multiple size variants (e.g. 30ml, 50ml, 100ml), where each size variant has its own price
- A single shared stock count per product (not per variant). When the shared stock reaches zero, all size variants of that product show as out of stock together.

Products are not organized into categories or collections. All products appear in one listing. No search or filtering is required for v1.

## Product Listing Page
Each product card in the grid shows only the image and the product name. The full description is only shown when the customer hovers over or clicks into the product (i.e., on the Product Detail page).

## Shopping Cart
Customers can add products (with a chosen size variant) to the cart and adjust the quantity of each line item independently (e.g. 2x Rose Oud 50ml, 1x Amber Musk 100ml).

## Checkout & Orders
- No payment gateway integration. The only payment method is Cash on Delivery (COD).
- After placing an order, the customer receives an email order confirmation.
- Customers can look up an existing order's status later using an Order ID, via the Order Lookup page.
- Orders must have a status that progresses over time (e.g. placed, confirmed, shipped, delivered) so it can be meaningfully looked up and updated.

## Admin
There is a single admin role with login access (customers cannot log in; only admin can). Admin can:
- Add, update, and delete products (including managing size variants and stock)
- View all customer orders and update their status

## Visual Style
The overall visual identity must reflect classical, Middle Eastern / Arabian luxury — evoking a premium oud-house feel. Think rich, ornate detailing, deep and warm tones with gold accents, and a refined, regal atmosphere throughout the site, rather than a generic modern minimalist e-commerce look.

## Response snapshot

Generated a feature specification for "Al-Noor Perfumes" e-commerce website on branch `001-perfume-ecommerce`. The spec includes:
- 5 prioritized user stories (P1: browsing, checkout, admin product mgmt; P2: order lookup, admin order mgmt)
- 16 functional requirements covering all page types, cart/checkout flow, order management, and admin operations
- 6 measurable, technology-agnostic success criteria
- 7 key entities identified (Product, Size Variant, Cart, Cart Line Item, Order, Order Status, Admin)
- Assumptions documented for currency, email, images, cart persistence, and admin credentials
- No [NEEDS CLARIFICATION] markers required — all gaps filled with reasonable defaults
- Quality checklist created and validated (all items pass)

## Outcome

- ✅ Impact: Created the foundation feature specification for the entire Al-Noor Perfumes e-commerce website, covering all pages, guest checkout, product management, and admin functionality.
- 🧪 Tests: None yet — this is the spec phase.
- 📁 Files: 2 created (spec.md, checklists/requirements.md)
- 🔁 Next prompts: Ready for `/sp.clarify` if clarifications needed, or `/sp.plan` for architecture and planning.
- 🧠 Reflection: The user provided a comprehensive and detailed feature description — no ambiguous points required [NEEDS CLARIFICATION] markers. Assumptions were documented for areas where specific technology choices were left open (currency, image formats, cart persistence).

## Evaluation notes (flywheel)

- Failure modes observed: N/A — spec phase, no tests executed.
- Graders run and results (PASS/FAIL): All checklist items passed on first validation.
- Prompt variant (if applicable): Standard sp.specify flow.
- Next experiment (smallest change to try): Proceed to planning phase with `/sp.plan`.
