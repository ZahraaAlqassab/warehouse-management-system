
import { Routes, Route, Navigate } from 'react-router-dom';

import MainLayout from './layouts/MainLayout';

import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Inventory from './pages/Inventory';
import StockMovements from './pages/StockMovements';
import LowStockAlerts from './pages/LowStockAlerts';

import './App.css';

/**
 * Defines the application routes and connects
 * all warehouse management pages to the main layout.
 */
export default function App() {
    return (
        <Routes>
            <Route path="/" element={<MainLayout />}>

                <Route index element={<Dashboard />} />

                <Route path="products" element={<Products />} />

                <Route path="inventory" element={<Inventory />} />

                <Route
                    path="stock-movements"
                    element={<StockMovements />}
                />

                <Route
                    path="low-stock-alerts"
                    element={<LowStockAlerts />}
                />

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Route>
        </Routes>
    );
}