
import { useState, useEffect } from 'react';
import {
    getLowStockInventory,
    getOutOfStockInventory
} from '../api/inventoryApi';

/**
 * Displays warehouse stock alerts for products with
 * low stock levels or unavailable inventory.
 *
 * Helps warehouse staff identify products that
 * require replenishment.
 */
export default function LowStockAlerts() {

    const [lowStock, setLowStock] = useState([]);
    const [outOfStock, setOutOfStock] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');

    /**
     * Retrieves low-stock and out-of-stock inventory
     * records from the backend.
     */
    useEffect(() => {

        async function fetchAlerts() {

            try {

                const [lowStockData, outOfStockData] =
                    await Promise.all([
                        getLowStockInventory(),
                        getOutOfStockInventory()
                    ]);

                setLowStock(lowStockData);
                setOutOfStock(outOfStockData);

            } catch (err) {

                console.error(err);
                setError('Failed to load stock alerts.');

            } finally {

                setLoading(false);
            }
        }

        fetchAlerts();

    }, []);

    /**
     * Filters inventory records by product name or SKU.
     *
     * @param {Array} records - The inventory records.
     * @returns {Array} The matching inventory records.
     */
    function filterRecords(records) {

        const searchTerm = search.trim().toLowerCase();

        return records.filter((item) =>

            (item.product.name ?? '')
                .toLowerCase()
                .includes(searchTerm) ||

            (item.product.sku ?? '')
                .toLowerCase()
                .includes(searchTerm)
        );
    }

    /**
     * Calculates the quantity required to reach
     * a stock level above the low-stock threshold.
     *
     * @param {Object} item - The inventory record.
     * @returns {number} The recommended minimum quantity.
     */
    function calculateRequiredQuantity(item) {

        return Math.max(
            0,
            item.product.lowStockThreshold + 1 - item.quantity
        );
    }

    /**
     * Renders an inventory alert table.
     *
     * @param {Array} records - The inventory records.
     * @param {string} status - The stock status.
     * @returns {JSX.Element} The inventory alert table.
     */
    function renderAlertTable(records, status) {

        const filteredRecords = filterRecords(records);

        const isOutOfStock = status === 'Out of Stock';

        return (

            <div className="table-responsive">

                <table className="table table-hover align-middle">

                    <thead className="table-light">

                        <tr>
                            <th>Product</th>
                            <th>SKU</th>
                            <th>Quantity</th>
                            <th>Threshold</th>
                            <th>Minimum Restock</th>
                            <th>Status</th>
                        </tr>

                    </thead>

                    <tbody>

                        {filteredRecords.length === 0 ? (

                            <tr>

                                <td
                                    colSpan="6"
                                    className="text-center text-muted"
                                >
                                    No matching products found.
                                </td>

                            </tr>

                        ) : (

                            filteredRecords.map((item) => (

                                <tr key={item.id}>

                                    <td>{item.product.name}</td>

                                    <td>{item.product.sku}</td>

                                    <td>
                                        <strong>{item.quantity}</strong>
                                    </td>

                                    <td>
                                        {item.product.lowStockThreshold}
                                    </td>

                                    <td className="fw-bold">

                                        {calculateRequiredQuantity(item)}

                                    </td>

                                    <td>

                                        <span
                                            className={
                                                isOutOfStock
                                                    ? 'badge bg-danger'
                                                    : 'badge bg-warning text-dark'
                                            }
                                        >
                                            {status}
                                        </span>

                                    </td>

                                </tr>

                            ))
                        )}

                    </tbody>

                </table>

                <p className="text-muted mb-0">

                    Showing {filteredRecords.length}
                    {' '}of {records.length} products

                </p>

            </div>
        );
    }

    if (loading) {
        return <p>Loading stock alerts...</p>;
    }

    if (error) {
        return (
            <div className="alert alert-danger">
                {error}
            </div>
        );
    }

    return (

        <div>

            <div className="mb-4">

                <h1>Low Stock Alerts</h1>

                <p className="text-muted">
                    Monitor products that require replenishment.
                </p>

            </div>

            <div className="row g-3 mb-4">

                <div className="col-md-4">

                    <div className="card shadow-sm h-100">

                        <div className="card-body">

                            <h6 className="text-muted">
                                Total Alerts
                            </h6>

                            <h2>
                                {lowStock.length + outOfStock.length}
                            </h2>

                        </div>

                    </div>

                </div>

                <div className="col-md-4">

                    <div className="card shadow-sm h-100">

                        <div className="card-body">

                            <h6 className="text-muted">
                                Low Stock Products
                            </h6>

                            <h2 className="text-warning">
                                {lowStock.length}
                            </h2>

                        </div>

                    </div>

                </div>

                <div className="col-md-4">

                    <div className="card shadow-sm h-100">

                        <div className="card-body">

                            <h6 className="text-muted">
                                Out of Stock Products
                            </h6>

                            <h2 className="text-danger">
                                {outOfStock.length}
                            </h2>

                        </div>

                    </div>

                </div>

            </div>

            {lowStock.length === 0 && outOfStock.length === 0 && (

                <div className="alert alert-success">

                    All recorded inventory levels are healthy.
                    No stock alerts at the moment.

                </div>

            )}

            <div className="mb-4">

                <label
                    htmlFor="alertSearch"
                    className="form-label"
                >
                    Search Products
                </label>

                <input
                    id="alertSearch"
                    type="search"
                    className="form-control"
                    placeholder="Search by product name or SKU..."
                    value={search}
                    onChange={(event) =>
                        setSearch(event.target.value)
                    }
                />

            </div>

            <div className="card shadow-sm mb-4">

                <div className="card-header bg-danger text-white">

                    <h5 className="mb-0">
                        Out of Stock ({outOfStock.length})
                    </h5>

                </div>

                <div className="card-body">

                    {renderAlertTable(
                        outOfStock,
                        'Out of Stock'
                    )}

                </div>

            </div>

            <div className="card shadow-sm mb-4">

                <div className="card-header bg-warning text-dark">

                    <h5 className="mb-0">
                        Low Stock ({lowStock.length})
                    </h5>

                </div>

                <div className="card-body">

                    {renderAlertTable(
                        lowStock,
                        'Low Stock'
                    )}

                </div>

            </div>

        </div>
    );
}