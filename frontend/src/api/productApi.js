
import api from './axiosConfig';

/**
 * Retrieves all warehouse products.
 *
 * @returns {Promise<Array>} List of products.
 */
export async function getProducts() {
    const response = await api.get('/products');
    return response.data;
}

/**
 * Retrieves a product by its ID.
 *
 * @param {number} id Product ID.
 * @returns {Promise<Object>} The requested product.
 */
export async function getProductById(id) {
    const response = await api.get(`/products/${id}`);
    return response.data;
}

/**
 * Creates a new warehouse product.
 *
 * @param {Object} product Product information.
 * @returns {Promise<Object>} The created product.
 */
export async function createProduct(product) {
    const response = await api.post('/products', product);
    return response.data;
}

/**
 * Updates an existing warehouse product.
 *
 * @param {number} id Product ID.
 * @param {Object} product Updated product information.
 * @returns {Promise<Object>} The updated product.
 */
export async function updateProduct(id, product) {
    const response = await api.put(`/products/${id}`, product);
    return response.data;
}

/**
 * Deletes a warehouse product by its ID.
 *
 * @param {number} id Product ID.
 * @returns {Promise<void>}
 */
export async function deleteProduct(id) {
    await api.delete(`/products/${id}`);
}