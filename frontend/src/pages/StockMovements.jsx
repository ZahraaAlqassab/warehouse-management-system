
import { useState, useEffect } from 'react';
import { getProducts } from '../api/productApi';
import {
    getStockMovementsByProductId
} from '../api/stockMovementApi';

/**
 * Displays stock movement history for warehouse products.
 *
 * Provides product selection, movement summaries,
 * transaction filtering, and date formatting.
 */
export default function StockMovements() {

    const [products, setProducts] = useState([]);
    const [selectedProductId, setSelectedProductId] = useState('');
    const [movements, setMovements] = useState([]);
    const [typeFilter, setTypeFilter] = useState('all');
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [loadingMovements, setLoadingMovements] = useState(false);
    const [error, setError] = useState(null);

    /**
     * Retrieves available warehouse products.
     */
    useEffect(() => {

        async function fetchProducts() {

            try {

                const data = await getProducts();

                setProducts(data);

            } catch (err) {

                console.error(err);
                setError('Failed to load products.');

            } finally {

                setLoadingProducts(false);
            }
        }

        fetchProducts();

    }, []);

    /**
     * Retrieves stock movements whenever the selected
     * product changes.
     */
    useEffect(() => {

        if (!selectedProductId) {
            return;
        }

        let ignore = false;

        async function fetchMovements() {

            try {

                const data =
                    await getStockMovementsByProductId(
                        selectedProductId
                    );

                if (!ignore) {
                    setMovements(data);
                }

            } catch (err) {

                if (!ignore) {

                    console.error(err);
                    setError('Failed to load stock movements.');
                }

            } finally {

                if (!ignore) {
                    setLoadingMovements(false);
                }
            }
        }

        fetchMovements();

        return () => {
            ignore = true;
        };

    }, [selectedProductId]);

    /**
     * Updates the selected product and resets movement filters.
     *
     * @param {Event} event - The product selection event.
     */
    function handleProductChange(event) {

        const productId = event.target.value;

        setError(null);
        setMovements([]);
        setTypeFilter('all');
        setLoadingMovements(Boolean(productId));
        setSelectedProductId(productId);
    }

    /**
     * Formats a movement timestamp for display.
     *
     * @param {string} timestamp - The movement timestamp.
     * @returns {string} The formatted date and time.
     */
    function formatDate(timestamp) {

        if (!timestamp) {
            return 'N/A';
        }

        const date = new Date(timestamp);

        if (Number.isNaN(date.getTime())) {
            return 'N/A';
        }

        return date.toLocaleString('sv-SE', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    }

    /**
     * Calculates the total incoming stock quantity.
     */
    const totalStockIn = movements
        .filter((movement) => movement.movementType === 'IN')
        .reduce(
            (total, movement) => total + movement.quantity,
            0
        );

    /**
     * Calculates the total outgoing stock quantity.
     */
    const totalStockOut = movements
        .filter((movement) => movement.movementType === 'OUT')
        .reduce(
            (total, movement) => total + movement.quantity,
            0
        );

    /**
     * Filters movements by transaction type.
     */
    const filteredMovements = movements.filter(
        (movement) =>
            typeFilter === 'all' ||
            movement.movementType === typeFilter
    );

    if (loadingProducts) {
        return <p>Loading products...</p>;
    }

    return (

        <div>

            <div className="mb-4">

                <h1>Stock Movement History</h1>

                <p className="text-muted">
                    Track incoming and outgoing warehouse stock.
                </p>

            </div>

            {error && (

                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            <div className="card shadow-sm mb-4">

                <div className="card-body">

                    <label
                        htmlFor="productSelect"
                        className="form-label"
                    >
                        Select Product
                    </label>

                    <select
                        id="productSelect"
                        className="form-select"
                        value={selectedProductId}
                        onChange={handleProductChange}
                    >

                        <option value="">
                            Choose a product...
                        </option>

                        {products.map((product) => (

                            <option
                                key={product.id}
                                value={product.id}
                            >
                                {product.name} ({product.sku})
                            </option>

                        ))}

                    </select>

                </div>

            </div>

            {!selectedProductId && !error && (

                <div className="alert alert-info">
                    Select a product to view its stock movement history.
                </div>
            )}

            {loadingMovements && (

                <p>Loading stock movements...</p>
            )}

            {selectedProductId && !loadingMovements && !error && (

                <>

                    <div className="row g-3 mb-4">

                        <div className="col-md-4">

                            <div className="card shadow-sm h-100">

                                <div className="card-body">

                                    <h6 className="text-muted">
                                        Total Movements
                                    </h6>

                                    <h2>{movements.length}</h2>

                                </div>

                            </div>

                        </div>

                        <div className="col-md-4">

                            <div className="card shadow-sm h-100">

                                <div className="card-body">

                                    <h6 className="text-muted">
                                        Total Stock In
                                    </h6>

                                    <h2 className="text-success">
                                        {totalStockIn}
                                    </h2>

                                </div>

                            </div>

                        </div>

                        <div className="col-md-4">

                            <div className="card shadow-sm h-100">

                                <div className="card-body">

                                    <h6 className="text-muted">
                                        Total Stock Out
                                    </h6>

                                    <h2 className="text-danger">
                                        {totalStockOut}
                                    </h2>

                                </div>

                            </div>

                        </div>

                    </div>

                    <div className="card shadow-sm">

                        <div className="card-body">

                            <div className="row mb-4">

                                <div className="col-md-4">

                                    <label
                                        htmlFor="movementType"
                                        className="form-label"
                                    >
                                        Movement Type
                                    </label>

                                    <select
                                        id="movementType"
                                        className="form-select"
                                        value={typeFilter}
                                        onChange={(event) =>
                                            setTypeFilter(
                                                event.target.value
                                            )
                                        }
                                    >

                                        <option value="all">
                                            All Movements
                                        </option>

                                        <option value="IN">
                                            Stock In
                                        </option>

                                        <option value="OUT">
                                            Stock Out
                                        </option>

                                    </select>

                                </div>

                            </div>

                            <div className="table-responsive">

                                <table className="table table-hover align-middle">

                                    <thead className="table-light">

                                        <tr>
                                            <th>ID</th>
                                            <th>Movement Type</th>
                                            <th>Quantity</th>
                                            <th>Date and Time</th>
                                        </tr>

                                    </thead>

                                    <tbody>

                                        {filteredMovements.length === 0 ? (

                                            <tr>

                                                <td
                                                    colSpan="4"
                                                    className="text-center text-muted"
                                                >
                                                    No stock movements found.
                                                </td>

                                            </tr>

                                        ) : (

                                            filteredMovements.map(
                                                (movement) => (

                                                    <tr key={movement.id}>

                                                        <td>
                                                            {movement.id}
                                                        </td>

                                                        <td>

                                                            <span
                                                                className={
                                                                    movement.movementType === 'IN'
                                                                        ? 'badge bg-success'
                                                                        : 'badge bg-danger'
                                                                }
                                                            >
                                                                {movement.movementType}
                                                            </span>

                                                        </td>

                                                        <td
                                                            className={
                                                                movement.movementType === 'IN'
                                                                    ? 'text-success fw-bold'
                                                                    : 'text-danger fw-bold'
                                                            }
                                                        >

                                                            {movement.movementType === 'IN'
                                                                ? '+'
                                                                : '-'
                                                            }

                                                            {movement.quantity}

                                                        </td>

                                                        <td>
                                                            {formatDate(
                                                                movement.createdAt
                                                            )}
                                                        </td>

                                                    </tr>

                                                )
                                            )
                                        )}

                                    </tbody>

                                </table>

                            </div>

                            <p className="text-muted mb-0">

                                Showing {filteredMovements.length}
                                {' '}of {movements.length} movements

                            </p>

                        </div>

                    </div>

                </>

            )}

        </div>
    );
}