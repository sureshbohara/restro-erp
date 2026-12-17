import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { router } from '@inertiajs/react';
import {
    Search,
    X,
    Loader2,
    FileText,
    Users,
    User,
    Hash,
    Receipt,
    ArrowRight,
    ShoppingBag,
    ChefHat,
    Truck,
    Utensils,
    Clock,
    Plus,
    LayoutGrid,
    BarChart3,
    Zap,
    TrendingUp,
    Command,
} from 'lucide-react';

const CATEGORY_CONFIG = {
    orders: {
        icon: ShoppingBag,
        label: 'Orders',
        color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10',
    },
    customers: {
        icon: Users,
        label: 'Customers',
        color: 'text-blue-600 bg-blue-50 dark:bg-blue-500/10',
    },
    invoices: {
        icon: Receipt,
        label: 'Invoices',
        color: 'text-purple-600 bg-purple-50 dark:bg-purple-500/10',
    },
    employees: {
        icon: User,
        label: 'Staff',
        color: 'text-pink-600 bg-pink-50 dark:bg-pink-500/10',
    },
    menu_items: {
        icon: Utensils,
        label: 'Menu Items',
        color: 'text-amber-600 bg-amber-50 dark:bg-amber-500/10',
    },
    tables: {
        icon: Hash,
        label: 'Tables',
        color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-500/10',
    },
    kitchen_orders: {
        icon: ChefHat,
        label: 'Kitchen Orders',
        color: 'text-orange-600 bg-orange-50 dark:bg-orange-500/10',
    },
    deliveries: {
        icon: Truck,
        label: 'Deliveries',
        color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-500/10',
    },
    default: {
        icon: FileText,
        label: 'Results',
        color: 'text-gray-600 bg-gray-50 dark:bg-gray-800',
    },
};

const QUICK_ACTIONS = [
    { label: 'New Order', desc: 'Create a POS order', icon: Plus, color: 'from-emerald-500 to-teal-600', route: 'order.orders.create' },
    { label: 'KDS Screen', desc: 'Kitchen display', icon: ChefHat, color: 'from-purple-500 to-violet-600', route: 'kitchen.kds.index' },
    { label: 'Live Tables', desc: 'Floor status', icon: LayoutGrid, color: 'from-amber-500 to-orange-600', route: 'table.tables.live-status' },
    { label: 'All Orders', desc: 'Order history', icon: ShoppingBag, color: 'from-blue-500 to-indigo-600', route: 'order.orders.index' },
    { label: 'Deliveries', desc: 'Track deliveries', icon: Truck, color: 'from-cyan-500 to-blue-600', route: 'delivery.deliveries.index' },
    { label: 'Reports', desc: 'Analytics', icon: BarChart3, color: 'from-pink-500 to-rose-600', route: 'reports.sales.index' },
];

const POPULAR_TERMS = ['ORD-', 'Walk-in', 'Dine In', 'Delivery', 'Pending'];

const RECENT_SEARCHES_KEY = 'global_search_recent';
const MAX_RECENT = 6;

const getRecentSearches = () => {
    try {
        return JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || '[]');
    } catch {
        return [];
    }
};

const saveRecentSearch = (query) => {
    if (!query || query.length < 2) return;
    const recent = getRecentSearches().filter((q) => q !== query);
    recent.unshift(query);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(recent.slice(0, MAX_RECENT)));
};

const clearRecentSearches = () => {
    localStorage.removeItem(RECENT_SEARCHES_KEY);
};

