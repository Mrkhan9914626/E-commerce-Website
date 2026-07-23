# Feature Specification: Al-Noor Perfumes E-Commerce Website

**Feature Branch**: `001-perfume-ecommerce`  
**Created**: 2026-07-22  
**Status**: Draft  
**Input**: User description for "Al-Noor Perfumes" e-commerce website

## Clarifications

### Session 2026-07-22

- Q: Should the website support Arabic / RTL layout? → A: English-only, LTR layout (no Arabic/RTL for v1).
- Q: What format should Order IDs use for the Order Lookup page? → A: Short alphanumeric with brand prefix (e.g., `ANP-7X3K2`).
- Q: When should the shared stock count be decremented? → A: Decrement at order placement (not at add-to-cart or checkout submission).
- Q: How should empty / initial states be handled (empty cart, no products, etc.)? → A: Friendly empty-state messages with CTAs (e.g., "Your cart is empty. Browse our collection →").
- Q: How should product images be managed? → A: Upload to cloud storage via the admin dashboard.
- Q: Should the currency be PKR instead of USD? → A: Yes, all prices in PKR.

## User Scenarios & Testing

### User Story 1 - Browse Products and View Details (Priority: P1)

A visitor lands on the Al-Noor Perfumes homepage and can browse the full product catalog. Each product card displays the perfume image and name. The visitor can click any product to view its full details, including the description and available size variants with their respective prices.

**Why this priority**: Product browsing is the foundation of the shopping experience — without it, customers cannot discover or evaluate perfumes.

**Independent Test**: Can be fully tested by a visitor loading the homepage, seeing the product grid, clicking a product, and viewing its details with size variants and prices.

**Acceptance Scenarios**:

1. **Given** a visitor is on the homepage, **When** the page loads, **Then** all products are displayed in a grid with each card showing the product image and name only.
2. **Given** a visitor sees a product card, **When** they click on it, **Then** they are taken to the Product Detail page showing the full description, image, and all size variants with their individual prices.
3. **Given** a product has zero stock, **When** a visitor views its detail page, **Then** all size variants show as "Out of Stock" and cannot be added to the cart.

---

### User Story 2 - Add Items to Cart and Check Out as Guest (Priority: P1)

A customer selects a perfume with a specific size variant, adds it to the cart, and proceeds through checkout as a guest. They provide their contact and delivery details, choose Cash on Delivery, and place the order.

**Why this priority**: The core transactional flow — a customer must be able to purchase perfumes without creating an account.

**Independent Test**: Can be fully tested by selecting a product variant, adding it to cart, filling in checkout details, and placing a COD order.

**Acceptance Scenarios**:

1. **Given** a customer is on the Product Detail page, **When** they select a size variant and click "Add to Cart", **Then** the item is added to their cart with the chosen variant.
2. **Given** a customer has items in their cart, **When** they view the Cart page, **Then** they can adjust the quantity of each line item independently and see the running total.
3. **Given** a customer proceeds to checkout, **When** they fill in their name, email, phone, delivery address and place the order, **Then** the order is created with status "Placed" and they see an Order Confirmation page.
4. **Given** a customer places an order, **When** the order is confirmed on screen, **Then** they see their Order ID and customer details displayed for their records.

---

### User Story 3 - Look Up Order Status (Priority: P2)

A customer who has placed an order can return to the website, enter their Order ID on the Order Lookup page, and view the current status of their order.

**Why this priority**: After placing an order, customers need visibility into its progress without requiring an account.

**Independent Test**: Can be tested by taking an Order ID from a completed order and looking it up on the Order Lookup page to see its status.

**Acceptance Scenarios**:

1. **Given** a customer has a valid Order ID, **When** they enter it on the Order Lookup page, **Then** they see the order status, line items, and delivery details.
2. **Given** a customer enters an invalid or non-existent Order ID, **When** they submit the lookup form, **Then** they see a clear error message indicating the order was not found.

---

### User Story 4 - Admin Manages Products (Priority: P1)

The admin logs into the dashboard and can add new perfumes, update existing products (including managing size variants and stock), and remove products from the catalog.

**Why this priority**: Without admin product management, the catalog cannot be populated or maintained.

**Independent Test**: Can be tested by an admin logging in, creating a new product with size variants, editing it, and deleting it.

**Acceptance Scenarios**:

1. **Given** an admin is on the Admin Dashboard, **When** they fill in the product form with name, description, image, size variants, prices, and stock count, **Then** the new product appears on the live product listing.
2. **Given** an admin is editing an existing product, **When** they update a size variant's price or the shared stock count, **Then** the changes are reflected on the storefront immediately.
3. **Given** an admin deletes a product, **When** confirmed, **Then** the product is removed from the product listing and is no longer accessible.

---

### User Story 5 - Admin Manages Orders (Priority: P2)

The admin can view all customer orders on the dashboard and update the status of each order as it progresses through fulfilment.

**Why this priority**: Order management is essential for the store operator to track and fulfil customer purchases.

**Independent Test**: Can be tested by viewing the orders list in the admin dashboard and changing an order's status.

**Acceptance Scenarios**:

1. **Given** an admin opens the Admin Dashboard, **When** they view the Orders section, **Then** they see all orders listed with their current status, customer details, and total.
2. **Given** an admin selects a specific order, **When** they update its status (e.g., from "Placed" to "Confirmed"), **Then** the change is saved and visible to the customer via the Order Lookup page.

