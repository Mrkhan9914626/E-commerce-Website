# Size Variant Pills on Product Card — Design Spec

**Date:** 2026-07-28
**Project:** Al-Noor Perfumes E-commerce
**Status:** Approved

---

## 1. Overview

Add clickable size-variant pills to the `ProductCard` component (Home page and Products page) so users can select a size variant directly from the card and see its price update dynamically before adding to cart.

**Benefit:** Speeds up the shopping flow — users pick a size and add to cart in one step without navigating to the product detail page. Also reduces friction for repeat buyers who already know which size they want.

---

## 2. Architecture

Minimal changes. The backend adds `variants` to the existing `ProductSummary` response (currently has only `min_price_pkr` and `default_variant_id`). The frontend `ProductCard` component manages a `selectedVariant` state and renders pills inline.

```
Frontend (React)                          Backend (FastAPI)
┌─────────────────────────────┐          ┌──────────────────────────┐
│ ProductCard                 │  GET      │ /api/products            │
│                             │──include──▶                         │
│  variants pill strip        │  variants │  ProductSummary now      │
│  selectedVariant state      │◀─────────│  includes SizeVariant[]  │
│  dynamic price display      │  list     │                          │
│  addToCart(id, variantId)   │          └──────────────────────────┘
└─────────────────────────────┘
```

No new components, no new API endpoints, no new database tables.

---

## 3. Backend Changes

### 3.1 ProductSummary Schema

**File:** `backend/app/schemas/product.py`

Add `variants: list[SizeVariant]` to `ProductSummary`. The `SizeVariant` Pydantic model already exists and is shared with `ProductDetail`.

| Field | Type | Source |
|---|---|---|
| `id` | `str` (UUID) | existing |
| `name` | `str` | existing |
| `image_url` | `str` | existing |
| `stock_quantity` | `int` | existing |
| `is_top_seller` | `bool` | existing |
| `min_price_pkr` | `float?` | existing |
| `default_variant_id` | `str?` | existing |
| `variants` | `list[SizeVariant]` | **new** — loaded eagerly in list endpoint |

`ProductDetail` (which extends `ProductSummary`) already has `variants` — `ProductSummary` simply gains the same field. No changes needed in `ProductDetail`.

### 3.2 Products List Endpoint

**File:** `backend/app/api/products.py`

Ensure `variants` relationship is eagerly loaded when building `ProductSummary` objects. The existing computation of `min_price_pkr` and `default_variant_id` remains unchanged (they are derived from the same `variants` data).

**No changes required to:**
- Cart API — already variant-aware (`size_variant_id` is mandatory)
- Order API — already stores `size_variant_id`
- Product detail endpoint — already includes variants

---

## 4. Frontend Changes

### 4.1 ProductCard Component

**File:** `frontend/src/components/product/ProductCard.tsx`

**New state:**
```typescript
const [selectedVariant, setSelectedVariant] = useState<SizeVariant>(
  product.variants[0]
);
```

**Render logic (pills strip):**
```tsx
{product.variants && product.variants.length > 0 && (
  <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
    {product.variants.map(v => (
      <button
        key={v.id}
        onClick={() => setSelectedVariant(v)}
        style={{
          border: selectedVariant?.id === v.id ? '2px solid #d4a853' : '2px solid #e0e0e0',
          background: selectedVariant?.id === v.id ? '#d4a853' : '#fff',
          color: selectedVariant?.id === v.id ? '#fff' : '#666',
          padding: '4px 14px',
          borderRadius: '20px',
          fontSize: '13px',
          fontWeight: selectedVariant?.id === v.id ? 600 : 500,
          cursor: 'pointer',
        }}
      >
        {v.size_ml}ml
      </button>
    ))}
  </div>
)}
```

**Dynamic price display:**
- Always: `Rs. {selectedVariant.price_pkr.toLocaleString()}`
- (selectedVariant is always set since a pill is always shown and pre-selected)
- Fallback (edge case): `Rs. {product.min_price_pkr.toLocaleString()}`

