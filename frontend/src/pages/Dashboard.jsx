import InventoryChart from '../components/InventoryChart';
import { useState, useEffect } from 'react';
import { getDashboardSummary } from '../api/dashboardApi';

/**
 * Displays warehouse statistics retrieved from the backend.
 */
export default function Dashboard() {

    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function fetchDashboard() {
            try {
                const data = await getDashboardSummary();
                setSummary(data);
            } catch (err) {
                console.error(err);
                setError('Failed to load dashboard statistics.');
            } finally {
                setLoading(false);
            }
        }

        fetchDashboard();
    }, []);

    if (loading) {
        return <p>Loading dashboard...</p>;
    }

    if (error) {
        return <div className="alert alert-danger">{error}</div>;
    }

    const statistics = [
        {
            title: 'Total Products',
            value: summary.totalProducts,
            color: 'primary'
        },
        {
            title: 'Low Stock Products',
            value: summary.lowStockProducts,
            color: 'warning'
        },
        {
            title: 'Out of Stock Products',
            value: summary.outOfStockProducts,
            color: 'danger'
        },
        {
            title: 'Total Stock Quantity',
            value: summary.totalStockQuantity,
            color: 'success'
        }
    ];
    
return (
    <div>
        <h1>Dashboard</h1>
        <p>Overview of warehouse inventory and statistics.</p>

        <div className="row g-4 mt-2">
            {statistics.map((stat) => (
                <div
                    className="col-12 col-sm-6 col-xl-3"
                    key={stat.title}
                >
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body p-4">
                            <h6 className="text-secondary">
                                {stat.title}
                            </h6>

                            <h2 className={`text-${stat.color} mt-3`}>
                                {stat.value}
                            </h2>
                        </div>
                    </div>
                </div>
            ))}
        </div>

        <InventoryChart summary={summary} />

    </div>
);
}