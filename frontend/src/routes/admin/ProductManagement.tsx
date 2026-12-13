import { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorMessage from '../../components/ui/ErrorMessage';
import EmptyState from '../../components/ui/EmptyState';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import * as api from '../../services/api';
import type { AdminProductDetail } from '../../services/api';

const PAGE_SIZE = 200;

const ProductManagement = () => {
  const [products, setProducts] = useState<AdminProductDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProductDetail | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{ id: string; name: string } | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formImage, setFormImage] = useState<File | null>(null);
  const [formIsTopSeller, setFormIsTopSeller] = useState(false);
  const [formVariants, setFormVariants] = useState<
    { id?: string; size_ml: number; price_pkr: number; stock_quantity: number }[]
  >([{ size_ml: 30, price_pkr: 0, stock_quantity: 0 }]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    try {
      // One admin call, with exact per-variant stock. This previously
      // fetched the list then every product detail individually.
      const data = await api.adminGetProducts(0, PAGE_SIZE);
      setProducts(data);
      setHasMore(data.length === PAGE_SIZE);
    } catch (err) {
      if (err instanceof api.ApiError) {
        setError(err.message);
      } else {
        setError('Failed to load products');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const next = await api.adminGetProducts(products.length, PAGE_SIZE);
      setProducts((current) => [...current, ...next]);
      setHasMore(next.length === PAGE_SIZE);
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : 'Failed to load products');
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const resetForm = () => {
    setFormName('');
    setFormDescription('');
    setFormImage(null);
    setFormIsTopSeller(false);
    setFormVariants([{ size_ml: 30, price_pkr: 0, stock_quantity: 0 }]);
    setEditingProduct(null);
    setSaveError(null);
  };

  const openEditForm = (product: AdminProductDetail) => {
    setEditingProduct(product);
    setFormName(product.name);
    setFormDescription(product.description || '');
    setFormImage(null);
    setFormIsTopSeller(product.is_top_seller);
    setFormVariants(
      product.variants.map((v) => ({
        id: v.id,
        size_ml: v.size_ml,
        price_pkr: v.price_pkr,
        stock_quantity: v.stock_quantity,
      }))
    );
    setShowForm(true);
  };

  const handleDelete = async (productId: string) => {
    try {
      // Products with order history are archived server-side rather than
      // deleted, so they disappear from the storefront either way.
      await api.adminDeleteProduct(productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      if (editingProduct?.id === productId) {
        setEditingProduct(null);
        setShowForm(false);
      }
    } catch (err) {
      if (err instanceof api.ApiError) {
        alert(err.message);
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);

    try {
      const formData = new FormData();
      formData.append('name', formName);
      if (formDescription) formData.append('description', formDescription);
      formData.append('variants', JSON.stringify(formVariants));
      if (formImage) formData.append('image', formImage);

      if (editingProduct) {
        const variants = formVariants.map((variant) => {
          const original = editingProduct.variants.find((v) => v.id === variant.id);
          if (!original) return variant;
          if (original.stock_quantity === variant.stock_quantity) {
            return { id: variant.id, size_ml: variant.size_ml, price_pkr: variant.price_pkr };
          }
          return { ...variant, expected_stock_quantity: original.stock_quantity };
        });
        const updated = await api.adminUpdateProduct(editingProduct.id, {
          name: formName,
          description: formDescription || null,
          is_top_seller: formIsTopSeller,
          variants,
        });
        setProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? updated : p)));
      } else {
        const created = await api.adminCreateProduct(formData);
        setProducts((prev) => [...prev, created]);
      }

      resetForm();
      setShowForm(false);
    } catch (err) {
      if (err instanceof api.ApiError) {
        setSaveError(err.message);
      } else {
        setSaveError('Failed to save product');
      }
    } finally {
      setSaving(false);
    }
  };

  const addVariant = () => {
    setFormVariants((prev) => [...prev, { size_ml: 30, price_pkr: 0, stock_quantity: 0 }]);
  };

  const updateVariant = (index: number, field: string, value: number) => {
    setFormVariants((prev) =>
      prev.map((v, i) => (i === index ? { ...v, [field]: value } : v))
    );
  };

  const removeVariant = (index: number) => {
    setFormVariants((prev) => prev.filter((_, i) => i !== index));
  };


  return (
    <AdminLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-display-3 font-semibold text-cream">Product Management</h1>
          <p className="text-sm text-muted font-body mt-1">Add, edit, or remove products</p>
        </div>
        <Button onClick={() => { resetForm(); setShowForm(true); }} variant="primary" size="sm">
          + Add Product
        </Button>
      </div>

      {/* Product Form Modal */}
      {showForm && (
        <div className="mb-8 border border-gold-soft/20 bg-ink-raised p-6" style={{ borderRadius: '3px' }}>
          <h2 className="mb-5 font-display text-lg font-semibold text-cream tracking-display">
            {editingProduct ? 'Edit Product' : 'New Product'}
          </h2>

          {saveError && (
            <div className="mb-4 border border-red-800 bg-red-900/20 p-3 text-sm text-red-300" style={{ borderRadius: '2px' }}>{saveError}</div>
          )}

          <form onSubmit={handleSave}>
            <div className="mb-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="product-name"
                  className="mb-1.5 block text-sm font-body font-medium text-cream"
                >
                  Name
                </label>
                <input
                  id="product-name"
                  className="input-field"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                  maxLength={200}
                />
              </div>
            </div>

            <div className="mb-4">
              <label
                htmlFor="product-description"
                className="mb-1.5 block text-sm font-body font-medium text-cream"
              >
                Description
              </label>
              <textarea
                id="product-description"
                className="input-field min-h-[80px]"
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
              />
            </div>

            <div className="mb-4">
              <label
                htmlFor="product-image"
                className="mb-1.5 block text-sm font-body font-medium text-cream"
              >
                Image (JPEG, PNG, WebP, max 5MB)
              </label>
              <input
                id="product-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setFormImage(e.target.files?.[0] || null)}
                className="input-field"
              />
            </div>

            {/* Top Seller Toggle */}
            <div className="mb-4 flex items-center gap-3 rounded-sharp border border-gold-soft/15 bg-ink p-4">
              <button
                type="button"
                role="switch"
                aria-checked={formIsTopSeller}
                aria-labelledby="top-seller-label"
                onClick={() => setFormIsTopSeller(!formIsTopSeller)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ink ${
                  formIsTopSeller
                    ? 'border-gold bg-gold/20'
                    : 'border-gold-soft/30 bg-ink-raised'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full transition-transform duration-200 ${
                    formIsTopSeller ? 'translate-x-[14px] bg-gold' : 'translate-x-[3px] bg-muted'
                  }`}
                />
              </button>
              <div>
                <span
                  id="top-seller-label"
                  className="block text-sm font-body font-medium text-cream"
                >
                  Top Seller
                </span>
                <p className="text-xs text-muted/60">
                  {formIsTopSeller
                    ? 'This product will appear in the Top Sellers section'
                    : 'Toggle to feature this product as a Top Seller'}
                </p>
              </div>
            </div>

            {/* Variants */}
            <div className="mb-6">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-body font-medium text-cream">Size Variants</span>
                <button
                  type="button"
                  onClick={addVariant}
                  className="text-xs font-body font-medium uppercase tracking-wider text-gold hover:text-gold-300"
                >
                  + Add Variant
                </button>
              </div>
              <div className="space-y-2">
                {formVariants.map((variant, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <input
                      type="number"
                      className="input-field w-24"
                      placeholder="ml"
                      aria-label={`Size in millilitres for variant ${index + 1}`}
                      value={variant.size_ml}
                      onChange={(e) => updateVariant(index, 'size_ml', parseInt(e.target.value) || 0)}
                      min={1}
                    />
                    <span className="text-muted text-sm">ml at Rs.</span>
                    <input
                      type="number"
                      className="input-field w-32"
                      placeholder="Price"
                      aria-label={`Price for the ${variant.size_ml}ml size`}
                      value={variant.price_pkr}
                      onChange={(e) => updateVariant(index, 'price_pkr', parseInt(e.target.value) || 0)}
                      min={0}
                    />
                    <span className="text-muted text-sm">stock</span>
                    <input
                      type="number"
                      className="input-field w-24"
                      placeholder="Qty"
                      aria-label={`Stock for the ${variant.size_ml}ml size`}
                      value={variant.stock_quantity}
                      onChange={(e) =>
                        updateVariant(index, 'stock_quantity', parseInt(e.target.value) || 0)
                      }
                      min={0}
                    />
                    {formVariants.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeVariant(index)}
                        className="text-red-400 hover:text-red-300 text-sm"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <Button type="submit" loading={saving} size="sm">
                {editingProduct ? 'Update Product' : 'Create Product'}
              </Button>
              <button
                type="button"
                onClick={() => { setShowForm(false); resetForm(); }}
                className="btn-secondary py-2 px-4 text-xs"
              >
                Cancel
              </button>
              {editingProduct && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete({ id: editingProduct.id, name: editingProduct.name })}
                  className="ml-auto rounded-sm border border-red-800/50 bg-red-900/10 px-4 py-2 text-xs font-body font-medium uppercase tracking-wider text-red-400 transition-colors hover:bg-red-900/20 hover:text-red-300"
                >
                  Delete Product
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Product List */}
      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchProducts} />
      ) : products.length === 0 ? (
        <EmptyState
          icon="◇"
          title="No products yet"
          description="Add your first product to populate the storefront."
        />
      ) : (
        <div className="overflow-x-auto border border-gold-soft/20 bg-ink-raised" style={{ borderRadius: '3px' }}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gold-soft/20 bg-ink-raised">
              <tr>
                <th className="px-4 py-3 font-body font-medium text-muted uppercase tracking-wider text-xs">Name</th>
                <th className="px-4 py-3 font-body font-medium text-muted uppercase tracking-wider text-xs">Top Seller</th>
                <th className="px-4 py-3 font-body font-medium text-muted uppercase tracking-wider text-xs">Stock</th>
                <th className="px-4 py-3 font-body font-medium text-muted uppercase tracking-wider text-xs">Variants</th>
                <th className="px-4 py-3 font-body font-medium text-muted uppercase tracking-wider text-xs">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-b border-gold-soft/10">
                  <td className="px-4 py-3 font-body text-cream">{product.name}</td>
                  <td className="px-4 py-3">
                    {product.is_top_seller ? (
                      <span className="badge bg-gold/15 text-gold border border-gold-soft/40">★ Top Seller</span>
                    ) : (
                      <span className="text-muted/40 text-xs">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${product.total_stock > 0 ? 'bg-green-900/30 text-green-400 border border-green-800' : 'bg-red-900/30 text-red-400 border border-red-800'}`}>
                      {product.total_stock > 0 ? `${product.total_stock} units` : 'Out of Stock'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted font-body text-sm">
                    {product.variants.map((v) => `${v.size_ml}ml`).join(', ')}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => openEditForm(product)}
                      className="text-xs font-body font-medium uppercase tracking-wider text-gold hover:text-gold-300 transition-colors"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {hasMore && !loading && <button onClick={loadMore} disabled={loadingMore} className="btn-secondary mt-6 px-6 py-3">Load more products</button>}

      {/* Delete confirmation dialog */}
      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Product"
        message={`Are you sure you want to delete "${confirmDelete?.name}"? This action cannot be undone.`}
        confirmLabel="Yes, Delete Product"
        cancelLabel="Cancel"
        variant="danger"
        loading={false}
        onConfirm={() => {
          if (confirmDelete) {
            handleDelete(confirmDelete.id);
            setConfirmDelete(null);
          }
        }}
        onCancel={() => setConfirmDelete(null)}
      />
    </AdminLayout>
  );
};

export default ProductManagement;
