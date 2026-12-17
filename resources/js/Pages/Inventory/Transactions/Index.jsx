import React, { useState, useMemo } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Search, FileText, Filter, Eye } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Pagination from '@/Components/Shared/Pagination';

const TYPE_CONFIG = {
    in: { label: 'Stock In', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    out: { label: 'Stock Out', cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
    transfer_in: { label: 'Transfer In', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    transfer_out: { label: 'Transfer Out', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
    adjustment: { label: 'Adjustment', cls: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
    wastage: { label: 'Wastage', cls: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
    damage: { label: 'Damage', cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
    recipe_deduction: { label: 'Recipe Deduction', cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
};

const fmtMoney = (v) => Number(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtNum = (v) => Number(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default function TransactionsIndex({ transactions = {}, filters = {}, stores = [], items = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [typeFilter, setTypeFilter] = useState(filters.type || '');
    const [storeFilter, setStoreFilter] = useState(filters.store_id || '');
    const [itemFilter, setItemFilter] = useState(filters.item_id || '');

    const txList = useMemo(() => transactions?.data ?? [], [transactions]);

    const applyFilters = () => {
        router.get(route('inventory.transactions.index'), {
            search: search.trim(),
            type: typeFilter,
            store_id: storeFilter,
            item_id: itemFilter,
        }, { preserveState: true, preserveScroll: true });
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Inventory', href: '#' },
        { label: 'Transactions', href: route('inventory.transactions.index') },
    ];

    return (
        <AppLayout>
            <Head title="Inventory Transactions" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Inventory" subTitle="Transactions Ledger" breadcrumbItems={breadcrumbItems} />
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by transaction no..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="inputClass pl-10"
                            />
                        </div>
                        <div className="relative w-full md:w-48">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            <select value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); applyFilters(); }} className="inputClass pl-10 appearance-none cursor-pointer">
                                <option value="">All Types</option>
                                {Object.entries(TYPE_CONFIG).map(([key, config]) => (
                                    <option key={key} value={key}>{config.label}</option>
                                ))}
                            </select>
                        </div>
                        <div className="relative w-full md:w-48">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            <select value={storeFilter} onChange={(e) => { setStoreFilter(e.target.value); applyFilters(); }} className="inputClass pl-10 appearance-none cursor-pointer">
                                <option value="">All Stores</option>
                                {stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                        <div className="relative w-full md:w-48">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            <select value={itemFilter} onChange={(e) => { setItemFilter(e.target.value); applyFilters(); }} className="inputClass pl-10 appearance-none cursor-pointer">
                                <option value="">All Items</option>
                                {items.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Trans. No</th>
                                    <th className="table-th">Date</th>
                                    <th className="table-th">Type</th>
                                    <th className="table-th">Item</th>
                                    <th className="table-th">Store</th>
                                    <th className="table-th text-right">Qty</th>
                                    <th className="table-th text-right">Total Cost</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {txList.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="table-td text-center py-12">
                                            <FileText className="w-12 h-12 mx-auto mb-3 text-gray-400 opacity-30" />
                                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">No transactions found</p>
                                        </td>
                                    </tr>
                                ) : txList.map((tx) => {
                                    const typeConfig = TYPE_CONFIG[tx.type] || TYPE_CONFIG.in;
                                    return (
                                        <tr key={tx.id} className="table-row-hover">
                                            <td className="table-td font-mono text-xs text-blue-600 dark:text-blue-400">{tx.transaction_no}</td>
                                            <td className="table-td text-sm text-gray-600 dark:text-gray-300">{fmtDate(tx.transaction_date)}</td>
                                            <td className="table-td">
                                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${typeConfig.cls}`}>
                                                    {typeConfig.label}
                                                </span>
                                            </td>
                                            <td className="table-td text-sm font-medium text-gray-900 dark:text-white">
                                                {tx.item?.name || '—'}
                                                <p className="text-[10px] text-gray-500 font-mono">{tx.item?.sku || ''}</p>
                                            </td>
                                            <td className="table-td text-sm text-gray-600 dark:text-gray-300">{tx.store?.name || '—'}</td>
                                            <td className="table-td text-right font-mono text-gray-700 dark:text-gray-300">{fmtNum(tx.quantity)}</td>
                                            <td className="table-td text-right font-mono font-semibold text-gray-900 dark:text-white">Rs. {fmtMoney(tx.total_cost)}</td>
                                            <td className="table-td text-right">
                                                <Link href={route('inventory.transactions.show', tx.id)}>
                                                    <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                                                        <Eye className="w-3.5 h-3.5" />
                                                    </Button>
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    <Pagination links={transactions.links} from={transactions.from} to={transactions.to} total={transactions.total} />
                </div>
            </div>
        </AppLayout>
    );
}