import { Link, usePage } from '@inertiajs/react';
import { ChevronDown, X, Building2, Shield, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { useState, useMemo, useEffect, useCallback } from 'react';
import { cn } from '@/Utils/cn';
import { menuItems } from '@/Utils/menuConfig';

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

    const isSuperAdmin = useMemo(() => {
        return (
            props?.auth?.user?.is_super_admin ||
            userPermissions.includes('*') ||
            props?.auth?.user?.role_code === 'super_admin'
        );
    }, [props, userPermissions]);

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
                    'bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900',
                    'text-slate-300 border-r border-slate-800/80',
                    'transition-all duration-300 ease-in-out',
                    'w-72 lg:translate-x-0',
                    sidebarWidth,
                    isOpen ? 'translate-x-0' : '-translate-x-full'
                )}
            >
           
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(20,184,166,0.08),transparent_50%)] pointer-events-none"></div>
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(20,184,166,0.05),transparent_50%)] pointer-events-none"></div>

       
                <div className="relative flex items-center justify-between h-16 px-5 border-b border-slate-800/80 bg-slate-950/50 backdrop-blur-sm">
                    <Link href="/dashboard" className="flex items-center space-x-3 group overflow-hidden">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary-400 via-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30 group-hover:scale-110 group-hover:shadow-primary-500/50 transition-all duration-300 flex-shrink-0">
                            <Building2 className="w-5 h-5 text-white" />
                        </div>
                        <div className={cn('flex flex-col min-w-0', collapsed && 'lg:hidden')}>
                            <span className="text-base font-bold text-white tracking-tight truncate">
                                Restro Nepal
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

            
                <nav className="relative p-3 space-y-1 overflow-y-auto h-[calc(100vh-4rem)] custom-scrollbar">
                    {menuItems.map((item) => {
                        const visibleChildren = item.children
                            ? item.children.filter((child) => hasPermission(child.permission))
                            : [];

                        if (item.children && visibleChildren.length === 0) return null;
                        if (!item.children && !hasPermission(item.permission)) return null;

                        const parentActive = isParentActive(visibleChildren);
                        const itemActive = !item.children && isActive(item.href);
                        const isOpenMenu = openMenus.includes(item.name) && !collapsed;
                        const Icon = item.icon;

                        return (
                            <div key={item.name} className="mb-0.5">
                                {item.children ? (
                                    <>
                                        <button
                                            onClick={() => toggleMenu(item.name)}
                                            className={cn(
                                                'w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 group relative overflow-hidden',
                                                parentActive
                                                    ? 'bg-gradient-to-r from-primary-500/15 to-primary-500/5 text-white shadow-sm'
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
                                                            'w-5 h-5 transition-all duration-200 flex-shrink-0',
                                                            parentActive
                                                                ? 'text-primary-400 scale-110'
                                                                : 'text-slate-500 group-hover:text-slate-300 group-hover:scale-105'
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
                                                                'flex items-center px-3 py-2 text-sm rounded-lg transition-all duration-200 relative group',
                                                                childActive
                                                                    ? 'text-primary-400 font-medium bg-primary-500/10'
                                                                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 hover:translate-x-0.5'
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
                                            'flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 relative group overflow-hidden',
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
                                        {Icon && (
                                            <Icon
                                                className={cn(
                                                    'w-5 h-5 flex-shrink-0 transition-transform',
                                                    itemActive
                                                        ? 'text-white scale-110'
                                                        : 'text-slate-500 group-hover:text-slate-300 group-hover:scale-105',
                                                    !collapsed && 'mr-3'
                                                )}
                                            />
                                        )}
                                        <span className={cn('truncate', collapsed && 'lg:hidden')}>
                                            {item.name}
                                        </span>
                                    </Link>
                                )}
                            </div>
                        );
                    })}
                </nav>
            </aside>
        </>
    );
}