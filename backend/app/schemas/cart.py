
from pydantic import BaseModel, Field


class AddToCartRequest(BaseModel):
    product_id: str
    size_variant_id: str
    quantity: int = Field(default=1, gt=0, le=50)


class UpdateQuantityRequest(BaseModel):
    quantity: int = Field(gt=0, le=50)


class SizeVariantInfo(BaseModel):
    id: str
    size_ml: int
    price_pkr: float


class CartItemResponse(BaseModel):
    id: str
    product_id: str
    size_variant_id: str = ""
    product_name: str
    size_ml: int
    unit_price_pkr: float
    quantity: int
    subtotal_pkr: float
    available_variants: list[SizeVariantInfo] = []


class CartResponse(BaseModel):
    items: list[CartItemResponse] = []
    total_pkr: float = 0


class MessageResponse(BaseModel):
    message: str
