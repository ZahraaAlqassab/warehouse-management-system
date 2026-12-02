
import api from './axiosConfig';

/**
 * Retrieves inventory dashboard statistics from the backend.
 *
 * @returns {Promise<Object>} The inventory dashboard summary.
 */
export async function getDashboardSummary() {
    const response = await api.get('/dashboard');
    return response.data;
}