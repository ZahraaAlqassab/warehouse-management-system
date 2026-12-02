
import { useState, useEffect } from 'react';
import { getProducts, deleteProduct } from '../api/productApi';
import ProductForm from '../components/ProductForm';

/**
 * Displays warehouse products and provides complete
 * product CRUD and search functionality.
 */
export default function Products() {

    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [showForm, setShowForm] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [success, setSuccess] = useState(null);
    const [actionError, setActionError] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        async function fetchProducts() {
            try {
                const data = await getProducts();
                setProducts(data);
            } catch (err) {
                console.error(err);
                setError('Failed to load products.');
            } finally {
                setLoading(false);
            }
        }

        fetchProducts();
    }, []);

    /**
     * Opens the form for creating a new product.
     */
    function handleAddProduct() {
        setSelectedProduct(null);
        setSuccess(null);
        setActionError(null);
        setShowForm(true);
    }

    /**
     * Opens the form for editing an existing product.
     *
     * @param {Object} product The selected product.
     */
    function handleEditProduct(product) {
        setSelectedProduct(product);
        setSuccess(null);
        setActionError(null);
        setShowForm(true);
    }

    /**
     * Adds the newly created product to the product list.
     *
     * @param {Object} product The created product.
     */
    function handleProductCreated(product) {
        setProducts((previous) => [...previous, product]);
        setSearch('');
        setShowForm(false);
        setSelectedProduct(null);
        setSuccess('Product created successfully.');
    }

    /**
     * Reloads products after a successful update.
     */
    async function handleProductUpdated() {
        setShowForm(false);
        setSelectedProduct(null);
        setSuccess('Product updated successfully.');

        try {
            const data = await getProducts();
            setProducts(data);
        } catch (err) {
            console.error(err);
            setSuccess(
                'Product updated. Refresh the page to see the changes.'
            );
        }
    }

    /**
     * Deletes a product after receiving user confirmation.
     *
     * @param {Object} product The product to delete.
     */
    async function handleDeleteProduct(product) {

        const confirmed = window.confirm(
            `Are you sure you want to delete "${product.name}"?`
        );

        if (!confirmed) {
            return;
        }

        setSuccess(null);
        setActionError(null);
        setDeletingId(product.id);

        try {
            await deleteProduct(product.id);

            setProducts((previous) =>
                previous.filter((item) => item.id !== product.id)
            );

            setSuccess('Product deleted successfully.');

        } catch (err) {
            console.error(err);

            if (err.response?.status === 409) {
                setActionError(
                    'This product cannot be deleted because it has related records.'
                );
            } else {
                setActionError('Failed to delete product.');
            }
        } finally {
            setDeletingId(null);
        }
    }

    /**
     * Closes the product form.
     */
    function handleCancel() {
        setShowForm(false);
        setSelectedProduct(null);
    }

    const searchTerm = search.trim().toLowerCase();

    const filteredProducts = products.filter((product) =>
        (product.name ?? '').toLowerCase().includes(searchTerm) ||
        (product.sku ?? '').toLowerCase().includes(searchTerm) ||
        (product.description ?? '').toLowerCase().includes(searchTerm)
    );

    if (loading) {
        return <p>Loading products...</p>;
    }

    if (error) {
        return <div className="alert alert-danger">{error}</div>;
    }

    return (
        <div>

            <div className="d-flex justify-content-between align-items-center">
                <div>
                    <h1>Products</h1>
                    <p>Manage warehouse products.</p>
                </div>

                <button
                    className="btn btn-primary"
                    onClick={handleAddProduct}
                    disabled={showForm || deletingId !== null}
                >
                    + Add Product
                </button>
            </div>

            {success && (
                <div className="alert alert-success mt-3">
                    {success}
                </div>
            )}

            {actionError && (
                <div className="alert alert-danger mt-3">
                    {actionError}
                </div>
            )}

            {showForm && (
                <ProductForm
                    key={selectedProduct?.id ?? 'new'}
                    product={selectedProduct}
                    onProductCreated={handleProductCreated}
                    onProductUpdated={handleProductUpdated}
                    onCancel={handleCancel}
                />
            )}

            <div className="card border-0 shadow-sm mt-4">
                <div className="card-body p-4">

                    <div className="mb-4">
                        <input
                            type="search"
                            className="form-control"
                            placeholder="Search products..."
                            aria-label="Search products"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="table-responsive">
                        <table className="table table-hover align-middle">

                            <thead className="table-light">
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>SKU</th>
                                    <th>Description</th>
                                    <th>Price</th>
                                    <th>Low Stock Threshold</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredProducts.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan="7"
                                            className="text-center text-secondary py-4"
                                        >
                                            No products found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredProducts.map((product) => (
                                        <tr key={product.id}>

                                            <td>{product.id}</td>

                                            <td className="fw-semibold">
                                                {product.name}
                                            </td>

                                            <td>{product.sku}</td>

                                            <td>{product.description}</td>

                                            <td>
                                                {Number(product.price).toFixed(2)} SEK
                                            </td>

                                            <td>
                                                {product.lowStockThreshold}
                                            </td>

                                            <td>
                                                <div className="d-flex gap-2">

                                                    <button
                                                        className="btn btn-outline-primary btn-sm"
                                                        onClick={() =>
                                                            handleEditProduct(product)
                                                        }
                                                        disabled={
                                                            showForm ||
                                                            deletingId !== null
                                                        }
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="btn btn-outline-danger btn-sm"
                                                        onClick={() =>
                                                            handleDeleteProduct(product)
                                                        }
                                                        disabled={
                                                            showForm ||
                                                            deletingId !== null
                                                        }
                                                    >
                                                        {deletingId === product.id
                                                            ? 'Deleting...'
                                                            : 'Delete'}
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>
                                    ))
                                )}
                            </tbody>

                        </table>
                    </div>

                    <p className="text-secondary mb-0">
                        Showing {filteredProducts.length} of {products.length} products
                    </p>

                </div>
            </div>

        </div>
    );
}