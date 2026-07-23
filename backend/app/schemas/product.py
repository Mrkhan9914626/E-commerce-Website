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


class ProductDetail(ProductSummary):
    description: Optional[str] = None
    variants: list[SizeVariant] = []
