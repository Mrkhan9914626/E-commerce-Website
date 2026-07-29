# Size Variant Pills on Product Card — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add clickable size-variant pills to ProductCard so users can select a size and see its price dynamically before adding to cart.

**Architecture:** Backend adds `variants` list to the existing `ProductSummary` schema (currently returns only `min_price_pkr` and `default_variant_id`). Frontend `ProductCard` component manages a `selectedVariant` state and renders an inline pill strip. No new endpoints, components, or database tables.

**Tech Stack:** FastAPI (Python), SQLModel, React (TypeScript), Tailwind CSS

## Global Constraints

- Backend `ProductSummary` schema in `backend/app/schemas/product.py`
- Frontend API types in `frontend/src/services/api.ts`
- ProductCard component in `frontend/src/components/product/ProductCard.tsx`
- Follow existing Tailwind class patterns (gold accents, ink backgrounds, cream text)
- Pills use existing gold color (`#d4a853` / Tailwind `gold` / `gold-soft`)
- All existing tests must continue to pass

---

### Task 1: Backend — Add `variants` to ProductSummary schema and endpoints

**Files:**
- Modify: `backend/app/schemas/product.py`
- Modify: `backend/app/api/products.py`
- Test: `backend/tests/test_products.py`

**Interfaces:**
- Consumes: Existing `SizeVariant` Pydantic model (unchanged, already defined in product.py)
- Produces: `ProductSummary` now has `variants: list[SizeVariant]` field. `list_products()` and `top_sellers()` endpoints return it populated.

- [ ] **Step 1: Add `variants` field to ProductSummary**

```python
# backend/app/schemas/product.py
class ProductSummary(BaseModel):
    id: str
    name: str
    image_url: Optional[str] = None
    stock_quantity: int
    is_top_seller: bool = False
    min_price_pkr: Optional[float] = None
    default_variant_id: Optional[str] = None
    variants: list[SizeVariant] = []  # <-- new field
```

- [ ] **Step 2: Write failing test for variants in list endpoint**

```python
# backend/tests/test_products.py — add after test_list_products_returns_all_products

def test_product_list_includes_variants(client, session: Session):
    """ProductSummary response now includes the full variants list."""
    product = Product(name="Test Oud", stock_quantity=10)
    session.add(product)
    session.flush()

    v1 = SizeVariant(product_id=product.id, size_ml=50, price_pkr=1500.0)
    v2 = SizeVariant(product_id=product.id, size_ml=100, price_pkr=2800.0)
    session.add(v1)
    session.add(v2)
    session.commit()

    response = client.get("/api/products")
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert len(data) == 1
    product_data = data[0]
    assert "variants" in product_data
    assert len(product_data["variants"]) == 2
    assert product_data["variants"][0]["size_ml"] == 50
    assert product_data["variants"][0]["price_pkr"] == 1500.0
    assert product_data["variants"][1]["size_ml"] == 100
    assert product_data["variants"][1]["price_pkr"] == 2800.0
    # Existing fields still present
    assert product_data["min_price_pkr"] == 1500.0
    assert product_data["default_variant_id"] == v1.id
```

- [ ] **Step 3: Run test to verify it fails**

```bash
cd "/d/AGENTIC_ AI/qasim/E-commerce-website/backend"
python -m pytest tests/test_products.py::test_product_list_includes_variants -v
```

Expected: FAIL — missing `variants` key in `ProductSummary`.

- [ ] **Step 4: Update list endpoints to include variants**

```python
# backend/app/api/products.py
# Both list_products and top_sellers need variants included.

@router.get("/api/products", response_model=list[ProductSummary])
def list_products(session: SessionDep):
    products = product_service.get_all_products(session)
    return [
        ProductSummary(
            id=p.id,
            name=p.name,
            image_url=p.image_url,
            stock_quantity=p.stock_quantity,
            is_top_seller=p.is_top_seller,
            min_price_pkr=min((v.price_pkr for v in p.variants), default=None),
            default_variant_id=p.variants[0].id if p.variants else None,
            variants=[
                {"id": v.id, "size_ml": v.size_ml, "price_pkr": v.price_pkr}
                for v in p.variants  # same dict-as-kwarg pattern used in get_product
            ],
        )
        for p in products
    ]


@router.get("/api/products/top-sellers", response_model=list[ProductSummary])
def top_sellers(session: SessionDep, limit: int = Query(default=5, ge=1, le=20)):
    products = product_service.get_top_sellers(session, limit=limit)
    return [
        ProductSummary(
            id=p.id,
            name=p.name,
            image_url=p.image_url,
            stock_quantity=p.stock_quantity,
            is_top_seller=p.is_top_seller,
            min_price_pkr=min((v.price_pkr for v in p.variants), default=None),
            default_variant_id=p.variants[0].id if p.variants else None,
            variants=[
                {"id": v.id, "size_ml": v.size_ml, "price_pkr": v.price_pkr}
                for v in p.variants
            ],
        )
        for p in products
    ]
```

- [ ] **Step 5: Run tests to verify they pass**

```bash
cd "/d/AGENTIC_ AI/qasim/E-commerce-website/backend"
python -m pytest tests/test_products.py -v
```

Expected: ALL PASS (existing tests + new test).

- [ ] **Step 6: Commit**

```bash
cd "/d/AGENTIC_ AI/qasim/E-commerce-website"
git add backend/app/schemas/product.py backend/app/api/products.py backend/tests/test_products.py
git commit -m "feat: add variants list to ProductSummary schema and endpoints"
```

---

### Task 2: Frontend — Add `variants` to ProductSummary type

**Files:**
- Modify: `frontend/src/services/api.ts`

**Interfaces:**
- Consumes: `ProductSummary` interface (the frontend shape)
- Produces: Updated `ProductSummary` with `variants: SizeVariant[]`, consumed by `ProductCard` in Task 3.

