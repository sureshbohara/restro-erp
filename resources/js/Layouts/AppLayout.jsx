import { useState, useEffect } from 'react';
import Sidebar from '@/Components/Shared/Sidebar';
import Header from '@/Components/Shared/Header';
import FlashToaster from '@/Components/Shared/FlashToaster';
import { cn } from '@/Utils/cn';

export default function AppLayout({ children }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('sidebar_collapsed') === 'true';
        }
        return false;
    });

    // Sync collapse state
    useEffect(() => {
        const handleStorage = () => {
            setSidebarCollapsed(localStorage.getItem('sidebar_collapsed') === 'true');
        };
        window.addEventListener('storage', handleStorage);
        const interval = setInterval(() => {
            setSidebarCollapsed(localStorage.getItem('sidebar_collapsed') === 'true');
        }, 500);
        return () => {
            window.removeEventListener('storage', handleStorage);
            clearInterval(interval);
        };
    }, []);

    useEffect(() => {
        if (sidebarOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [sidebarOpen]);

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950 transition-colors duration-200">
            <FlashToaster />
            <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
            <div
                className={cn(
                    'flex-1 flex flex-col min-w-0 transition-all duration-300',
                    sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-72'
                )}
            >
                <Header setSidebarOpen={setSidebarOpen} />
                <main className="flex-1 p-3 sm:p-4 lg:p-6 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}