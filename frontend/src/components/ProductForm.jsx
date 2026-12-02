
import { useState } from 'react';
import { createProduct, updateProduct } from '../api/productApi';

/**
 * Provides a reusable form for creating and editing
 * warehouse products.
 *
 * @param {Object} props Component properties.
 * @param {Object} props.product Existing product when editing.
 * @param {Function} props.onProductCreated Product creation callback.
 * @param {Function} props.onProductUpdated Product update callback.
 * @param {Function} props.onCancel Form cancellation callback.
 */
export default function ProductForm({
    product,
    onProductCreated,
    onProductUpdated,
    onCancel
}) {

    const isEditing = Boolean(product);

    const [formData, setFormData] = useState({
        name: product?.name ?? '',
        sku: product?.sku ?? '',
        description: product?.description ?? '',
        price: product?.price ?? '',
        lowStockThreshold: product?.lowStockThreshold ?? 10
    });

    const [error, setError] = useState(null);
    const [saving, setSaving] = useState(false);

    /**
     * Updates the form state when an input value changes.
     */
    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    }

    /**
     * Submits the form and creates or updates a product.
     */
    async function handleSubmit(event) {
        event.preventDefault();

        setError(null);

        if (!formData.name.trim() || !formData.sku.trim()) {
            setError('Product name and SKU are required.');
            return;
        }

        setSaving(true);

        try {
            const productData = {
                ...formData,
                name: formData.name.trim(),
                sku: formData.sku.trim(),
                price: Number(formData.price),
                lowStockThreshold: Number(formData.lowStockThreshold)
            };

            if (isEditing) {
                const updatedProduct = await updateProduct(
                    product.id,
                    productData
                );

                onProductUpdated(updatedProduct);

            } else {
                const createdProduct = await createProduct(
                    productData
                );

                onProductCreated(createdProduct);
            }

        } catch (err) {
            if (err.response?.status === 409) {
                setError('A product with this SKU already exists.');
            } else {
                setError(
                    isEditing
                        ? 'Failed to update product.'
                        : 'Failed to create product.'
                );
            }
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="card border-0 shadow-sm mt-4">
            <div className="card-body p-4">

                <h5 className="mb-4">
                    {isEditing ? 'Edit Product' : 'Add New Product'}
                </h5>

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="row g-3">

                        <div className="col-md-6">
                            <label
                                htmlFor="productName"
                                className="form-label"
                            >
                                Product Name
                            </label>

                            <input
                                id="productName"
                                type="text"
                                name="name"
                                className="form-control"
                                value={formData.name}
                                onChange={handleChange}
                                disabled={saving}
                                required
                            />
                        </div>

                        <div className="col-md-6">
                            <label
                                htmlFor="productSku"
                                className="form-label"
                            >
                                SKU
                            </label>

                            <input
                                id="productSku"
                                type="text"
                                name="sku"
                                className="form-control"
                                value={formData.sku}
                                onChange={handleChange}
                                disabled={saving}
                                required
                            />
                        </div>

                        <div className="col-12">
                            <label
                                htmlFor="productDescription"
                                className="form-label"
                            >
                                Description
                            </label>

                            <textarea
                                id="productDescription"
                                name="description"
                                className="form-control"
                                rows="3"
                                value={formData.description}
                                onChange={handleChange}
                                disabled={saving}
                            />
                        </div>

                        <div className="col-md-6">
                            <label
                                htmlFor="productPrice"
                                className="form-label"
                            >
                                Price (SEK)
                            </label>

                            <input
                                id="productPrice"
                                type="number"
                                name="price"
                                className="form-control"
                                min="0"
                                step="0.01"
                                value={formData.price}
                                onChange={handleChange}
                                disabled={saving}
                                required
                            />
                        </div>

                        <div className="col-md-6">
                            <label
                                htmlFor="productThreshold"
                                className="form-label"
                            >
                                Low Stock Threshold
                            </label>

                            <input
                                id="productThreshold"
                                type="number"
                                name="lowStockThreshold"
                                className="form-control"
                                min="0"
                                step="1"
                                value={formData.lowStockThreshold}
                                onChange={handleChange}
                                disabled={saving}
                                required
                            />
                        </div>

                    </div>

                    <div className="d-flex gap-2 mt-4">

                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={saving}
                        >
                            {saving
                                ? 'Saving...'
                                : isEditing
                                    ? 'Update Product'
                                    : 'Save Product'}
                        </button>

                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onCancel}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                    </div>

                </form>

            </div>
        </div>
    );
}