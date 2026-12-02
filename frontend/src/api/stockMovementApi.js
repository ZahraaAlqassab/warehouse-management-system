
import api from './axiosConfig';

/**
 * Retrieves the stock movement history for a specific product.
 *
 * @param {number} productId - The unique product identifier.
 * @returns {Promise<Array>} The product's stock movement history.
 */
export async function getStockMovementsByProductId(productId) {

    const response = await api.get(
        `/stock-movements/${productId}`
    );

    return response.data;
}