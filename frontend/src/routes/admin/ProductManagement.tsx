import { useState, useEffect, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorMessage from '../../components/ui/ErrorMessage';
import EmptyState from '../../components/ui/EmptyState';
import { useAdmin } from '../../hooks/useAdmin';
import * as api from '../../services/api';
import type { ProductDetail } from '../../services/api';

const ProductManagement = () => {
  const { isAuthenticated, loading: authLoading } = useAdmin();
  const [products, setProducts] = useState<ProductDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<ProductDetail | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Form state
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formStock, setFormStock] = useState(0);
  const [formImage, setFormImage] = useState<File | null>(null);
  const [formVariants, setFormVariants] = useState<{ size_ml: number; price_pkr: number }[]>([
    { size_ml: 30, price_pkr: 0 },
  ]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    try {
      const data = await api.getProducts();
      // Fetch full details for each product
      const details = await Promise.all(
        data.map((p) => api.getProduct(p.id))
      );
      setProducts(details);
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

  useEffect(() => {
    if (isAuthenticated) {
      fetchProducts();
    }
  }, [isAuthenticated, fetchProducts]);

  const resetForm = () => {
    setFormName('');
    setFormDescription('');
    setFormStock(0);
    setFormImage(null);
    setFormVariants([{ size_ml: 30, price_pkr: 0 }]);
    setEditingProduct(null);
    setSaveError(null);
  };

  const openEditForm = (product: ProductDetail) => {
    setEditingProduct(product);
    setFormName(product.name);
    setFormDescription(product.description || '');
    setFormStock(product.stock_quantity);
    setFormImage(null);
    setFormVariants(
      product.variants.map((v) => ({ size_ml: v.size_ml, price_pkr: v.price_pkr }))
    );
    setShowForm(true);
  };

  const handleDelete = async (productId: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.adminDeleteProduct(productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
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
      // For now, we use the form-based creation with multipart
      const formData = new FormData();
      formData.append('name', formName);
      if (formDescription) formData.append('description', formDescription);
      formData.append('stock_quantity', String(formStock));
      formData.append('variants', JSON.stringify(formVariants));
      if (formImage) formData.append('image', formImage);

      if (editingProduct) {
        // Update existing product
        const updated = await api.adminUpdateProduct(editingProduct.id, {
          name: formName,
          description: formDescription || null,
          stock_quantity: formStock,
          variants: JSON.stringify(formVariants),
        });
        setProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? updated : p)));
      } else {
        // Create new product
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
    setFormVariants((prev) => [...prev, { size_ml: 30, price_pkr: 0 }]);
  };

  const updateVariant = (index: number, field: string, value: number) => {
    setFormVariants((prev) =>
      prev.map((v, i) => (i === index ? { ...v, [field]: value } : v))
    );
  };

  const removeVariant = (index: number) => {
    setFormVariants((prev) => prev.filter((_, i) => i !== index));
  };

  if (authLoading) return <LoadingSpinner className="py-20" />;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;

  return (
    <AdminLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-charcoal-800">Product Management</h1>
          <p className="text-sm text-charcoal-500">Add, edit, or remove products</p>
        </div>
        <Button onClick={() => { resetForm(); setShowForm(true); }} variant="primary">
          + Add Product
        </Button>
      </div>

      {/* Product Form Modal */}
      {showForm && (
        <div className="mb-8 rounded-xl border border-cream-200 bg-white p-6">
          <h2 className="mb-4 font-display text-lg font-semibold text-charcoal-800">
            {editingProduct ? 'Edit Product' : 'New Product'}
          </h2>

          {saveError && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{saveError}</div>
          )}

          <form onSubmit={handleSave}>
            <div className="mb-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-charcoal-700">Name</label>
                <input
                  className="input-field"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                  maxLength={200}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-charcoal-700">Stock Quantity</label>
                <input
                  type="number"
                  className="input-field"
                  value={formStock}
                  onChange={(e) => setFormStock(parseInt(e.target.value) || 0)}
                  min={0}
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="mb-1.5 block text-sm font-medium text-charcoal-700">Description</label>
              <textarea
                className="input-field min-h-[80px]"
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
              />
            </div>

            <div className="mb-4">
              <label className="mb-1.5 block text-sm font-medium text-charcoal-700">
                Image (JPEG, PNG, WebP, max 5MB)
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setFormImage(e.target.files?.[0] || null)}
                className="input-field"
              />
            </div>

            {/* Variants */}
            <div className="mb-6">
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-medium text-charcoal-700">Size Variants</label>
                <button
                  type="button"
                  onClick={addVariant}
                  className="text-sm text-gold-600 hover:text-gold-700"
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
                      value={variant.size_ml}
                      onChange={(e) => updateVariant(index, 'size_ml', parseInt(e.target.value) || 0)}
                      min={1}
                    />
                    <span className="text-charcoal-500">ml at Rs.</span>
                    <input
                      type="number"
                      className="input-field w-36"
                      placeholder="Price"
                      value={variant.price_pkr}
                      onChange={(e) => updateVariant(index, 'price_pkr', parseInt(e.target.value) || 0)}
                      min={0}
                    />
                    {formVariants.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeVariant(index)}
                        className="text-red-400 hover:text-red-600"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <Button type="submit" loading={saving}>
                {editingProduct ? 'Update Product' : 'Create Product'}
              </Button>
              <button
                type="button"
                onClick={() => { setShowForm(false); resetForm(); }}
                className="btn-secondary"
              >
                Cancel
              </button>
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
          icon="🧴"
          title="No products yet"
          description="Add your first product to populate the storefront."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-cream-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-cream-200 bg-cream-50">
              <tr>
                <th className="px-4 py-3 font-medium text-charcoal-600">Name</th>
                <th className="px-4 py-3 font-medium text-charcoal-600">Stock</th>
                <th className="px-4 py-3 font-medium text-charcoal-600">Variants</th>
                <th className="px-4 py-3 font-medium text-charcoal-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-b border-cream-100">
                  <td className="px-4 py-3 font-medium text-charcoal-800">{product.name}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${product.stock_quantity > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {product.stock_quantity > 0 ? `${product.stock_quantity} units` : 'Out of Stock'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-charcoal-600">
                    {product.variants.map((v) => `${v.size_ml}ml`).join(', ')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditForm(product)}
                        className="text-sm text-gold-600 hover:text-gold-700"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="text-sm text-red-500 hover:text-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
};

export default ProductManagement;
