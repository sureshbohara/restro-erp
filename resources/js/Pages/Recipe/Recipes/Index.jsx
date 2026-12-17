import React, { useState, useMemo } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Search, FileSpreadsheet, Filter, Eye, Edit, Trash2, Plus, DollarSign } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

const fmtMoney = (v) =>
    Number(v ?? 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

export default function RecipesIndex({ recipes = {}, filters = {}, menuItems = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [activeFilter, setActiveFilter] = useState(filters.is_active ?? '');

    const recipeList = useMemo(() => recipes?.data ?? [], [recipes]);

    const applyFilters = () => {
        router.get(route('recipe.recipes.index'), {
            search: search.trim(),
            is_active: activeFilter,
        }, { preserveState: true, preserveScroll: true });
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Inventory & Recipe', href: '#' },
        { label: 'Recipes & Costing', href: route('recipe.recipes.index') },
    ];

    return (
        <AppLayout>
            <Head title="Recipes & Costing" />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Inventory & Recipe"
                        subTitle="Recipes & Costing"
                        breadcrumbItems={breadcrumbItems}
                    />
                    <Link href={route('recipe.recipes.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> Create Recipe
                        </Button>
                    </Link>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by recipe or menu item name..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="inputClass pl-10"
                            />
                        </div>

                        <div className="relative w-full md:w-56">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            <select
                                value={activeFilter}
                                onChange={(e) => {
                                    setActiveFilter(e.target.value);
                                    router.get(route('recipe.recipes.index'), {
                                        search: search.trim(),
                                        is_active: e.target.value,
                                    }, { preserveState: true, preserveScroll: true });
                                }}
                                className="inputClass pl-10 appearance-none cursor-pointer"
                            >
                                <option value="">All Recipes</option>
                                <option value="1">Active Only</option>
                                <option value="0">Inactive Only</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Recipe Name</th>
                                    <th className="table-th">Menu Item</th>
                                    <th className="table-th">Yield</th>
                                    <th className="table-th text-right">Total Cost</th>
                                    <th className="table-th text-right">Cost/Portion</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {recipeList.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="table-td text-center py-12">
                                            <FileSpreadsheet className="w-12 h-12 mx-auto mb-3 text-gray-400 opacity-30" />
                                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                                No recipes found
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                Create your first recipe to start tracking food costs.
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    recipeList.map((recipe) => (
                                        <tr key={recipe.id} className="table-row-hover">
                                            <td className="table-td">
                                                <span className="font-semibold text-gray-900 dark:text-white">
                                                    {recipe.name}
                                                </span>
                                            </td>
                                            <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                                {recipe.menu_item?.name || '—'}
                                            </td>
                                            <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                                {recipe.yield_quantity} {recipe.yield_unit?.name || ''}
                                            </td>
                                            <td className="table-td text-right font-mono text-gray-700 dark:text-gray-300">
                                                Rs. {fmtMoney(recipe.total_cost)}
                                            </td>
                                            <td className="table-td text-right font-mono font-semibold text-emerald-600">
                                                Rs. {fmtMoney(recipe.cost_per_portion)}
                                            </td>
                                            <td className="table-td">
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                                                    recipe.is_active
                                                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                                        : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                                                }`}>
                                                    {recipe.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="table-td text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Link href={route('recipe.recipes.show', recipe.id)}>
                                                        <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                                                            <Eye className="w-4 h-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={route('recipe.recipes.edit', recipe.id)}>
                                                        <Button variant="outline" size="sm" className="text-amber-600 border-amber-200 hover:bg-amber-50 dark:hover:bg-amber-900/20">
                                                            <Edit className="w-4 h-4" />
                                                        </Button>
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}