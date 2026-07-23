# Data Model: Al-Noor Perfumes

**Branch**: `001-perfume-ecommerce` | **Date**: 2026-07-22

## Entities

### 1. Product

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, auto-generated | |
| name | string | required, max 200 chars | Perfume display name |
| description | text | optional | Rich text, shown on detail page |
| image_url | string | optional | Cloudinary URL |
| stock_quantity | integer | required, >= 0 | Shared stock across all variants |
| cloudinary_public_id | string | optional, unique | Cloudinary asset ID for management |
| created_at | datetime | auto | |
| updated_at | datetime | auto | |

**Relationships**:
- Has many **Size Variants** (cascade delete)
- Appears in many **Order Line Items**

**Business Rules**:
- When `stock_quantity` reaches 0, ALL size variants show out of stock
- `stock_quantity` decremented only at order placement (not add-to-cart)
- Deleting a product cascades to all its size variants

---

### 2. SizeVariant

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, auto-generated | |
| product_id | UUID | FK -> Product.id, required | |
| size_ml | integer | required, > 0 | e.g., 30, 50, 100 |
| price_pkr | decimal | required, >= 0 | Price in PKR |
| created_at | datetime | auto | |

**Relationships**:
- Belongs to **Product**
- Appears in many **Order Line Items**

**Business Rules**:
- A product can have multiple size variants
- Size + Product combination should be unique (no duplicate sizes per product)

---

### 3. Cart

The cart is stored entirely in an **encrypted browser cookie** — no database table. The cookie contains a JSON payload with cart items.

**Cart Cookie Payload:**

```json
{
  "items": [
    {
      "product_id": "uuid",
      "size_variant_id": "uuid",
      "product_name": "Rose Oud",
      "size_ml": 50,
      "unit_price_pkr": 2500.00,
      "quantity": 2,
      "subtotal_pkr": 5000.00
    }
  ],
  "total_pkr": 5000.00
}
```

**Business Rules**:
- Cart cookie is HTTP-only and encrypted (not readable by JavaScript)
- Cart persists as long as the browser cookie is valid
- No server-side cart table needed — cart lives only on the client side
- On order placement, the cart contents are read from the cookie to create order line items

---

### 4. Order

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, auto-generated | Internal PK |
| order_id_display | string | unique, indexed | e.g., `ANP-7X3K2F9R` — user-facing ID |
| customer_name | string | required, max 100 | |
| customer_email | string | required, validated email | For order lookup reference |
| customer_phone | string | required | |
| delivery_address | text | required | Full address |
| status | enum | required | See status lifecycle below |
| total_pkr | decimal | required, >= 0 | |
| notes | text | optional | Admin notes |
| created_at | datetime | auto | |
| updated_at | datetime | auto | |

**Relationships**:
- Has many **Order Line Items**

**Business Rules**:
- Status follows lifecycle below
- `order_id_display` generated as `ANP-` + 8-char NanoID
- Cannot delete orders (soft or hard) — admin can cancel
- Email confirmations handled manually by admin (not automated)

---

### 5. OrderLineItem

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, auto-generated | |
| order_id | UUID | FK -> Order.id, required | |
| product_id | UUID | FK -> Product.id | Denormalized snapshot |
| product_name | string | required | Snapshot at order time |
| size_ml | integer | required | Snapshot at order time |
| unit_price_pkr | decimal | required | Snapshot at order time |
| quantity | integer | required, > 0 | |
| subtotal_pkr | decimal | required | unit_price * quantity |

**Relationships**:
- Belongs to **Order**

**Business Rules**:
- Line items are snapshot copies — they don't change if the product is later updated
- `subtotal` computed as `unit_price * quantity`

---

### 6. Admin

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, auto-generated | |
| username | string | unique, required | Single admin user |
| password_hash | string | required | bcrypt/argon2 |
| must_change_password | boolean | default: true | Enforced on first login |
| created_at | datetime | auto | |
| updated_at | datetime | auto | |

**Business Rules**:
- Only one admin user for v1
- Password hashed with bcrypt
- Must change default password on first login

---

## Order Status Lifecycle

```
Placed → Confirmed → Shipped → Delivered
                    ↘ Cancelled (any stage except Delivered)
```

| Status | Description |
|--------|-------------|
| Placed | Order submitted, awaiting admin confirmation |
| Confirmed | Admin reviewed and confirmed order |
| Shipped | Order dispatched to customer |
| Delivered | Customer received the order |
| Cancelled | Order cancelled by admin (terminal state) |

**Business Rules**:
- Status can only move forward in the flow
- Cancelled is terminal — can't be re-activated
- Delivered is terminal
- Customer sees status via Order Lookup page
- Admin can update status on the dashboard

## State Diagram

```
[Placed] ──→ [Confirmed] ──→ [Shipped] ──→ [Delivered]
    │             │               │
    └──→ [Cancelled] ←───←───────┘
```

---

## Product Image Storage

| Aspect | Decision |
|--------|----------|
| Storage | Cloudinary (cloud-based image hosting + CDN) |
| Dev setup | Cloudinary account (free tier) — configured via env vars |
| Python SDK | `cloudinary` package |
| Supported formats | JPEG, PNG, WebP |
| Max file size | 5 MB |
| URL pattern | Cloudinary auto-generated, stored as `image_url` on Product |
| Image management | Admin uploads via dashboard → backend uploads to Cloudinary → stores returned URL |
| Thumbnails | Cloudinary on-the-fly transformations (e.g., `w_200,h_200,c_fill`) — no manual resizing needed |
