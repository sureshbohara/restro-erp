import { Link, usePage } from '@inertiajs/react';
import {
    ChevronDown, X, Building2, ChevronsLeft, ChevronsRight,
    ChefHat, Home, LayoutGrid, Store, Package, Users,
    Truck, Wallet, BarChart3, ShieldCheck, FileText
} from 'lucide-react';
import { useState, useMemo, useEffect, useCallback } from 'react';
import { cn } from '@/Utils/cn';
import { menuItems } from '@/Utils/menuConfig';

const iconMap = {
    'Dashboard': Home,
    'POS & Orders': Home,
    'Kitchen (KDS)': ChefHat,
    'Tables & Reservations': LayoutGrid,
    'Menu Management': FileText,
    'Inventory & Recipe': Package,
    'CRM (Customers)': Users,
    'Billing & Finance': Wallet,
    'Delivery & Online': Truck,
    'Purchase & Suppliers': Store,
    'Reports & Analytics': BarChart3,
    'Organization & HR': Building2,
    'Master Data': Package,
    'Accounting & Finance': Wallet,
    'System & Security': ShieldCheck,
};

export default function Sidebar({ isOpen, setIsOpen }) {
    const { url, props } = usePage();
    const [openMenus, setOpenMenus] = useState([]);
    const [collapsed, setCollapsed] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('sidebar_collapsed') === 'true';
        }
        return false;
    });

    const userPermissions = useMemo(
        () => props?.auth?.user?.permissions || [],
        [props]
    );

    const user = props?.auth?.user;
    const userName = user?.name || user?.username || 'User';
    const userInitial = userName.charAt(0).toUpperCase();
    const userRole = user?.role || 'Restaurant Admin';

    const isSuperAdmin = useMemo(
        () =>
            user?.is_super_admin ||
            userPermissions.includes('*') ||
            user?.role_code === 'super_admin',
        [user, userPermissions]
    );

    const currentPath = useMemo(() => {
        if (!url) return '/';
        return url.replace(/^https?:\/\/[^/]+/, '').split('?')[0];
    }, [url]);

    const hasPermission = useCallback(
        (permission) => {
            if (!permission) return true;
            if (isSuperAdmin) return true;
            if (userPermissions.includes('*')) return true;
            return userPermissions.includes(permission);
        },
        [userPermissions, isSuperAdmin]
    );

    const getHref = useCallback((href) => {
        try {
            return href === '#' ? '#' : route(href);
        } catch {
            return '#';
        }
    }, []);

    const isActive = useCallback(
        (href) => {
            if (!href || href === '#') return false;
            try {
                const target = route(href, {}, false)
                    .replace(/^https?:\/\/[^/]+/, '')
                    .split('?')[0];
                return currentPath === target;
            } catch {
                return false;
            }
        },
        [currentPath]
    );

    const isParentActive = useCallback(
        (children) => {
            if (!children) return false;
            return children.some((child) => isActive(child.href));
        },
        [isActive]
    );

    useEffect(() => {
        menuItems.forEach((item) => {
            if (item.children && isParentActive(item.children)) {
                setOpenMenus((prev) =>
                    prev.includes(item.name) ? prev : [...prev, item.name]
                );
            }
        });
    }, [url, isParentActive]);

    useEffect(() => {
        localStorage.setItem('sidebar_collapsed', collapsed.toString());
    }, [collapsed]);

    const toggleMenu = (name) => {
        if (collapsed) {
            setCollapsed(false);
            setOpenMenus((prev) => [...prev, name]);
            return;
        }
        setOpenMenus((prev) =>
            prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
        );
    };

    const sidebarWidth = collapsed ? 'lg:w-20' : 'lg:w-72';

    const visibleMenuItems = menuItems.filter((item) => {
        if (item.children) {
            return item.children.filter((c) => hasPermission(c.permission)).length > 0;
        }
        return hasPermission(item.permission);
    });

    return (
        <>
     
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
                    onClick={() => setIsOpen(false)}
                />
            )}

            <aside
                className={cn(
                    'fixed top-0 left-0 z-50 h-screen flex-shrink-0',
                    'bg-gradient-to-b from-[#0b1220] via-[#0d1526] to-[#0b1220]',
                    'text-slate-300 border-r border-slate-800/80',
                    'transition-all duration-300 ease-in-out',
                    'w-72 lg:translate-x-0 flex flex-col',
                    sidebarWidth,
                    isOpen ? 'translate-x-0' : '-translate-x-full'
                )}
            >
        
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(20,184,166,0.10),transparent_50%)] pointer-events-none"></div>
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(20,184,166,0.06),transparent_50%)] pointer-events-none"></div>

       
                <div className="relative flex items-center justify-between h-16 px-5 border-b border-slate-800/80 bg-[#0b1220]/80 backdrop-blur-sm flex-shrink-0">
                    <Link href="/dashboard" className="flex items-center space-x-3 group overflow-hidden">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary-400 via-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30 group-hover:scale-110 transition-all duration-300 flex-shrink-0">
                            <ChefHat className="w-5 h-5 text-white" />
                        </div>
                        <div className={cn('flex flex-col min-w-0', collapsed && 'lg:hidden')}>
                            <span className="text-base font-bold text-white tracking-tight truncate">
                                Restro<span className="text-primary-400">Nepal</span>
                            </span>
                            {isSuperAdmin ? (
                                <span className="text-[9px] font-bold text-primary-400 uppercase tracking-wider flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-pulse"></span>
                                    Super Admin
                                </span>
                            ) : (
                                <span className="text-[9px] font-semibold text-slate-500 uppercase tracking-wider">
                                    Restaurant ERP
                                </span>
                            )}
                        </div>
                    </Link>

            
                    <button
                        onClick={() => setIsOpen(false)}
                        className="lg:hidden p-1.5 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white"
                        aria-label="Close menu"
                    >
                        <X className="w-5 h-5" />
                    </button>

            
                    <button
                        onClick={() => setCollapsed(!collapsed)}
                        className={cn(
                            'hidden lg:flex p-1.5 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-primary-400',
                            collapsed && 'absolute right-2'
                        )}
                        aria-label="Toggle sidebar"
                    >
                        {collapsed ? (
                            <ChevronsRight className="w-4 h-4" />
                        ) : (
                            <ChevronsLeft className="w-4 h-4" />
                        )}
                    </button>
                </div>

           
                <nav className="relative flex-1 p-3 space-y-1 overflow-y-auto custom-scrollbar">
                    {visibleMenuItems.map((item) => {
                        const visibleChildren = item.children
                            ? item.children.filter((child) => hasPermission(child.permission))
                            : [];

                        const parentActive = isParentActive(visibleChildren);
                        const itemActive = !item.children && isActive(item.href);
                        const isOpenMenu = openMenus.includes(item.name) && !collapsed;
                        const Icon = item.icon || iconMap[item.name] || Home;

                        return (
                            <div key={item.name} className="mb-0.5">
                                {item.children ? (
                                    <>
                                        <button
                                            onClick={() => toggleMenu(item.name)}
                                            className={cn(
                                                'w-full flex items-center justify-between px-3 py-2.5 text-[13px] font-medium rounded-xl transition-all duration-200 group relative overflow-hidden',
                                                parentActive
                                                    ? 'bg-gradient-to-r from-primary-500/20 to-primary-500/5 text-white'
                                                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100',
                                                collapsed && 'lg:justify-center'
                                            )}
                                            title={collapsed ? item.name : undefined}
                                        >
                                            {parentActive && (
                                                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-primary-400 to-primary-600 rounded-r-full"></span>
                                            )}

                                            <div className={cn('flex items-center min-w-0', collapsed ? 'lg:justify-center' : 'space-x-3')}>
                                                {Icon && (
                                                    <Icon
                                                        className={cn(
                                                            'w-[18px] h-[18px] transition-all duration-200 flex-shrink-0',
                                                            parentActive
                                                                ? 'text-primary-400'
                                                                : 'text-slate-500 group-hover:text-slate-300'
                                                        )}
                                                    />
                                                )}
                                                <span className={cn('truncate', collapsed && 'lg:hidden')}>
                                                    {item.name}
                                                </span>
                                            </div>

                                            <ChevronDown
                                                className={cn(
                                                    'w-4 h-4 text-slate-500 transition-transform duration-200 flex-shrink-0',
                                                    isOpenMenu && 'rotate-180 text-primary-400',
                                                    collapsed && 'lg:hidden'
                                                )}
                                            />
                                        </button>

                                        <div
                                            className={cn(
                                                'overflow-hidden transition-all duration-300 ease-in-out',
                                                isOpenMenu ? 'max-h-[800px] opacity-100 mt-1' : 'max-h-0 opacity-0'
                                            )}
                                        >
                                            <div className={cn('ml-3 pl-3 border-l border-slate-800 space-y-0.5', collapsed && 'hidden')}>
                                                {visibleChildren.map((child) => {
                                                    const childActive = isActive(child.href);
                                                    const ChildIcon = child.icon;
                                                    return (
                                                        <Link
                                                            key={child.name}
                                                            href={getHref(child.href)}
                                                            onClick={() => setIsOpen(false)}
                                                            className={cn(
                                                                'flex items-center px-3 py-2 text-[13px] rounded-lg transition-all duration-200 relative group',
                                                                childActive
                                                                    ? 'text-primary-400 font-medium bg-primary-500/10'
                                                                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                                                            )}
                                                        >
                                                            {childActive && (
                                                                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-primary-500 rounded-r-full"></span>
                                                            )}
                                                            {ChildIcon && (
                                                                <ChildIcon
                                                                    className={cn(
                                                                        'w-4 h-4 mr-3 flex-shrink-0 transition-colors',
                                                                        childActive
                                                                            ? 'text-primary-400'
                                                                            : 'text-slate-500 group-hover:text-slate-300'
                                                                    )}
                                                                />
                                                            )}
                                                            <span className="truncate">{child.name}</span>
                                                        </Link>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <Link
                                        href={getHref(item.href)}
                                        onClick={() => setIsOpen(false)}
                                        className={cn(
                                            'flex items-center px-3 py-2.5 text-[13px] font-semibold rounded-xl transition-all duration-200 relative group overflow-hidden',
                                            itemActive
                                                ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/30'
                                                : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100',
                                            collapsed && 'lg:justify-center'
                                        )}
                                        title={collapsed ? item.name : undefined}
                                    >
                                        {itemActive && (
                                            <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent pointer-events-none"></div>
                                        )}
                                        <div className={cn('flex items-center min-w-0', collapsed ? 'lg:justify-center' : 'space-x-3')}>
                                            {Icon && (
                                                <Icon
                                                    className={cn(
                                                        'w-[18px] h-[18px] flex-shrink-0 transition-transform',
                                                        itemActive
                                                            ? 'text-white'
                                                            : 'text-slate-500 group-hover:text-slate-300'
                                                    )}
                                                />
                                            )}
                                            <span className={cn('truncate', collapsed && 'lg:hidden')}>
                                                {item.name}
                                            </span>
                                        </div>
                                    </Link>
                                )}
                            </div>
                        );
                    })}
                </nav>

           
                <div className={cn('relative px-3 pb-3 pt-3 border-t border-slate-800/80 flex-shrink-0', collapsed && 'lg:hidden')}>
                    <div className="flex items-center gap-2.5 px-1.5 py-2 rounded-xl hover:bg-slate-800/60 transition-colors cursor-pointer">
                        <div className="relative">
                            <div className="w-9 h-9 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md">
                                {userInitial}
                            </div>
                            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-900"></span>
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-semibold text-white truncate leading-tight">
                                {userName}
                            </p>
                            <p className="text-[10px] text-slate-400 truncate">
                                {userRole}
                            </p>
                        </div>
                        <ChevronDown className="w-4 h-4 text-slate-500 flex-shrink-0" />
                    </div>
                </div>

           
                {collapsed && (
                    <div className="hidden lg:flex flex-col items-center gap-3 px-2 pb-4 pt-3 border-t border-slate-800/80 flex-shrink-0">
                        <div className="relative">
                            <div className="w-9 h-9 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md">
                                {userInitial}
                            </div>
                            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-900"></span>
                        </div>
                    </div>
                )}
            </aside>
        </>
    );
}