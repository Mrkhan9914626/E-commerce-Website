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

// Only one refresh is ever in flight; concurrent 401s share the same attempt.
let refreshInFlight: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = fetch(`${API_BASE}/admin/refresh`, {
      method: 'POST',
      credentials: 'include',
    })
      .then((r) => r.ok)
      .catch(() => false)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

async function request<T>(
  endpoint: string,
  options: RequestOptions = {},
  allowRetry = true
): Promise<T> {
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

  // An expired 15-minute access token shouldn't log an admin out mid-task:
  // refresh once, then replay the original request.
  if (
    response.status === 401 &&
    allowRetry &&
    endpoint.startsWith('/admin/') &&
    endpoint !== '/admin/login' &&
    endpoint !== '/admin/refresh'
  ) {
    if (await refreshSession()) {
      return request<T>(endpoint, options, false);
    }
  }

  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch {
      throw new ApiError('An unexpected error occurred', response.status, 'UNKNOWN');
    }
    // Handle structured error envelope from FastAPI.
    // FastAPI wraps HTTPException detail in { detail: { error: { code, message } } },
    // so try the nested error object first, then the detail itself, then the whole payload.
    const err =
      errorData?.error ||
      errorData?.detail?.error ||
      errorData?.detail ||
      errorData;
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
  /** True when at least one size is available. The storefront API never
   *  exposes exact counts — competitors could poll them to track sales. */
  in_stock: boolean;
  is_top_seller: boolean;
  min_price_pkr: number | null;
  default_variant_id: string | null;
  variants: SizeVariant[];
}

