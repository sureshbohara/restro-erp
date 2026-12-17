import React from 'react';
import { Link } from '@inertiajs/react';
import { Pencil, Trash2, Leaf, Beef, Package } from 'lucide-react';
import Button from '@/Components/Shared/Button';

export default function MenuItemsTable({ items = [], onStatusChange, onStockChange, onDelete }) {
    if (!items || items.length === 0) {
        return (
            <div className="card p-12 text-center">
                <Package className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No menu items found</p>
                <p className="text-sm text-gray-400 mt-1">Add your first menu item to get started</p>
            </div>
        );
    }

    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1100px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Item Details</th>
                            <th className="table-th">Category</th>
                            <th className="table-th">SKU</th>
                            <th className="table-th">Cost Price</th>
                            <th className="table-th">Selling Price</th>
                            <th className="table-th">Stock</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {items.map((item) => (
                            <tr key={item.id} className="table-row-hover">
                                <td className="table-td">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden flex-shrink-0 border border-gray-200 dark:border-slate-700">
                                            {item.image_url ? (
                                                <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <Package className="w-6 h-6 text-gray-400" />
                                            )}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-gray-900 dark:text-white text-sm">{item.name}</span>
                                                {item.is_veg ? (
                                                    <Leaf className="w-4 h-4 text-emerald-600" title="Vegetarian" />
                                                ) : (
                                                    <Beef className="w-4 h-4 text-red-600" title="Non-Vegetarian" />
                                                )}
                                            </div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                                Prep: {item.prep_time_minutes || 0} mins
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td className="table-td">
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                                        {item.category_name || 'Uncategorized'}
                                    </span>
                                </td>
                                <td className="table-td font-mono text-sm text-gray-600 dark:text-gray-300">{item.sku || '—'}</td>
                                <td className="table-td font-mono text-sm text-gray-600 dark:text-gray-300">Rs. {Number(item.cost_price || 0).toLocaleString()}</td>
                                <td className="table-td font-mono text-sm font-semibold text-gray-900 dark:text-white">Rs. {Number(item.price || 0).toLocaleString()}</td>
                                <td className="table-td">
                                    <button
                                        type="button"
                                        onClick={() => onStockChange(item.id, Boolean(item.in_stock))}
                                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${Boolean(item.in_stock) ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                                        title={Boolean(item.in_stock) ? 'In Stock' : 'Out of Stock'}
                                    >
                                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${Boolean(item.in_stock) ? 'translate-x-6' : 'translate-x-1'}`} />
                                    </button>
                                </td>
                                <td className="table-td">
                                    <button
                                        type="button"
                                        onClick={() => onStatusChange(item.id, Boolean(item.is_active))}
                                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${Boolean(item.is_active) ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                                        title={Boolean(item.is_active) ? 'Active' : 'Inactive'}
                                    >
                                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${Boolean(item.is_active) ? 'translate-x-6' : 'translate-x-1'}`} />
                                    </button>
                                </td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Link href={route('menu.items.edit', item.id)}>
                                            <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50">
                                                <Pencil className="w-3.5 h-3.5" />
                                            </Button>
                                        </Link>
                                        <Button variant="outline" size="sm" onClick={() => onDelete(item.id, item.name)} className="text-red-600 border-red-200 hover:bg-red-50">
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}