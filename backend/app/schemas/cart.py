from pydantic import BaseModel
from typing import Optional


class AddToCartRequest(BaseModel):
    product_id: str
    size_variant_id: str
    quantity: int = 1


class UpdateQuantityRequest(BaseModel):
    quantity: int


class CartItemResponse(BaseModel):
    id: str
    product_id: str
    product_name: str
    size_ml: int
    unit_price_pkr: float
    quantity: int
    subtotal_pkr: float


class CartResponse(BaseModel):
    items: list[CartItemResponse] = []
    total_pkr: float = 0
