import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    Menu, Bell, Sun, Moon, ChevronDown, LogOut,
    User, Key, Check, Loader2, Settings, Search,
    Building2, MapPin, ChevronRight,
    ExternalLink, Shield
} from 'lucide-react';
import GlobalSearchModal from '@/Components/Shared/GlobalSearchModal';
import { useDarkMode } from '@/Hooks/useDarkMode';
import { cn } from '@/Utils/cn';

export default function Header({ setSidebarOpen }) {
    const { auth } = usePage().props;
    const [isDark, setIsDark] = useDarkMode();
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [showBranchDropdown, setShowBranchDropdown] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loadingNotif, setLoadingNotif] = useState(false);

    const userRef = useRef(null);
    const notifRef = useRef(null);
    const branchRef = useRef(null);
    const user = auth?.user;

    const userName = user?.name || user?.username || user?.email || 'User';
    const userInitial = userName.charAt(0).toUpperCase();
    const userRole = user?.role || 'Admin';

    const safeRoute = useCallback((name, params = {}) => {
        try {
            return route(name, params);
        } catch (e) {
            return null;
        }
    }, []);

    const loadNotifications = useCallback(async () => {
        const recentRoute = safeRoute('notifications.recent');
        if (!recentRoute) return;

        try {
            setLoadingNotif(true);
            const res = await fetch(recentRoute, {
                headers: { Accept: 'application/json' },
                credentials: 'same-origin',
            });
            if (!res.ok) return;
            const data = await res.json();
            setNotifications(Array.isArray(data.notifications) ? data.notifications : []);
            setUnreadCount(Number(data.unread_count || 0));
        } catch (e) {
            console.error('Failed to load notifications', e);
        } finally {
            setLoadingNotif(false);
        }
    }, [safeRoute]);

    useEffect(() => {
        loadNotifications();
        const interval = setInterval(loadNotifications, 60000);
        return () => clearInterval(interval);
    }, [loadNotifications]);

    useEffect(() => {
        if (showNotifications) loadNotifications();
    }, [showNotifications, loadNotifications]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (userRef.current && !userRef.current.contains(event.target)) {
                setShowUserMenu(false);
            }
            if (notifRef.current && !notifRef.current.contains(event.target)) {
                setShowNotifications(false);
            }
            if (branchRef.current && !branchRef.current.contains(event.target)) {
                setShowBranchDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        try {
            router.post(route('logout'));
        } catch (e) {
            console.error('Logout route not found');
        }
    };

    const handleMarkRead = (id) => {
        const markReadRoute = safeRoute('notifications.read', id);
        if (!markReadRoute) return;
        router.post(markReadRoute, {}, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => loadNotifications(),
        });
    };

    const handleMarkAllRead = () => {
        const markAllReadRoute = safeRoute('notifications.read-all');
        if (!markAllReadRoute) return;
        router.post(markAllReadRoute, {}, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => loadNotifications(),
        });
    };

    const priorityDot = {
        info: 'bg-blue-500',
        success: 'bg-emerald-500',
        warning: 'bg-amber-500',
        danger: 'bg-red-500',
        normal: 'bg-blue-500',
    };

    const notificationsIndexRoute = safeRoute('notifications.index');

    return (
        <>
            <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-gray-200/80 dark:border-slate-700/80 shadow-sm transition-all duration-200">
                <div className="flex items-center justify-between h-16 px-3 sm:px-4 lg:px-6 gap-3">
                    
         
                    <div className="flex items-center flex-1 min-w-0 gap-3">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="p-2 text-gray-600 dark:text-gray-300 rounded-lg lg:hidden hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors flex-shrink-0"
                            aria-label="Open menu"
                        >
                            <Menu className="w-5 h-5" />
                        </button>

                   
                        <div className="hidden md:block flex-1 max-w-md">
                            <GlobalSearchModal />
                        </div>

                      
                        <button
                            onClick={() => setSearchOpen(true)}
                            className="md:hidden p-2 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors flex-shrink-0"
                            aria-label="Search"
                        >
                            <Search className="w-5 h-5" />
                        </button>
                    </div>

             
                    <div className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0">
                        
 
                        <div className="relative hidden lg:block" ref={branchRef}>
                            <button
                                onClick={() => setShowBranchDropdown(!showBranchDropdown)}
                                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg border border-gray-200 dark:border-slate-700 transition-colors"
                            >
                                <div className="w-6 h-6 rounded-md bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                                    <Building2 className="w-3.5 h-3.5 text-white" />
                                </div>
                                <span className="max-w-[120px] truncate">
                                    {user?.branch_name || 'Main Branch'}
                                </span>
                                <ChevronDown className={cn(
                                    'w-3.5 h-3.5 text-gray-400 transition-transform',
                                    showBranchDropdown && 'rotate-180'
                                )} />
                            </button>

                            {showBranchDropdown && (
                                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-gray-200 dark:border-slate-700 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                                    <div className="px-4 py-2 border-b border-gray-100 dark:border-slate-700">
                                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                                            Switch Branch
                                        </p>
                                    </div>
                                    <Link
                                        href={safeRoute('branch.branches.index') || '#'}
                                        onClick={() => setShowBranchDropdown(false)}
                                        className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                                    >
                                        <MapPin className="w-4 h-4 mr-3 text-primary-500" />
                                        Manage Branches
                                        <ExternalLink className="w-3 h-3 ml-auto text-gray-400" />
                                    </Link>
                                </div>
                            )}
                        </div>

         
                        <button
                            onClick={() => setIsDark(!isDark)}
                            className="relative p-2 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors group"
                            title="Toggle Theme"
                            aria-label="Toggle dark mode"
                        >
                            <Sun className={cn(
                                'w-5 h-5 absolute transition-all duration-300',
                                isDark
                                    ? 'opacity-100 rotate-0 scale-100'
                                    : 'opacity-0 rotate-90 scale-0'
                            )} />
                            <Moon className={cn(
                                'w-5 h-5 transition-all duration-300',
                                isDark
                                    ? 'opacity-0 -rotate-90 scale-0'
                                    : 'opacity-100 rotate-0 scale-100'
                            )} />
                        </button>

                  
                        <div className="relative" ref={notifRef}>
                            <button
                                onClick={() => {
                                    setShowNotifications(!showNotifications);
                                    setShowUserMenu(false);
                                }}
                                className="relative p-2 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors group"
                                title="Notifications"
                                aria-label="Notifications"
                            >
                                <Bell className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                                {unreadCount > 0 && (
                                    <>
                                        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center bg-gradient-to-br from-red-500 to-rose-600 text-white text-[10px] font-bold rounded-full border-2 border-white dark:border-slate-900 shadow-lg">
                                            {unreadCount > 9 ? '9+' : unreadCount}
                                        </span>
                                        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-red-500 animate-ping opacity-20"></span>
                                    </>
                                )}
                            </button>

                            {showNotifications && (
                                <div className="absolute right-0 mt-2 w-[calc(100vw-1.5rem)] sm:w-96 max-w-sm sm:max-w-[calc(100vw-2rem)] bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-slate-700 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-slate-700 bg-gradient-to-r from-primary-50 to-transparent dark:from-primary-900/20">
                                        <div className="flex items-center gap-2">
                                            <Bell className="w-4 h-4 text-primary-600" />
                                            <h3 className="font-bold text-gray-900 dark:text-white text-sm">
                                                Notifications
                                            </h3>
                                            {unreadCount > 0 && (
                                                <span className="px-2 py-0.5 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 text-[10px] font-bold rounded-full">
                                                    {unreadCount} new
                                                </span>
                                            )}
                                        </div>
                                        {unreadCount > 0 && (
                                            <button
                                                onClick={handleMarkAllRead}
                                                className="text-xs font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400 transition-colors"
                                            >
                                                Mark all read
                                            </button>
                                        )}
                                    </div>

                                    <div className="max-h-96 overflow-y-auto custom-scrollbar">
                                        {loadingNotif && notifications.length === 0 ? (
                                            <div className="flex items-center justify-center py-12 text-gray-400">
                                                <Loader2 className="w-6 h-6 animate-spin" />
                                            </div>
                                        ) : notifications.length === 0 ? (
                                            <div className="px-4 py-12 text-center">
                                                <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gray-100 dark:bg-slate-700 flex items-center justify-center">
                                                    <Bell className="w-7 h-7 text-gray-400" />
                                                </div>
                                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                    All caught up!
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                    No new notifications
                                                </p>
                                            </div>
                                        ) : (
                                            <ul className="divide-y divide-gray-100 dark:divide-slate-700">
                                                {notifications.map((n) => (
                                                    <li
                                                        key={n.id}
                                                        className={`px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors ${
                                                            !n.is_read
                                                                ? 'bg-primary-50/50 dark:bg-primary-900/10'
                                                                : ''
                                                        }`}
                                                    >
                                                        <div className="flex items-start gap-3">
                                                            <span
                                                                className={`mt-1.5 w-2 h-2 shrink-0 rounded-full ${
                                                                    priorityDot[n.priority] || 'bg-gray-400'
                                                                }`}
                                                            />
                                                            <div className="flex-1 min-w-0">
                                                                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                                                    {n.title}
                                                                </p>
                                                                <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5 line-clamp-2">
                                                                    {n.message}
                                                                </p>
                                                                <p className="text-[11px] text-gray-400 mt-1.5 flex items-center gap-1">
                                                                    <Check className="w-3 h-3" />
                                                                    {n.created_at}
                                                                </p>
                                                            </div>
                                                            {!n.is_read && (
                                                                <button
                                                                    onClick={() => handleMarkRead(n.id)}
                                                                    className="p-1.5 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                                                                    title="Mark as read"
                                                                >
                                                                    <Check className="w-3.5 h-3.5" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>

                                    {notificationsIndexRoute && (
                                        <Link
                                            href={notificationsIndexRoute}
                                            onClick={() => setShowNotifications(false)}
                                            className="block px-4 py-3 text-center text-sm font-semibold text-primary-600 hover:bg-gray-50 dark:hover:bg-slate-700 border-t border-gray-100 dark:border-slate-700 transition-colors"
                                        >
                                            View all notifications →
                                        </Link>
                                    )}
                                </div>
                            )}
                        </div>

                
                        <div className="hidden sm:block w-px h-6 bg-gray-200 dark:bg-slate-700"></div>

                      
                        <div className="relative" ref={userRef}>
                            <button
                                onClick={() => {
                                    setShowUserMenu(!showUserMenu);
                                    setShowNotifications(false);
                                }}
                                className="flex items-center space-x-2 p-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition-all group"
                                aria-label="User menu"
                            >
                                <div className="relative">
                                    <div className="w-9 h-9 bg-gradient-to-br from-primary-400 via-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md group-hover:shadow-primary-500/30 transition-shadow ring-2 ring-white dark:ring-slate-900">
                                        {userInitial}
                                    </div>
                                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900"></span>
                                </div>
                                <div className="hidden lg:block text-left">
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white leading-tight max-w-[120px] truncate">
                                        {userName}
                                    </p>
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">
                                        {userRole}
                                    </p>
                                </div>
                                <ChevronDown className={cn(
                                    'w-4 h-4 text-gray-400 hidden lg:block transition-transform',
                                    showUserMenu && 'rotate-180'
                                )} />
                            </button>

                            {showUserMenu && (
                                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-slate-700 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                              
                                    <div className="px-4 py-4 bg-gradient-to-br from-primary-50 to-transparent dark:from-primary-900/20 border-b border-gray-100 dark:border-slate-700">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-700 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                                                {userInitial}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                                                    {userName}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                                    {user?.email || 'N/A'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="mt-3 flex items-center gap-2">
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 text-[10px] font-bold rounded-full uppercase tracking-wide">
                                                <Shield className="w-3 h-3" />
                                                {userRole}
                                            </span>
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold rounded-full">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                                Online
                                            </span>
                                        </div>
                                    </div>

                               
                                    <div className="py-2">
                                        {safeRoute('profile.edit') && (
                                            <Link
                                                href={safeRoute('profile.edit')}
                                                onClick={() => setShowUserMenu(false)}
                                                className="flex items-center px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors group"
                                            >
                                                <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center mr-3 group-hover:scale-110 transition-transform">
                                                    <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                                </div>
                                                <span className="flex-1">Profile Settings</span>
                                                <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                                            </Link>
                                        )}

                                        {safeRoute('profile.password') && (
                                            <Link
                                                href={safeRoute('profile.password')}
                                                onClick={() => setShowUserMenu(false)}
                                                className="flex items-center px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors group"
                                            >
                                                <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center mr-3 group-hover:scale-110 transition-transform">
                                                    <Key className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                                                </div>
                                                <span className="flex-1">Change Password</span>
                                                <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                                            </Link>
                                        )}

                                        {safeRoute('master.settings.index') && (
                                            <Link
                                                href={safeRoute('master.settings.index')}
                                                onClick={() => setShowUserMenu(false)}
                                                className="flex items-center px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors group"
                                            >
                                                <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center mr-3 group-hover:scale-110 transition-transform">
                                                    <Settings className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                                                </div>
                                                <span className="flex-1">System Settings</span>
                                                <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                                            </Link>
                                        )}
                                    </div>

                              
                                    <div className="border-t border-gray-100 dark:border-slate-700 p-2">
                                        <button
                                            onClick={handleLogout}
                                            className="flex items-center w-full px-3 py-2.5 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                        >
                                            <LogOut className="w-4 h-4 mr-3" />
                                            Sign Out
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

        
            {searchOpen && (
                <GlobalSearchModal forceOpen={true} onClose={() => setSearchOpen(false)} />
            )}
        </>
    );
}