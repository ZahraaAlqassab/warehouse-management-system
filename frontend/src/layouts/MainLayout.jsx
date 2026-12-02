
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

/**
 * Defines the main application layout with a persistent
 * sidebar and a dynamic content area.
 */
export default function MainLayout() {
    return (
        <div className="app-layout">

            <Sidebar />

            <main className="main-content">
                <Outlet />
            </main>

        </div>
    );
}