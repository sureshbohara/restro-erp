// resources/js/Components/Shared/UserMenu.jsx
import { useState, useEffect, useRef } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { Bell, Sun, Moon, LogOut, User, Key, Check, Loader2 } from 'lucide-react';

const priorityDot = {
    info: 'bg-blue-500',
    success: 'bg-primary-500',
    warning: 'bg-amber-500',
    danger: 'bg-red-500',
    normal: 'bg-blue-500',
};

export default function UserMenu() {
    const { props } = usePage();
    const user = props.auth?.user;
    
    const [isDark, setIsDark] = useState(() => typeof window !== 'undefined' && localStorage.getItem('theme') === 'dark');
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    
    // Notifications State
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loadingNotif, setLoadingNotif] = useState(false);

    const userRef = useRef(null);
    const notifRef = useRef(null);

    const userName = user?.name || user?.username || user?.email || 'User';
    const userInitial = userName.charAt(0).toUpperCase();

    const toggleDarkMode = () => {
        setIsDark((prev) => {
            const next = !prev;
            localStorage.setItem('theme', next ? 'dark' : 'light');
            document.documentElement.classList.toggle('dark', next);
            return next;
        });
    };

    useEffect(() => {
        if (isDark) document.documentElement.classList.add('dark');
        const handleClickOutside = (event) => {
            if (userRef.current && !userRef.current.contains(event.target)) setShowUserMenu(false);
            if (notifRef.current && !notifRef.current.contains(event.target)) setShowNotifications(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isDark]);

    const handleLogout = () => router.post(route('logout'));
    const handleMarkRead = (id) => { /* Implement API */ };
    const handleMarkAllRead = () => { /* Implement API */ };

    return (
        <div className="fixed bottom-6 left-6 z-50 flex flex-col items-end gap-3">
            
            {/* Notifications */}
            <div className="relative" ref={notifRef}>
                <button type="button" onClick={() => { setShowNotifications((prev) => !prev); setShowUserMenu(false); }} className="relative p-3 bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 rounded-full shadow-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all hover:scale-105" title="Notifications">
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                        <span className="absolute -top-1 -left-1 min-w-[20px] h-[20px] px-1 flex items-center justify-center bg-red-500 text-white text-[10px] font-bold rounded-full border-2 border-white dark:border-slate-800">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                </button>

                {showNotifications && (
                    <div className="absolute bottom-full left-0 mb-3 w-96 max-w-[calc(100vw-2rem)] bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-gray-200 dark:border-slate-700 z-50 overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-slate-700">
                            <h3 className="font-semibold text-gray-900 dark:text-white">
                                Notifications {unreadCount > 0 && <span className="text-xs text-gray-500">({unreadCount} unread)</span>}
                            </h3>
                            {unreadCount > 0 && (
                                <button type="button" onClick={handleMarkAllRead} className="text-xs font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400">
                                    Mark all read
                                </button>
                            )}
                        </div>
                        <div className="max-h-80 overflow-y-auto">
                            {loadingNotif && notifications.length === 0 ? (
                                <div className="flex items-center justify-center py-8 text-gray-400"><Loader2 className="w-5 h-5 animate-spin" /></div>
                            ) : notifications.length === 0 ? (
                                <div className="px-4 py-8 text-sm text-gray-500 dark:text-gray-400 text-center">No notifications</div>
                            ) : (
                                <ul className="divide-y divide-gray-100 dark:divide-slate-700">
                                    {notifications.map((n) => (
                                        <li key={n.id} className={`px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors ${!n.is_read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}>
                                            <div className="flex items-start gap-3">
                                                <span className={`mt-1.5 w-2 h-2 shrink-0 rounded-full ${priorityDot[n.priority] || 'bg-gray-400'}`} />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{n.title}</p>
                                                    <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5 line-clamp-2">{n.message}</p>
                                                    <p className="text-[11px] text-gray-400 mt-1">{n.created_at}</p>
                                                </div>
                                                {!n.is_read && (
                                                    <button type="button" onClick={() => handleMarkRead(n.id)} className="p-1 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded" title="Mark as read">
                                                        <Check className="w-3.5 h-3.5" />
                                                    </button>
                                                )}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                )}
            </div>

       
            <button type="button" onClick={toggleDarkMode} className="p-3 bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 rounded-full shadow-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all hover:scale-105" title="Toggle Theme">
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

      
            <div className="relative" ref={userRef}>
                <button type="button" onClick={() => { setShowUserMenu((prev) => !prev); setShowNotifications(false); }} className="p-1 bg-white dark:bg-slate-800 rounded-full shadow-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all hover:scale-105">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                        {userInitial}
                    </div>
                </button>

                {showUserMenu && (
                    <div className="absolute bottom-full left-0 mb-3 w-64 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-gray-200 dark:border-slate-700 py-2 z-50">
                        <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-700">
                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{userName}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email || 'N/A'}</p>
                            <span className="inline-block mt-1.5 px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-[10px] font-semibold rounded-full uppercase tracking-wide">
                                {user?.role || 'Admin'}
                            </span>
                        </div>
                        <Link href={route('profile.edit')} onClick={() => setShowUserMenu(false)} className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                            <User className="w-4 h-4 mr-3 text-gray-400" /> Profile Settings
                        </Link>
                        <Link href={route('profile.password')} onClick={() => setShowUserMenu(false)} className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                            <Key className="w-4 h-4 mr-3 text-gray-400" /> Change Password
                        </Link>
                        <div className="my-1 border-t border-gray-100 dark:border-slate-700" />
                        <button type="button" onClick={handleLogout} className="flex items-center w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                            <LogOut className="w-4 h-4 mr-3" /> Logout
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}