export default function GlobalSearchModal({ forceOpen = false, onClose }) {
    const [internalOpen, setInternalOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [results, setResults] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const [recentSearches, setRecentSearches] = useState([]);

    const isOpen = forceOpen || internalOpen;
    const setIsOpen = forceOpen ? (val) => { if (!val && onClose) onClose(); } : setInternalOpen;

    const inputRef = useRef(null);
    const listRef = useRef(null);

    const allItems = useMemo(() => Object.values(results).flat(), [results]);
    const totalResults = allItems.length;

    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                if (!forceOpen) {
                    e.preventDefault();
                    setInternalOpen((prev) => !prev);
                }
            }
            if (e.key === 'Escape' && isOpen) {
                setIsOpen(false);
            }
            if (!isOpen) return;

            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((prev) => (prev + 1) % Math.max(totalResults, 1));
            }
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((prev) => (prev <= 0 ? Math.max(totalResults - 1, 0) : prev - 1));
            }
            if (e.key === 'Enter' && selectedIndex >= 0 && allItems[selectedIndex]) {
                e.preventDefault();
                handleSelect(allItems[selectedIndex].url);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, selectedIndex, allItems, totalResults, forceOpen, setIsOpen]);

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100);
            setRecentSearches(getRecentSearches());
        } else {
            setQuery('');
            setResults({});
            setSelectedIndex(-1);
        }
    }, [isOpen]);

    useEffect(() => {
        setSelectedIndex(-1);
    }, [results]);

    useEffect(() => {
        if (selectedIndex >= 0 && listRef.current) {
            const selected = listRef.current.querySelector(`[data-index="${selectedIndex}"]`);
            if (selected) selected.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
    }, [selectedIndex]);

    useEffect(() => {
        if (!isOpen || query.length < 2) {
            setResults({});
            return;
        }

        const timer = setTimeout(async () => {
            setIsLoading(true);
            try {
                const url = route('global-search', { q: query });
                const res = await fetch(url, {
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                    credentials: 'same-origin',
                });
                if (res.ok) {
                    const data = await res.json();
                    setResults(data.data || {});
                }
            } catch (error) {
                console.error('Search failed:', error);
            } finally {
                setIsLoading(false);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [query, isOpen]);

    const handleSelect = useCallback(
        (url) => {
            if (query.length >= 2) saveRecentSearch(query);
            setIsOpen(false);
            setQuery('');
            setResults({});
            setSelectedIndex(-1);
            router.visit(url);
        },
        [query, setIsOpen]
    );

    const handleQuickAction = (routeName) => {
        try {
            setIsOpen(false);
            router.visit(route(routeName));
        } catch (e) {
            console.warn('Route not found:', routeName);
        }
    };

    const hasResults = Object.keys(results).length > 0;
    const showEmptyState = !hasResults && !isLoading && query.length < 2;

    return (
        <>
            {/* Desktop Trigger */}
            {!forceOpen && (
                <button
                    type="button"
                    onClick={() => setInternalOpen(true)}
                    className="group flex items-center w-full max-w-md px-3 sm:px-4 py-2 sm:py-2.5 text-sm text-gray-500 dark:text-gray-400 bg-white dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 rounded-lg sm:rounded-xl hover:border-primary-500/50 hover:shadow-md transition-all duration-200"
                >
                    <Search className="w-4 h-4 mr-2 sm:mr-3 text-gray-400 group-hover:text-primary-500 transition-colors flex-shrink-0" />
                    <span className="flex-1 text-left truncate hidden sm:inline">
                        Search orders, customers, invoices...
                    </span>
                    <span className="flex-1 text-left truncate sm:hidden">
                        Search...
                    </span>
                    <kbd className="hidden md:inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-gray-500 bg-gray-100 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-md shadow-sm">
                        <Command className="w-3 h-3" />
                        <span>K</span>
                    </kbd>
                </button>
            )}

            {/* Modal */}
            {isOpen && (
                <div className="fixed inset-0 z-[60] flex items-start justify-center pt-[5vh] sm:pt-[8vh] px-3 sm:px-6">
                    <div
                        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300"
                        onClick={() => setIsOpen(false)}
                    />

                    <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-gray-200/50 dark:border-slate-700/50 overflow-hidden flex flex-col max-h-[85vh] sm:max-h-[80vh] animate-in fade-in zoom-in-95 duration-200 ring-1 ring-black/5 dark:ring-white/10">
                        {/* Search Input */}
                        <div className="flex items-center px-3 sm:px-5 border-b border-gray-100 dark:border-slate-800">
                            {isLoading ? (
                                <Loader2 className="w-5 h-5 text-primary-500 animate-spin flex-shrink-0" />
                            ) : (
                                <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
                            )}
                            <input
                                ref={inputRef}
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search anything..."
                                className="w-full px-2 sm:px-4 py-4 sm:py-5 text-base bg-transparent border-none outline-none focus:outline-none focus:ring-0 focus:border-none focus:shadow-none text-gray-900 dark:text-white placeholder-gray-400"
                            />
                            {query && (
                                <button
                                    type="button"
                                    onClick={() => setQuery('')}
                                    className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-md transition-colors mr-1 flex-shrink-0"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            )}
                            <kbd className="hidden sm:inline-flex items-center px-2 py-1 text-[10px] font-semibold text-gray-500 bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-md flex-shrink-0">
                                ESC
                            </kbd>
                        </div>

                        {/* Results Area */}
                        <div ref={listRef} className="overflow-y-auto custom-scrollbar">
                            {showEmptyState && (
                                <div className="p-4 sm:p-5 space-y-5">
                                    <div>
                                        <div className="flex items-center gap-2 mb-3">
                                            <Zap className="w-4 h-4 text-amber-500" />
                                            <h3 className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
                                                Quick Actions
                                            </h3>
                                        </div>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                            {QUICK_ACTIONS.map((action) => {
                                                const Icon = action.icon;
                                                return (
                                                    <button
                                                        key={action.label}
                                                        type="button"
                                                        onClick={() => handleQuickAction(action.route)}
                                                        className="group flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3 rounded-xl border border-gray-200 dark:border-slate-700 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 text-left bg-gray-50/50 dark:bg-slate-800/50"
                                                    >
                                                        <div
                                                            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br ${action.color} flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-200 flex-shrink-0`}
                                                        >
                                                            <Icon className="w-4 h-4 text-white" />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white truncate">
                                                                {action.label}
                                                            </p>
                                                            <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate hidden sm:block">
                                                                {action.desc}
                                                            </p>
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    <div>
                                        <div className="flex items-center gap-2 mb-3">
                                            <TrendingUp className="w-4 h-4 text-emerald-500" />
                                            <h3 className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
                                                Popular Searches
                                            </h3>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {POPULAR_TERMS.map((term) => (
                                                <button
                                                    key={term}
                                                    type="button"
                                                    onClick={() => setQuery(term)}
                                                    className="px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-slate-800 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 dark:hover:text-primary-400 rounded-full transition-colors border border-gray-200 dark:border-slate-700"
                                                >
                                                    {term}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {recentSearches.length > 0 && (
                                        <div>
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center gap-2">
                                                    <Clock className="w-4 h-4 text-blue-500" />
                                                    <h3 className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
                                                        Recent Searches
                                                    </h3>
                                                </div>
                                                <button
                                                    onClick={() => {
                                                        clearRecentSearches();
                                                        setRecentSearches([]);
                                                    }}
                                                    className="text-[10px] text-gray-400 hover:text-red-500 transition-colors font-medium"
                                                >
                                                    Clear all
                                                </button>
                                            </div>
                                            <ul className="space-y-1">
                                                {recentSearches.map((recent, idx) => (
                                                    <li key={idx}>
                                                        <button
                                                            type="button"
                                                            onClick={() => setQuery(recent)}
                                                            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800/80 transition-colors text-left"
                                                        >
                                                            <Clock className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                                                            <span className="text-sm text-gray-700 dark:text-gray-300 truncate">
                                                                {recent}
                                                            </span>
                                                        </button>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            )}

                            {isLoading && query.length >= 2 && (
                                <div className="p-4 sm:p-5 space-y-2">
                                    {[...Array(4)].map((_, i) => (
                                        <div
                                            key={i}
                                            className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-slate-800/50 animate-pulse"
                                        >
                                            <div className="w-10 h-10 rounded-lg bg-gray-200 dark:bg-slate-700 flex-shrink-0" />
                                            <div className="flex-1 space-y-2">
                                                <div className="h-3 bg-gray-200 dark:bg-slate-700 rounded w-3/4" />
                                                <div className="h-2 bg-gray-200 dark:bg-slate-700 rounded w-1/2" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {!hasResults && !isLoading && query.length >= 2 && (
                                <div className="flex flex-col items-center justify-center py-12 sm:py-16 text-gray-400 dark:text-gray-500">
                                    <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                                        <Search className="w-7 h-7 opacity-40" />
                                    </div>
                                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        No results for "{query}"
                                    </p>
                                    <p className="text-xs mt-1 text-gray-500">
                                        Try different keywords
                                    </p>
                                </div>
                            )}

                            {hasResults && (
                                <div className="p-2">
                                    {Object.entries(results).map(([category, items]) => {
                                        const config = CATEGORY_CONFIG[category] || CATEGORY_CONFIG.default;
                                        const Icon = config.icon;

                                        return (
                                            <div key={category} className="mb-3">
                                                <h3 className="px-3 py-2 text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest flex items-center gap-2">
                                                    <Icon className="w-3.5 h-3.5" />
                                                    {config.label}
                                                    <span className="text-[10px] font-normal normal-case tracking-normal bg-gray-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                                                        {items.length}
                                                    </span>
                                                </h3>
                                                <ul className="space-y-1">
                                                    {items.map((item) => {
                                                        const globalIndex = allItems.indexOf(item);
                                                        const isSelected = globalIndex === selectedIndex;

                                                        return (
                                                            <li key={`${category}-${item.id}`}>
                                                                <button
                                                                    type="button"
                                                                    data-index={globalIndex}
                                                                    onClick={() => handleSelect(item.url)}
                                                                    onMouseEnter={() => setSelectedIndex(globalIndex)}
                                                                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 text-left border ${
                                                                        isSelected
                                                                            ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800 shadow-sm'
                                                                            : 'bg-transparent border-transparent hover:bg-gray-100 dark:hover:bg-slate-800/80'
                                                                    }`}
                                                                >
                                                                    <div className={`p-2 rounded-lg flex-shrink-0 ${config.color}`}>
                                                                        <Icon className="w-4 h-4" />
                                                                    </div>
                                                                    <div className="flex-1 min-w-0">
                                                                        <p className={`text-sm font-semibold truncate ${
                                                                            isSelected
                                                                                ? 'text-primary-700 dark:text-primary-400'
                                                                                : 'text-gray-900 dark:text-white'
                                                                        }`}>
                                                                            {item.title}
                                                                        </p>
                                                                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                                                                            {item.subtitle}
                                                                        </p>
                                                                    </div>
                                                                    <ArrowRight className={`w-4 h-4 flex-shrink-0 ${
                                                                        isSelected
                                                                            ? 'text-primary-600 dark:text-primary-400'
                                                                            : 'text-gray-300 dark:text-gray-600'
                                                                    }`} />
                                                                </button>
                                                            </li>
                                                        );
                                                    })}
                                                </ul>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="px-4 sm:px-5 py-2.5 sm:py-3 bg-gray-50/80 dark:bg-slate-950/80 backdrop-blur border-t border-gray-100 dark:border-slate-800 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                            <div className="flex items-center gap-2 sm:gap-4">
                                <span className="flex items-center gap-1.5">
                                    <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded text-[10px] font-medium shadow-sm">
                                        ↑↓
                                    </kbd>
                                    <span className="hidden sm:inline">Navigate</span>
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded text-[10px] font-medium shadow-sm">
                                        ↵
                                    </kbd>
                                    <span className="hidden sm:inline">Open</span>
                                </span>
                            </div>
                            {totalResults > 0 && (
                                <span className="text-[11px] font-medium text-primary-600 dark:text-primary-400">
                                    {totalResults} result{totalResults !== 1 ? 's' : ''}
                                </span>
                            )}
                            <span className="flex items-center gap-1.5">
                                <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded text-[10px] font-medium shadow-sm">
                                    esc
                                </kbd>
                                <span className="hidden sm:inline">Close</span>
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}