---

### Edge Cases

- What happens when a customer adds a product to cart but the stock reaches zero before they check out? The customer should see a stock notification at checkout and be unable to complete the order for that item.
- What happens when an admin uploads a product image that is too large? The system should reject the upload with a clear error message and size limit guidance.
- What happens when a customer refreshes the Order Confirmation page? The confirmation page should remain visible and not resubmit the order.
- How does the system handle concurrent admin sessions? Only one admin session should be active at a time, or sessions should be invalidated on new login.
- What does an empty cart look like? Show a friendly message: "Your cart is empty" with a link/button to browse the product collection.
- What does the product listing look like when no products exist? Show a "Coming soon" message with brand-appropriate placeholder content.
- What does the Order Lookup page show when no order is found? Show a clear, friendly error message with guidance to re-enter or check the Order ID.

## Requirements

### Functional Requirements

- **FR-001**: System MUST display all products in a single grid on the Product Listing page with each card showing the product image and name only.
- **FR-002**: System MUST provide a Product Detail page showing the full product description, image, and all size variants with individual prices.
- **FR-003**: System MUST allow customers to add products to a shopping cart with a selected size variant and specified quantity.
- **FR-004**: System MUST allow customers to adjust the quantity of each cart line item independently and remove items.
- **FR-005**: System MUST support guest checkout with fields: full name, email address, phone number, and delivery address.
- **FR-006**: System MUST support Cash on Delivery as the only payment method.
- **FR-007**: System MUST generate a unique, human-readable Order ID for every placed order in the format `ANP-XXXXX` (brand prefix followed by short alphanumeric code, e.g., `ANP-7X3K2`).
- **FR-008**: System MUST display the customer's email and order ID on the confirmation page for manual record-keeping by the admin (no automated email in v1).
- **FR-009**: System MUST provide an Order Lookup page where customers can enter an Order ID to view order status and details.
- **FR-010**: System MUST support order status values: Placed, Confirmed, Shipped, Delivered, Cancelled.
- **FR-011**: System MUST provide an Admin Login page with authentication for a single admin user.
- **FR-012**: System MUST allow the admin to add, edit, and delete products including managing size variants and stock. Product image upload MUST use multipart form upload (file sent to backend API, which stores it in Cloudinary). Supported formats: JPEG, PNG, WebP. Maximum file size: 5 MB.
- **FR-013**: System MUST allow the admin to view all customer orders and update their status.
- **FR-014**: System MUST enforce that when a product's shared stock reaches zero, all size variants are shown as out of stock.
- **FR-015**: System MUST decrement the shared stock count only when an order is placed (not when items are added to cart or at checkout submission).
- **FR-016**: System MUST display an Order Confirmation page immediately after a successful order placement.
- **FR-017**: System MUST show an appropriate error message when an invalid Order ID is entered on the Order Lookup page.
- **FR-018**: System MUST reject product image uploads exceeding 5 MB with a clear error message and size limit guidance.
- **FR-019**: System MUST ensure the Order Confirmation page remains safely viewable on refresh without re-submitting the order.

### Key Entities

- **Product**: A perfume item with a name, description, and one main image. A product can have multiple size variants and has a single shared stock count.
- **Size Variant**: A specific bottle size (e.g., 30ml) belonging to a product, with its own price. Multiple size variants belong to one product.
- **Cart**: A temporary collection of line items stored in an encrypted browser cookie. No account required.
- **Cart Line Item**: A product with a specific size variant and quantity chosen by the customer.
- **Order**: A completed purchase containing customer details, delivery address, line items, total, current status, and a unique Order ID.
- **Order Status**: The current stage of an order in the fulfilment lifecycle, progressing through: Placed → Confirmed → Shipped → Delivered, with Cancelled as a terminal state.
- **Admin**: A single privileged user with access to the admin dashboard for product and order management.

### Assumptions

- Currency: All prices are displayed in PKR (Pakistani Rupee).
- Email delivery: Order confirmations are handled manually by the admin. No automated email system in v1.
- Product images: Uploaded by the admin via the dashboard and stored in Cloudinary. Supported formats: JPEG, PNG, WebP. Maximum file size: 5 MB.
- Admin credentials: Seeded via database migration with configurable default credentials that must be changed on first login.
- Cart persistence: Cart contents are stored in an encrypted browser cookie and persist as long as the cookie is valid.
- No customer accounts: All customers shop as guests. No order history is available without a valid Order ID.
- No payment processing: COD means no credit card, digital wallet, or other online payment integration.
- Language / locale: English-only, left-to-right (LTR) layout. No Arabic/RTL support for v1.

## Success Criteria

### Measurable Outcomes

- **SC-001**: A customer can browse all products, view details, add to cart, and complete checkout in under 3 minutes on a standard broadband connection.
- **SC-002**: The product listing page loads and displays all products within 2 seconds on a standard broadband connection.
- **SC-003**: An admin can add a new product with all variants and have it appear on the storefront within 1 minute.
- **SC-004**: Order lookup returns accurate status information for any valid Order ID within 1 second.
- **SC-005**: A customer who enters an invalid Order ID receives a clear, helpful error message and can retry without confusion.
