
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';

/**
 * Displays the distribution of products by stock status.
 *
 * @param {Object} props Component properties.
 * @param {Object} props.summary Inventory dashboard statistics.
 */
export default function InventoryChart({ summary }) {

    const inStockProducts =
        summary.totalProducts -
        summary.lowStockProducts -
        summary.outOfStockProducts;

    const data = [
        {
            name: 'In Stock',
            value: inStockProducts,
            color: '#198754'
        },
        {
            name: 'Low Stock',
            value: summary.lowStockProducts,
            color: '#ffc107'
        },
        {
            name: 'Out of Stock',
            value: summary.outOfStockProducts,
            color: '#dc3545'
        }
    ];

    return (
        <div className="card border-0 shadow-sm mt-4">
            <div className="card-body p-4">

                <h5 className="mb-4">
                    Inventory Overview
                </h5>

                {summary.totalProducts === 0 ? (
                    <p>No products available.</p>
                ) : (
                    <ResponsiveContainer width="100%" height={320}>
                        <PieChart>
                            <Pie
                                data={data}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                innerRadius={70}
                                outerRadius={110}
                                paddingAngle={3}
                            >
                                {data.map((entry) => (
                                    <Cell
                                        key={entry.name}
                                        fill={entry.color}
                                    />
                                ))}
                            </Pie>

                            <Tooltip />
                            <Legend />

                        </PieChart>
                    </ResponsiveContainer>
                )}

            </div>
        </div>
    );
}