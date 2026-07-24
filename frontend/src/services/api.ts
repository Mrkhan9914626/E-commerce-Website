const API_BASE = '/api';

interface RequestOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
}

class ApiError extends Error {
  status: number;
  code: string;
  fields?: Record<string, string>;

  constructor(message: string, status: number, code: string, fields?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, headers = {} } = options;

  const isFormData = body instanceof FormData;

  const config: RequestInit = {
    method,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...headers,
    },
    credentials: 'include',
  };

  if (body && method !== 'GET') {
    config.body = isFormData ? body : JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, config);

  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch {
      throw new ApiError('An unexpected error occurred', response.status, 'UNKNOWN');
    }
    // Handle structured error envelope: { error: { code, message, field } }
    const err = errorData?.error || errorData;
    throw new ApiError(
      err?.message || err?.detail || 'An unexpected error occurred',
      response.status,
      err?.code || 'UNKNOWN',
      err?.field ? { [err.field]: err.message } : undefined
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

// ─── Public API ────────────────────────────────────────

export interface ProductSummary {
  id: string;
  name: string;
  image_url: string | null;
  stock_quantity: number;
  is_top_seller: boolean;
  min_price_pkr: number | null;
  default_variant_id: string | null;
}

export interface SizeVariant {
  id: string;
  size_ml: number;
  price_pkr: number;
}

export interface ProductDetail extends ProductSummary {
  description: string | null;
  variants: SizeVariant[];
}

export interface AddToCartRequest {
  product_id: string;
  size_variant_id: string;
  quantity: number;
}

export interface UpdateQuantityRequest {
  quantity: number;
}

export interface CartItemResponse {
  id: string;
  product_id: string;
  product_name: string;
  size_ml: number;
  unit_price_pkr: number;
  quantity: number;
  subtotal_pkr: number;
}

export interface CartResponse {
  items: CartItemResponse[];
  total_pkr: number;
}

export interface PlaceOrderRequest {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
}

export interface OrderConfirmation {
  order_id: string;
  status: string;
  total_pkr: number;
  line_items: OrderLineItem[];
}

export interface OrderLineItem {
  product_name: string;
  size_ml: number;
  unit_price_pkr: number;
  quantity: number;
  subtotal_pkr: number;
}

export interface OrderSummary {
  order_id: string;
  customer_name: string;
  status: string;
  total_pkr: number;
  created_at: string;
}

export interface OrderDetail extends OrderSummary {
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  notes: string | null;
  line_items: OrderLineItem[];
}

// ─── Admin API ──────────────────────────────────────────

export interface AdminLoginRequest {
  username: string;
  password: string;
}

export interface AdminLoginResponse {
  message: string;
  username: string;
}

export interface AdminProfile {
  id: string;
  username: string;
  must_change_password: boolean;
}

export interface UpdateOrderStatusRequest {
  status: string;
}

export interface ReviewResponse {
  id: string;
  customer_name: string;
  rating: number;
  title: string | null;
  content: string;
  created_at: string;
}

export interface ReviewCreateRequest {
  customer_name: string;
  customer_email?: string;
  rating: number;
  title?: string;
  content: string;
}

// ─── API Functions ──────────────────────────────────────

// Products
export const getProducts = () => request<ProductSummary[]>('/products');

export const getProduct = (id: string) => request<ProductDetail>(`/products/${id}`);

// Cart
export const getCart = () => request<CartResponse>('/cart');

export const addToCart = (data: AddToCartRequest) =>
  request<CartResponse>('/cart', { method: 'POST', body: data });

export const updateCartItemQuantity = (itemId: string, data: UpdateQuantityRequest) =>
  request<CartResponse>(`/cart/items/${itemId}`, { method: 'PATCH', body: data });

export const removeCartItem = (itemId: string) =>
  request<CartResponse>(`/cart/items/${itemId}`, { method: 'DELETE' });

// Orders
export const placeOrder = (data: PlaceOrderRequest) =>
  request<OrderConfirmation>('/orders', { method: 'POST', body: data });

export const lookupOrder = (orderId: string) =>
  request<OrderDetail>(`/orders/lookup/${orderId}`);

// Admin Auth
export const adminLogin = (data: AdminLoginRequest) =>
  request<AdminLoginResponse>('/admin/login', { method: 'POST', body: data });

export const adminRefresh = () =>
  request<{ message: string }>('/admin/refresh', { method: 'POST' });

export const adminLogout = () =>
  request<{ message: string }>('/admin/logout', { method: 'POST' });

export const getCurrentAdmin = () => request<AdminProfile>('/admin/me');

export const changePassword = (data: {
  current_password: string;
  new_password: string;
  new_username?: string;
}) => request<AdminProfile>('/admin/change-password', { method: 'POST', body: data });

// Admin Products
export const adminCreateProduct = (formData: FormData) =>
  request<ProductDetail>('/admin/products', { method: 'POST', headers: {}, body: formData });

export const adminUpdateProduct = (id: string, data: Record<string, unknown>) =>
  request<ProductDetail>(`/admin/products/${id}`, { method: 'PUT', body: data });

export const adminDeleteProduct = (id: string) =>
  request<void>(`/admin/products/${id}`, { method: 'DELETE' });

export const adminGetOrders = () =>
  request<OrderSummary[]>('/admin/orders');

export const adminGetOrder = (id: string) =>
  request<OrderDetail>(`/admin/orders/${id}`);

export const adminUpdateOrderStatus = (id: string, data: UpdateOrderStatusRequest) =>
  request<OrderDetail>(`/admin/orders/${id}`, { method: 'PATCH', body: data });

// Top Sellers
export const getTopSellers = (limit = 5) =>
  request<ProductSummary[]>(`/products/top-sellers?limit=${limit}`);

// Reviews
export const getReviews = () =>
  request<ReviewResponse[]>('/reviews');

export const submitReview = (data: ReviewCreateRequest) =>
  request<ReviewResponse>('/reviews', { method: 'POST', body: data });

// Contact
export const submitContactForm = (data: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) => request<{ id: string; name: string; email: string; subject: string; message: string; created_at: string }>(
  '/contact', { method: 'POST', body: data }
);

// Admin Contact Messages
export const adminGetContactMessages = () =>
  request<Array<{ id: string; name: string; email: string; subject: string; created_at: string }>>('/admin/contact-messages');

export const adminGetContactMessage = (id: string) =>
  request<{ id: string; name: string; email: string; subject: string; message: string; created_at: string }>(`/admin/contact-messages/${id}`);

export const adminDeleteContactMessage = (id: string) =>
  request<void>(`/admin/contact-messages/${id}`, { method: 'DELETE' });

export { ApiError };
