import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, Package, Filter, AlertTriangle } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Pagination from '@/Components/Shared/Pagination';

const fmtNumber = (v) => Number(v ?? 0).toLocaleString(undefined, {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
});

const fmtMoney = (v) => Number(v ?? 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

export default function StockOverview({ items = {}, filters = {}, categories = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [categoryFilter, setCategoryFilter] = useState(filters.category || '');
    const [lowStockOnly, setLowStockOnly] = useState(filters.low_stock === '1');

    const itemList = useMemo(() => items?.data ?? [], [items]);

    const applyFilters = () => {
        router.get(route('inventory.transactions.stock'), {
            search: search.trim(),
            category: categoryFilter,
            low_stock: lowStockOnly ? '1' : '',
        }, { preserveState: true, preserveScroll: true });
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Inventory', href: '#' },
        { label: 'Stock Overview', href: route('inventory.transactions.stock') },
    ];

    return (
        <AppLayout>
            <Head title="Stock Overview" />
            <div className="space-y-3">
                <Breadcrumb title="Inventory" subTitle="Stock Overview" breadcrumbItems={breadcrumbItems} />

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by name or SKU..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="inputClass pl-10"
                            />
                        </div>
                        <div className="relative w-full md:w-48">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            <select
                                value={categoryFilter}
                                onChange={(e) => { setCategoryFilter(e.target.value); applyFilters(); }}
                                className="inputClass pl-10 appearance-none cursor-pointer"
                            >
                                <option value="">All Categories</option>
                                {categories.map((cat, i) => (
                                    <option key={i} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                        <label className="flex items-center gap-2 p-2 border border-gray-300 dark:border-slate-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700">
                            <input
                                type="checkbox"
                                checked={lowStockOnly}
                                onChange={(e) => { setLowStockOnly(e.target.checked); applyFilters(); }}
                                className="w-4 h-4 rounded text-red-600 focus:ring-red-500"
                            />
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Low Stock Only</span>
                        </label>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px]">
                            <thead className="bg-blue-50 dark:bg-blue-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">SKU</th>
                                    <th className="table-th">Item Name</th>
                                    <th className="table-th">Category</th>
                                    <th className="table-th text-right">Current Stock</th>
                                    <th className="table-th text-right">Reorder Level</th>
                                    <th className="table-th text-right">Avg. Cost</th>
                                    <th className="table-th text-right">Total Value</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {itemList.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="table-td text-center py-12">
                                            <Package className="w-12 h-12 mx-auto mb-3 text-gray-400 opacity-30" />
                                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">No items found</p>
                                        </td>
                                    </tr>
                                ) : itemList.map((item) => {
                                    const currentStock = Number(item.current_stock || 0);
                                    const reorderLevel = Number(item.reorder_level || 0);
                                    const isLow = currentStock <= reorderLevel;
                                    const totalValue = currentStock * Number(item.average_cost || 0);

                                    return (
                                        <tr key={item.id} className="table-row-hover">
                                            <td className="table-td font-mono text-xs text-gray-700 dark:text-gray-300">{item.sku}</td>
                                            <td className="table-td">
                                                <p className="font-medium text-gray-900 dark:text-white text-sm">{item.name}</p>
                                                {isLow && (
                                                    <span className="inline-flex items-center gap-1 text-[10px] text-red-600 dark:text-red-400 mt-0.5">
                                                        <AlertTriangle className="w-3 h-3" /> Low Stock
                                                    </span>
                                                )}
                                            </td>
                                            <td className="table-td text-sm text-gray-600 dark:text-gray-300">{item.category || '—'}</td>
                                            <td className={`table-td text-right font-mono font-semibold ${isLow ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
                                                {fmtNumber(currentStock)}
                                            </td>
                                            <td className="table-td text-right font-mono text-gray-600 dark:text-gray-300">{fmtNumber(reorderLevel)}</td>
                                            <td className="table-td text-right font-mono text-gray-600 dark:text-gray-300">Rs. {fmtMoney(item.average_cost)}</td>
                                            <td className="table-td text-right font-mono font-semibold text-gray-900 dark:text-white">Rs. {fmtMoney(totalValue)}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    <Pagination links={items.links} from={items.from} to={items.to} total={items.total} />
                </div>
            </div>
        </AppLayout>
    );
}