- [ ] **Step 1: Add `variants` field to frontend ProductSummary**

```typescript
// frontend/src/services/api.ts — lines 75-83

export interface ProductSummary {
  id: string;
  name: string;
  image_url: string | null;
  stock_quantity: number;
  is_top_seller: boolean;
  min_price_pkr: number | null;
  default_variant_id: string | null;
  variants: SizeVariant[];  // <-- new field
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
cd "/d/AGENTIC_ AI/qasim/E-commerce-website/frontend"
npx tsc --noEmit 2>&1 | head -30
```

Expected: No type errors. If there are errors in ProductCard (expected since it doesn't use `variants` yet), they will be fixed in Task 3.

- [ ] **Step 3: Commit**

```bash
cd "/d/AGENTIC_ AI/qasim/E-commerce-website"
git add frontend/src/services/api.ts
git commit -m "feat: add variants field to frontend ProductSummary interface"
```

---

### Task 3: Frontend — Add pills and dynamic pricing to ProductCard

**Files:**
- Modify: `frontend/src/components/product/ProductCard.tsx`

**Interfaces:**
- Consumes: `ProductSummary` with `variants: SizeVariant[]`, `useCart().addToCart(productId, sizeVariantId, quantity?)`, `useNavigate()`, `SizeVariant` type from api.ts
- Produces: Updated ProductCard with variant pills, dynamic pricing, updated Buy Now flow

- [ ] **Step 1: Add selectedVariant state and import SizeVariant type**

Import `SizeVariant` at the top of the file:
```typescript
import type { ProductSummary, SizeVariant } from '../../services/api';
```

Add state after existing state declarations (line 17, after `const [buyingNow, setBuyingNow] = useState(false);`):
```typescript
const [selectedVariant, setSelectedVariant] = useState<SizeVariant>(
  product.variants[0]
);
```

Update the `canQuickAdd` variable to use `selectedVariant`:
```typescript
const canQuickAdd = !!selectedVariant && !outOfStock;
```

- [ ] **Step 2: Update `handleQuickAdd` to use selectedVariant**

Replace lines 23-43 with:
```typescript
const handleQuickAdd = async (e: React.MouseEvent) => {
  if (!selectedVariant) return;
  e.preventDefault();
  e.stopPropagation();
  setAdding(true);
  try {
    await addToCart(product.id, selectedVariant.id);
    setAdded(true);
    setTimeout(() => {
      setAddedExiting(true);
      setTimeout(() => {
        setAdded(false);
        setAddedExiting(false);
      }, 300);
    }, 2000);
  } catch (err) {
    console.error('Quick-add failed:', err);
  } finally {
    setAdding(false);
  }
};
```

- [ ] **Step 3: Update `handleBuyNow` to use selectedVariant and remove api.getProduct call**

Replace lines 45-68 with:
```typescript
const handleBuyNow = async (e: React.MouseEvent) => {
  if (!selectedVariant) return;
  e.preventDefault();
  e.stopPropagation();

  setBuyingNow(true);
  try {
    // variants are already available locally — no need to fetch product detail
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

- [ ] **Step 4: Add pill strip between product name and price**

After the product name `<h3>` closing tag (after line 222) and before the `{hasPrice &&` block (line 224), add the pill strip:

```tsx
{/* Size variant pills */}
{product.variants && product.variants.length > 0 && (
  <div className="mt-2 flex gap-2 overflow-x-auto" style={{ marginBottom: '8px' }}>
    {product.variants.map((v) => (
      <button
        key={v.id}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setSelectedVariant(v);
        }}
        className={`shrink-0 rounded-full border px-3.5 py-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ink ${
          selectedVariant.id === v.id
            ? 'border-gold bg-gold text-cream'
            : 'border-ink-raised bg-ink-raised text-muted hover:border-gold-soft/50 hover:text-cream'
        }`}
        style={{ borderRadius: '999px' }}
      >
        {v.size_ml}ml
      </button>
    ))}
  </div>
)}
```

- [ ] **Step 5: Update price display to use selectedVariant**

Replace the existing price block (lines 224-233) with:

```tsx
{hasPrice && selectedVariant && (
  <div className="mt-2">
    <span className="font-display text-sm font-medium tracking-display text-cream">
      Rs. {selectedVariant.price_pkr.toLocaleString()}
    </span>
    {product.default_variant_id && (
      <span className="ml-1 text-xs font-body text-muted/70">/ piece</span>
    )}
  </div>
)}
```

- [ ] **Step 6: Verify TypeScript compiles**

```bash
cd "/d/AGENTIC_ AI/qasim/E-commerce-website/frontend"
npx tsc --noEmit 2>&1 | head -30
```

Expected: No type errors.

- [ ] **Step 7: Run any existing frontend tests**

```bash
cd "/d/AGENTIC_ AI/qasim/E-commerce-website/frontend"
npm test -- --watch=false 2>&1 | tail -20
```

Expected: All existing tests pass.

- [ ] **Step 8: Commit**

```bash
cd "/d/AGENTIC_ AI/qasim/E-commerce-website"
git add frontend/src/components/product/ProductCard.tsx
git commit -m "feat: add size variant pills with dynamic pricing to ProductCard"
```

---

### Task 4: Backend tests pass (final verification)

- [ ] **Step 1: Run full backend test suite**

```bash
cd "/d/AGENTIC_ AI/qasim/E-commerce-website/backend"
python -m pytest tests/ -v
```

Expected: ALL PASS.

- [ ] **Step 2: Run any frontend build check**

```bash
cd "/d/AGENTIC_ AI/qasim/E-commerce-website/frontend"
npm run build 2>&1 | tail -10
```

Expected: Build succeeds with no errors.
