
import api from './axiosConfig';

/**
 * Retrieves inventory information for a specific product.
 *
 * @param {number} productId - The product ID.
 * @returns {Promise<Object>} The inventory record.
 */
export async function getInventoryByProductId(productId) {
    const response = await api.get(`/inventory/${productId}`);

    return response.data;
}

/**
 * Adds stock to a specific product.
 *
 * @param {number} productId - The product ID.
 * @param {number} quantity - The quantity to add.
 * @returns {Promise<Object>} The updated inventory data, if returned.
 */
export async function addStock(productId, quantity) {
    const response = await api.post(
        `/inventory/${productId}/add`,
        null,
        {
            params: { quantity }
        }
    );

    return response.data;
}

/**
 * Removes stock from a specific product.
 *
 * @param {number} productId - The product ID.
 * @param {number} quantity - The quantity to remove.
 * @returns {Promise<Object>} The updated inventory data, if returned.
 */
export async function removeStock(productId, quantity) {
    const response = await api.post(
        `/inventory/${productId}/remove`,
        null,
        {
            params: { quantity }
        }
    );

    return response.data;
}

/**
 * Retrieves all inventory records with low stock.
 *
 * @returns {Promise<Array>} A list of low stock inventory records.
 */
export async function getLowStockInventory() {
    const response = await api.get('/inventory/low-stock');

    return response.data;
}

/**
 * Retrieves all inventory records that are out of stock.
 *
 * @returns {Promise<Array>} A list of out-of-stock inventory records.
 */
export async function getOutOfStockInventory() {
    const response = await api.get('/inventory/out-of-stock');

    return response.data;
}