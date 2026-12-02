
import { NavLink } from 'react-router-dom';

/**
 * Provides the main navigation menu for the warehouse system.
 */
export default function Sidebar() {

    const navigationItems = [
        { path: '/', label: 'Dashboard' },
        { path: '/products', label: 'Products' },
        { path: '/inventory', label: 'Inventory' },
        { path: '/stock-movements', label: 'Stock Movements' },
        { path: '/low-stock-alerts', label: 'Low Stock Alerts' }
    ];

    return (
        <aside className="sidebar">

            <div className="sidebar-header">
                <h4>Warehouse</h4>
                <small>Management System</small>
            </div>

            <nav className="sidebar-nav">
                {navigationItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === '/'}
                        className={({ isActive }) =>
                            isActive
                                ? 'sidebar-link active'
                                : 'sidebar-link'
                        }
                    >
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                Warehouse System v1.0
            </div>

        </aside>
    );
}