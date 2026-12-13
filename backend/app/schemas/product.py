from typing import Optional

from pydantic import BaseModel, Field

# Below this, the storefront says "only a few left" without naming a number.
LOW_STOCK_THRESHOLD = 5


class SizeVariant(BaseModel):
    """A size option as the storefront sees it.

    Deliberately carries availability rather than a count: exact stock levels
    let a competitor track sales velocity by polling the public API.
    """

    id: str
    size_ml: int
    price_pkr: float
    in_stock: bool = True
    low_stock: bool = False


class ProductSummary(BaseModel):
    id: str
    name: str
    image_url: Optional[str] = None
    in_stock: bool = True
    is_top_seller: bool = False
    min_price_pkr: Optional[float] = None
    default_variant_id: Optional[str] = None
    variants: list[SizeVariant] = []


class ProductDetail(ProductSummary):
    description: Optional[str] = None
    variants: list[SizeVariant] = []


# ─── Admin views: exact numbers, behind authentication ──────────────────

class AdminSizeVariant(BaseModel):
    id: str
    size_ml: int
    price_pkr: float
    stock_quantity: int


class AdminProductDetail(BaseModel):
    id: str
    name: str
    image_url: Optional[str] = None
    description: Optional[str] = None
    is_top_seller: bool = False
    is_archived: bool = False
    total_stock: int = 0
    variants: list[AdminSizeVariant] = []


class VariantInput(BaseModel):
    """A size variant as submitted by the admin form.

    `id` is present for existing variants and absent for new ones; it is what
    lets the server update the right row instead of matching by position.
    """

    id: Optional[str] = None
    size_ml: int = Field(gt=0, le=10_000)
    price_pkr: float = Field(ge=0, le=10_000_000)
    stock_quantity: Optional[int] = Field(default=None, ge=0, le=1_000_000)
    expected_stock_quantity: Optional[int] = Field(default=None, ge=0)


class AdminProductUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=5000)
    is_top_seller: Optional[bool] = None
    variants: Optional[list[VariantInput]] = None
