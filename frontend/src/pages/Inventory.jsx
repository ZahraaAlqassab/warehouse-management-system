
import { useState, useEffect, useCallback } from 'react';
import { getProducts } from '../api/productApi';
import { getInventoryByProductId } from '../api/inventoryApi';
import StockForm from '../components/StockForm';

/**
 * Displays warehouse inventory and provides stock management,
 * product searching, and stock status filtering.
 */
export default function Inventory() {

    const [inventory, setInventory] = useState([]);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [stockMode, setStockMode] = useState('add');

    /**
     * Retrieves products and their associated inventory records.
     */
    const fetchInventory = useCallback(async () => {

        const products = await getProducts();

        const inventoryData = await Promise.all(
            products.map(async (product) => {

                try {

                    const stock =
                        await getInventoryByProductId(product.id);

                    return {
                        ...product,
                        quantity: stock.quantity
                    };

                } catch (err) {

                    if (err.response?.status === 404) {

                        return {
                            ...product,
                            quantity: null
                        };
                    }

                    throw err;
                }
            })
        );

        setInventory(inventoryData);

    }, []);

    /**
     * Loads inventory when the page is mounted.
     */
    useEffect(() => {

        async function loadInventory() {

            try {

                await fetchInventory();

            } catch (err) {

                console.error(err);
                setError('Failed to load inventory.');

            } finally {

                setLoading(false);
            }
        }

        loadInventory();

    }, [fetchInventory]);

    /**
     * Opens the stock form for the selected operation.
     *
     * @param {Object} product - The selected product.
     * @param {string} mode - The stock operation mode.
     */
    function handleStockAction(product, mode) {

        setSuccess(null);
        setError(null);
        setStockMode(mode);
        setSelectedProduct(product);
    }

    /**
     * Refreshes inventory after a successful stock operation.
     */
    async function handleStockUpdated() {

        const message = stockMode === 'remove'
            ? 'Stock removed successfully.'
            : 'Stock added successfully.';

        setRefreshing(true);
        setSelectedProduct(null);
        setSuccess(message);

        try {

            await fetchInventory();

        } catch (err) {

            console.error(err);

            setError(
                'Stock was updated, but inventory could not be refreshed. Please reload the page.'
            );

        } finally {

            setRefreshing(false);
        }
    }

    /**
     * Closes the stock form without changing inventory.
     */
    function handleCancel() {

        setSelectedProduct(null);
    }

    /**
     * Determines the stock status of a product.
     *
     * @param {Object} product - The inventory product.
     * @returns {Object} The status value, label, and Bootstrap class.
     */
    function getStockStatus(product) {

        if (product.quantity === null) {

            return {
                value: 'unknown',
                label: 'Unknown',
                className: 'bg-secondary'
            };
        }

        if (product.quantity === 0) {

            return {
                value: 'out-of-stock',
                label: 'Out of Stock',
                className: 'bg-danger'
            };
        }

        if (product.quantity <= product.lowStockThreshold) {

            return {
                value: 'low-stock',
                label: 'Low Stock',
                className: 'bg-warning text-dark'
            };
        }

        return {
            value: 'in-stock',
            label: 'In Stock',
            className: 'bg-success'
        };
    }

    /**
     * Resets all search and filtering options.
     */
    function handleResetFilters() {

        setSearch('');
        setStatusFilter('all');
    }

    /**
     * Filters inventory by product name, SKU, and stock status.
     */
    const searchTerm = search.trim().toLowerCase();

    const filteredInventory = inventory.filter((product) => {

        const matchesSearch =
            (product.name ?? '')
                .toLowerCase()
                .includes(searchTerm) ||

            (product.sku ?? '')
                .toLowerCase()
                .includes(searchTerm);

        const matchesStatus =
            statusFilter === 'all' ||
            getStockStatus(product).value === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const actionsDisabled =
        selectedProduct !== null ||
        refreshing ||
        error !== null;

    if (loading) {
        return <p>Loading inventory...</p>;
    }

    return (

        <div>

            <div className="mb-4">

                <h1>Inventory Management</h1>

                <p className="text-muted">
                    Manage and monitor warehouse stock levels.
                </p>

            </div>

            {success && (
                <div className="alert alert-success">
                    {success}
                </div>
            )}

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {refreshing && (
                <p className="text-muted">
                    Refreshing inventory...
                </p>
            )}

            {selectedProduct && (

                <StockForm
                    key={`${selectedProduct.id}-${stockMode}`}
                    product={selectedProduct}
                    mode={stockMode}
                    onStockUpdated={handleStockUpdated}
                    onCancel={handleCancel}
                />
            )}

            <div className="card shadow-sm">

                <div className="card-body">

                    <div className="row g-3 mb-4 align-items-end">

                        <div className="col-md-6">

                            <label
                                htmlFor="inventorySearch"
                                className="form-label"
                            >
                                Search Products
                            </label>

                            <input
                                id="inventorySearch"
                                type="search"
                                className="form-control"
                                placeholder="Search by product name or SKU..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                            />

                        </div>

                        <div className="col-md-4">

                            <label
                                htmlFor="statusFilter"
                                className="form-label"
                            >
                                Stock Status
                            </label>

                            <select
                                id="statusFilter"
                                className="form-select"
                                value={statusFilter}
                                onChange={(event) =>
                                    setStatusFilter(event.target.value)
                                }
                            >
                                <option value="all">
                                    All Statuses
                                </option>

                                <option value="in-stock">
                                    In Stock
                                </option>

                                <option value="low-stock">
                                    Low Stock
                                </option>

                                <option value="out-of-stock">
                                    Out of Stock
                                </option>

                                <option value="unknown">
                                    Unknown
                                </option>

                            </select>

                        </div>

                        <div className="col-md-2">

                            <button
                                type="button"
                                className="btn btn-outline-secondary w-100"
                                onClick={handleResetFilters}
                            >
                                Reset
                            </button>

                        </div>

                    </div>

                    <div className="table-responsive">

                        <table className="table table-hover align-middle">

                            <thead className="table-light">

                                <tr>
                                    <th>ID</th>
                                    <th>Product</th>
                                    <th>SKU</th>
                                    <th>Quantity</th>
                                    <th>Low Stock Threshold</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>

                            </thead>

                            <tbody>

                                {filteredInventory.length === 0 ? (

                                    <tr>
                                        <td
                                            colSpan="7"
                                            className="text-center text-muted"
                                        >
                                            No matching inventory records found.
                                        </td>
                                    </tr>

                                ) : (

                                    filteredInventory.map((product) => {

                                        const status =
                                            getStockStatus(product);

                                        return (

                                            <tr key={product.id}>

                                                <td>{product.id}</td>

                                                <td>{product.name}</td>

                                                <td>{product.sku}</td>

                                                <td>
                                                    <strong>
                                                        {product.quantity ?? 'N/A'}
                                                    </strong>
                                                </td>

                                                <td>
                                                    {product.lowStockThreshold}
                                                </td>

                                                <td>

                                                    <span
                                                        className={`badge ${status.className}`}
                                                    >
                                                        {status.label}
                                                    </span>

                                                </td>

                                                <td>

                                                    <div className="d-flex flex-wrap gap-2">

                                                        <button
                                                            type="button"
                                                            className="btn btn-success btn-sm"
                                                            onClick={() =>
                                                                handleStockAction(
                                                                    product,
                                                                    'add'
                                                                )
                                                            }
                                                            disabled={actionsDisabled}
                                                        >
                                                            Add Stock
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="btn btn-danger btn-sm"
                                                            onClick={() =>
                                                                handleStockAction(
                                                                    product,
                                                                    'remove'
                                                                )
                                                            }
                                                            disabled={
                                                                actionsDisabled ||
                                                                product.quantity === null ||
                                                                product.quantity <= 0
                                                            }
                                                        >
                                                            Remove Stock
                                                        </button>

                                                    </div>

                                                </td>

                                            </tr>
                                        );
                                    })
                                )}

                            </tbody>

                        </table>

                    </div>

                    <p className="text-muted mb-0">

                        Showing {filteredInventory.length}
                        {' '}of {inventory.length} products

                    </p>

                </div>

            </div>

        </div>
    );
}