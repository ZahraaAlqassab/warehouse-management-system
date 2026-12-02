
import { useState } from 'react';
import { addStock, removeStock } from '../api/inventoryApi';

/**
 * Provides a reusable form for adding or removing
 * stock from a selected warehouse product.
 *
 * Validates stock quantities before sending requests
 * to the inventory API.
 */
export default function StockForm({
    product,
    mode = 'add',
    onStockUpdated,
    onCancel
}) {

    const [quantity, setQuantity] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    const isRemoving = mode === 'remove';

    const actionLabel = isRemoving
        ? 'Remove Stock'
        : 'Add Stock';

    const currentQuantity = product.quantity ?? 0;

    const maxQuantity = isRemoving
        ? currentQuantity
        : 2147483647 - currentQuantity;

    /**
     * Validates the requested quantity and performs
     * the selected stock operation.
     *
     * @param {Event} event - The form submission event.
     */
    async function handleSubmit(event) {

        event.preventDefault();

        setError(null);

        const stockQuantity = Number(quantity);

        if (!Number.isInteger(stockQuantity)
                || stockQuantity <= 0
                || stockQuantity > 2147483647) {

            setError(
                'Please enter a valid positive whole number.'
            );

            return;
        }

        // Prevent removing more stock than is available.
        if (isRemoving && stockQuantity > currentQuantity) {

            setError(
                'Cannot remove more stock than is available.'
            );

            return;
        }

        // Prevent exceeding the maximum supported stock quantity.
        if (!isRemoving && stockQuantity > maxQuantity) {

            setError(
                'The resulting stock quantity is too large.'
            );

            return;
        }

        setSaving(true);

        try {

            if (isRemoving) {

                await removeStock(product.id, stockQuantity);

            } else {

                await addStock(product.id, stockQuantity);
            }

            await onStockUpdated();

        } catch (err) {

            console.error(err);

            if (err.response?.status === 409) {

                setError(
                    'Stock operation could not be completed. Please check the available quantity.'
                );

            } else {

                setError(
                    isRemoving
                        ? 'Failed to remove stock.'
                        : 'Failed to add stock.'
                );
            }

        } finally {

            setSaving(false);
        }
    }

    return (

        <div className="card shadow-sm mb-4">

            <div className="card-body">

                <h4>{actionLabel}</h4>

                <p className="text-muted">
                    {isRemoving
                        ? `Remove stock from ${product.name}.`
                        : `Add stock to ${product.name}.`
                    }
                </p>

                {error && (

                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="mb-3">

                        <label
                            htmlFor="stockProduct"
                            className="form-label"
                        >
                            Product
                        </label>

                        <input
                            id="stockProduct"
                            type="text"
                            className="form-control"
                            value={product.name}
                            readOnly
                        />

                    </div>

                    <div className="mb-3">

                        <label
                            htmlFor="currentQuantity"
                            className="form-label"
                        >
                            Current Quantity
                        </label>

                        <input
                            id="currentQuantity"
                            type="text"
                            className="form-control"
                            value={product.quantity ?? 'Unknown'}
                            readOnly
                        />

                    </div>

                    <div className="mb-3">

                        <label
                            htmlFor="stockQuantity"
                            className="form-label"
                        >
                            {isRemoving
                                ? 'Quantity to Remove'
                                : 'Quantity to Add'
                            }
                        </label>

                        <input
                            id="stockQuantity"
                            type="number"
                            className="form-control"
                            min="1"
                            max={maxQuantity}
                            step="1"
                            value={quantity}
                            onChange={(event) =>
                                setQuantity(event.target.value)
                            }
                            disabled={saving}
                            required
                        />

                    </div>

                    <div className="d-flex gap-2">

                        <button
                            type="submit"
                            className={
                                isRemoving
                                    ? 'btn btn-danger'
                                    : 'btn btn-success'
                            }
                            disabled={saving || maxQuantity <= 0}
                        >
                            {saving ? 'Saving...' : actionLabel}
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