**Add to Cart:**
```typescript
const handleQuickAdd = async () => {
  if (!selectedVariant || stockQuantity === 0) return;
  await addToCart(product.id, selectedVariant.id);
};
```

**Buy Now:** Unchanged from the current flow — all variants are sent to checkout so the user can adjust quantities per variant. The only change is that the selected variant (instead of `default_variant_id`) gets quantity 1.

```typescript
const handleBuyNow = async (e: React.MouseEvent) => {
  if (!selectedVariant) return;
  e.preventDefault();
  e.stopPropagation();

  setBuyingNow(true);
  try {
    // No need to fetch product detail — variants are already available locally
    const directItems = product.variants.map((v) => ({
      product_id: product.id,
      size_variant_id: v.id,
      product_name: product.name,
      size_ml: v.size_ml,
      unit_price_pkr: v.price_pkr,
      quantity: v.id === selectedVariant.id ? 1 : 0,
    }));

    navigate('/checkout', {
      state: { directItems },
    });
  } catch {
    setBuyingNow(false);
  }
};
```

This also removes the `api.getProduct(id)` call since variants are already in `ProductSummary`, making Buy Now faster.

### 4.2 API Type

**File:** `frontend/src/services/api.ts`

Add `variants: SizeVariant[]` to the `ProductSummary` interface.

### 4.3 Consumers (no changes needed)

- **Home page** (`routes/Home.tsx`) — passes `product: ProductSummary` to each `ProductCard`. No changes needed.
- **Products page** (`routes/admin/ProductManagement.tsx` or similar) — same pattern.

---

## 5. Visual States

| Condition | Behavior |
|---|---|
| **Loading** | Card skeleton — unchanged from current |
| **Single variant** | One pill showing the only variant size, pre-selected. Price shows that variant's price (`Rs. X`). |
| **Multiple variants** | Pill strip renders. First pill pre-selected (gold fill). Price shows selected variant's price. |
| **Pill clicked** | Active pill gets gold fill + white text; others become outline. Price updates instantly. |
| **Out of stock** | Pills still shown but disabled (cursor: not-allowed, opacity reduced). "Out of Stock" overlay covers the card — unchanged from current. |
| **Error / missing variants** | Fall back to `min_price_pkr` display with no pills (edge case). |

## 6. Acceptance Criteria

1. Product cards on the Home page show size pills regardless of variant count
2. Product cards on the Products page show size pills regardless of variant count
3. The first variant is pre-selected on load with gold styling
4. Clicking a different pill updates the selected variant and the displayed price
5. "Add to Cart" creates a cart item with the selected variant's ID and price
6. "Buy Now" navigates to checkout with all variants; the selected variant defaults to quantity 1, others to 0 — the user can adjust quantities on the checkout page
7. Single-variant products show one pill with that variant's size, pre-selected — the price shows that variant's price
8. The price shown on the card matches the selected variant's price (not min_price_pkr)
9. No layout shift or broken styling on mobile (pills wrap naturally)
10. No regressions in product detail page (unchanged)

---

## 7. Out of Scope

- Changing the `SizeVariantSelector` component on the product detail page (it stays as-is)
- Adding stock tracking per variant (currently stock is per-product)
- Any cart, order, or checkout changes (they already handle variants correctly)
- Admin product editing UI changes

---

## 8. Considerations

- **Performance:** The list endpoint loads variants eagerly. For a product with up to 5-6 variants, the payload increase is negligible (~200 bytes per product). No N+1 risk.
- **Mobile:** Pills wrap naturally in the flex row. With 3-4 size options (50ml, 100ml, 150ml), they fit on one line on most cards.
- **Cart consistency:** Since cart items already store `size_variant_id`, adding a variant from the card vs. from the detail page yields identical cart items.
