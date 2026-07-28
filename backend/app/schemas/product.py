from pydantic import BaseModel
from typing import Optional


class SizeVariant(BaseModel):
    id: str
    size_ml: int
    price_pkr: float


class ProductSummary(BaseModel):
    id: str
    name: str
    image_url: Optional[str] = None
    stock_quantity: int
    is_top_seller: bool = False
    min_price_pkr: Optional[float] = None
    default_variant_id: Optional[str] = None
    variants: list[SizeVariant] = []


class ProductDetail(ProductSummary):
    description: Optional[str] = None
    variants: list[SizeVariant] = []
