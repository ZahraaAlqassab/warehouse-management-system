
import axios from 'axios';

/**
 * Configures a reusable Axios instance for communication
 * with the Warehouse Management System REST API.
 */
const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json'
    },
    timeout: 10000
});

export default api;