export interface SizeVariant {
  id: string;
  size_ml: number;
  price_pkr: number;
  in_stock: boolean;
  low_stock: boolean;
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

export interface SizeVariantInfo {
  id: string;
  size_ml: number;
  price_pkr: number;
}

export interface CartItemResponse {
  id: string;
  product_id: string;
  size_variant_id: string;
  product_name: string;
  size_ml: number;
  unit_price_pkr: number;
  quantity: number;
  subtotal_pkr: number;
  available_variants: SizeVariantInfo[];
}

export interface CartResponse {
  items: CartItemResponse[];
  total_pkr: number;
}

// Sent to the server. Deliberately carries no price, name or size: the
// server prices every line from the database at order time.
export interface DirectItem {
  size_variant_id: string;
  quantity: number;
}

// Client-side only. Carries the display data the checkout summary renders
// while the customer fills in the form; never trusted by the server.
export interface BuyNowDraftItem {
  product_id: string;
  size_variant_id: string;
  product_name: string;
  size_ml: number;
  unit_price_pkr: number;
  quantity: number;
}

export interface PlaceOrderRequest {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  direct_items?: DirectItem[];
  expected_total_pkr?: number;
}

export interface OrderConfirmation {
  order_id: string;
  status: string;
  total_pkr: number;
  customer_name: string;
  customer_email: string;
  delivery_address: string;
  payment_method: string;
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

export interface OrderTracking {
  order_id: string;
  status: string;
  total_pkr: number;
  created_at: string;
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
export const getProducts = (offset = 0, limit = 100) =>
  request<ProductSummary[]>(`/products?limit=${limit}&offset=${offset}`);

export const getProduct = (id: string) => request<ProductDetail>(`/products/${id}`);

// Cart
export const getCart = () => request<CartResponse>('/cart');

export const addToCart = (data: AddToCartRequest) =>
  request<CartResponse>('/cart', { method: 'POST', body: data });

export const updateCartItemQuantity = (itemId: string, data: UpdateQuantityRequest) =>
  request<CartResponse>(`/cart/items/${itemId}`, { method: 'PATCH', body: data });

export const removeCartItem = (itemId: string) =>
  request<CartResponse>(`/cart/items/${itemId}`, { method: 'DELETE' });

export const clearCart = () =>
  request<{ message: string }>('/cart', { method: 'DELETE' });

// Orders
export const placeOrder = (data: PlaceOrderRequest, idempotencyKey?: string) =>
  request<OrderConfirmation>('/orders', { method: 'POST', body: data, headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {} });

export const lookupOrder = (orderId: string) =>
  request<OrderTracking>(`/orders/lookup/${encodeURIComponent(orderId)}`);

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

// Admin Products — these carry exact stock, unlike the storefront schema.
export interface AdminSizeVariant {
  id: string;
  size_ml: number;
  price_pkr: number;
  stock_quantity: number;
}

export interface AdminProductDetail {
  id: string;
  name: string;
  image_url: string | null;
  description: string | null;
  is_top_seller: boolean;
  is_archived: boolean;
  total_stock: number;
  variants: AdminSizeVariant[];
}

export const adminGetProducts = (offset = 0, limit = 200) =>
  request<AdminProductDetail[]>(`/admin/products?limit=${limit}&offset=${offset}`);

export const adminGetProduct = (id: string) =>
  request<AdminProductDetail>(`/admin/products/${id}`);

export const adminCreateProduct = (formData: FormData) =>
  request<AdminProductDetail>('/admin/products', { method: 'POST', headers: {}, body: formData });

export const adminUpdateProduct = (id: string, data: Record<string, unknown>) =>
  request<AdminProductDetail>(`/admin/products/${id}`, { method: 'PUT', body: data });

export const adminDeleteProduct = (id: string) =>
  request<void>(`/admin/products/${id}`, { method: 'DELETE' });

export const adminGetOrders = (offset = 0, limit = 100) =>
  request<OrderSummary[]>(`/admin/orders?limit=${limit}&offset=${offset}`);

export const adminGetOrder = (id: string) =>
  request<OrderDetail>(`/admin/orders/${id}`);

export const adminUpdateOrderStatus = (id: string, data: UpdateOrderStatusRequest) =>
  request<OrderDetail>(`/admin/orders/${id}`, { method: 'PATCH', body: data });

export const adminDeleteOrder = (id: string) =>
  request<{ message: string }>(`/admin/orders/${id}`, { method: 'DELETE' });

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
  phone?: string;
  email?: string;
  subject?: string;
  message: string;
}) => request<{ id: string; name: string; phone?: string; email?: string; subject?: string; message: string; created_at: string }>(
  '/contact', { method: 'POST', body: data }
);

// Admin Contact Messages
export const adminGetContactMessages = () =>
  request<Array<{ id: string; name: string; email?: string; phone?: string; subject?: string; created_at: string }>>('/admin/contact-messages');

export const adminGetContactMessage = (id: string) =>
  request<{ id: string; name: string; email?: string; phone?: string; subject?: string; message: string; created_at: string }>(`/admin/contact-messages/${id}`);

export const adminDeleteContactMessage = (id: string) =>
  request<void>(`/admin/contact-messages/${id}`, { method: 'DELETE' });

// Admin Reviews
export interface AdminReview extends ReviewResponse {
  is_approved: boolean;
  customer_email: string | null;
}

export const adminGetReviews = () => request<AdminReview[]>('/admin/reviews');

export const adminSetReviewApproval = (id: string, isApproved: boolean) =>
  request<AdminReview>(`/admin/reviews/${id}`, {
    method: 'PATCH',
    body: { is_approved: isApproved },
  });

export const adminDeleteReview = (id: string) =>
  request<void>(`/admin/reviews/${id}`, { method: 'DELETE' });

// ─── Dashboard ─────────────────────────────────────────

export interface WeeklyRevenuePoint {
  day: string;
  amount: number;
}

export interface MonthlyRevenuePoint {
  month: string;
  amount: number;
}

export interface YearlyRevenuePoint {
  year: string;
  amount: number;
}

export interface RevenueChart {
  weekly: WeeklyRevenuePoint[];
  monthly: MonthlyRevenuePoint[];
  yearly: YearlyRevenuePoint[];
}

export interface KPIData {
  total_revenue_current: number;
  revenue_change_pct: number;
  total_orders: number;
  orders_change_pct: number;
  total_customers: number;
  customers_change_pct: number;
  avg_order_value: number;
  avg_order_value_change_pct: number;
}

export interface RecentOrder {
  order_id: string;
  customer_name: string;
  status: string;
  total: number;
  created_at: string;
}

export interface DashboardResponse {
  kpis: KPIData;
  revenue_chart: RevenueChart;
  recent_orders: RecentOrder[];
  unread_messages_count: number;
}

export interface FrequentCustomer {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  total_orders: number;
  total_spent_pkr: number;
  avg_order_value_pkr: number;
  last_order_date: string;
}

export const getDashboard = () =>
  request<DashboardResponse>('/admin/dashboard');

export const getFrequentCustomers = (minOrders: number) =>
  request<FrequentCustomer[]>(`/admin/frequent-customers?min_orders=${minOrders}`);

export { ApiError };
