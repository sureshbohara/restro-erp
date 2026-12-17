import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Edit,
    Trash2,
    FileSpreadsheet,
    Package,
    Calculator,
    ChefHat,
    CheckCircle,
    XCircle,
    AlertTriangle,
    Layers,
    Clock,
    User,
    Scale,
} from 'lucide-react';

import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Modal from '@/Components/Shared/Modal';

const fmtMoney = (v) =>
    Number(v ?? 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

const fmtDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

export default function RecipeShow({ recipe }) {
    const [showDeleteModal, setShowDeleteModal] = React.useState(false);
    const [processing, setProcessing] = React.useState(false);

    const handleStatusToggle = () => {
        if (window.confirm(`Are you sure you want to ${recipe.is_active ? 'deactivate' : 'activate'} this recipe?`)) {
            router.post(
                route('recipe.recipes.status', recipe.id),
                { is_active: !recipe.is_active },
                { preserveScroll: true }
            );
        }
    };

    const handleDelete = () => {
        setProcessing(true);
        router.delete(route('recipe.recipes.destroy', recipe.id), {
            preserveScroll: true,
            onSuccess: () => setShowDeleteModal(false),
            onFinish: () => setProcessing(false),
        });
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Recipes', href: route('recipe.recipes.index') },
        { label: recipe.name, href: '#' },
    ];

    const totalIngredients = recipe.ingredients?.length || 0;

    return (
        <AppLayout>
            <Head title={`Recipe: ${recipe.name}`} />

            <div className="space-y-3 print:space-y-0">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 print:hidden">
                    <Breadcrumb
                        title="Recipe Details"
                        subTitle={recipe.name}
                        breadcrumbItems={breadcrumbItems}
                    />

                    <div className="flex gap-2">
                        <Link href={route('recipe.recipes.index')}>
                            <Button variant="secondary" size="sm">
                                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                            </Button>
                        </Link>
                        <Button variant="secondary" size="sm" onClick={handleStatusToggle}>
                            {recipe.is_active ? (
                                <>
                                    <XCircle className="w-4 h-4 mr-1.5 text-red-600" /> Deactivate
                                </>
                            ) : (
                                <>
                                    <CheckCircle className="w-4 h-4 mr-1.5 text-emerald-600" /> Activate
                                </>
                            )}
                        </Button>
                        <Link href={route('recipe.recipes.edit', recipe.id)}>
                            <Button variant="primary" size="sm">
                                <Edit className="w-4 h-4 mr-1.5" /> Edit Recipe
                            </Button>
                        </Link>
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setShowDeleteModal(true)}
                            className="text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                            <Trash2 className="w-4 h-4 mr-1.5" /> Delete
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <StatCard
                        label="Total Recipe Cost"
                        value={`Rs. ${fmtMoney(recipe.total_cost)}`}
                        icon={Calculator}
                        color="emerald"
                    />
                    <StatCard
                        label="Cost Per Portion"
                        value={`Rs. ${fmtMoney(recipe.cost_per_portion)}`}
                        icon={ChefHat}
                        color="blue"
                    />
                    <StatCard
                        label="Yield Quantity"
                        value={`${recipe.yield_quantity} ${recipe.yield_unit?.name || recipe.yield_unit?.symbol || 'Portions'}`}
                        icon={Scale}
                        color="purple"
                    />
                    <StatCard
                        label="Total Ingredients"
                        value={`${totalIngredients} Items`}
                        icon={Package}
                        color="amber"
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                    <div className="lg:col-span-2 space-y-3">
                        <div className="card p-4 print:shadow-none print:border print:border-gray-300">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                <Package className="w-4 h-4 text-emerald-600" />
                                Ingredients / Raw Materials
                            </h3>

                            {totalIngredients === 0 ? (
                                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                    <Package className="w-12 h-12 mx-auto mb-2 opacity-30" />
                                    <p className="text-sm">No ingredients added to this recipe.</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-700">
                                            <tr>
                                                <th className="text-left py-2 px-3 font-medium text-gray-600 dark:text-gray-400 text-xs">Item (Raw Material)</th>
                                                <th className="text-center py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">Qty</th>
                                                <th className="text-center py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">Unit</th>
                                                <th className="text-right py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">Unit Cost</th>
                                                <th className="text-center py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">Wastage %</th>
                                                <th className="text-right py-2 px-3 font-medium text-gray-600 dark:text-gray-400 text-xs">Total Cost</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                            {recipe.ingredients.map((ing, index) => (
                                                <tr key={index} className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                                                    <td className="py-2 px-3">
                                                        <p className="font-medium text-gray-900 dark:text-white text-sm">
                                                            {ing.item?.name || 'Unknown Item'}
                                                        </p>
                                                        <p className="text-[10px] text-gray-500 dark:text-gray-400 font-mono">
                                                            {ing.item?.sku || '—'}
                                                        </p>
                                                        {ing.notes && (
                                                            <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-0.5 italic">
                                                                📝 {ing.notes}
                                                            </p>
                                                        )}
                                                    </td>
                                                    <td className="py-2 px-2 text-center text-gray-700 dark:text-gray-300 font-mono">
                                                        {Number(ing.quantity).toFixed(3)}
                                                    </td>
                                                    <td className="py-2 px-2 text-center text-gray-600 dark:text-gray-400 text-xs">
                                                        {ing.unit?.name || ing.unit?.symbol || '—'}
                                                    </td>
                                                    <td className="py-2 px-2 text-right text-gray-700 dark:text-gray-300 font-mono">
                                                        Rs. {fmtMoney(ing.unit_cost)}
                                                    </td>
                                                    <td className="py-2 px-2 text-center">
                                                        {ing.wastage_percent > 0 ? (
                                                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                                                                <AlertTriangle className="w-3 h-3 mr-1" />
                                                                {Number(ing.wastage_percent).toFixed(1)}%
                                                            </span>
                                                        ) : (
                                                            <span className="text-gray-400">0%</span>
                                                        )}
                                                    </td>
                                                    <td className="py-2 px-3 text-right font-semibold text-emerald-600 dark:text-emerald-400 font-mono">
                                                        Rs. {fmtMoney(ing.total_cost)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot className="bg-emerald-50 dark:bg-emerald-900/10 border-t-2 border-emerald-200 dark:border-emerald-800">
                                            <tr>
                                                <td colSpan="5" className="py-2 px-3 text-right font-bold text-gray-900 dark:text-white text-sm">
                                                    Grand Total Cost:
                                                </td>
                                                <td className="py-2 px-3 text-right font-bold text-emerald-600 dark:text-emerald-400 font-mono text-base">
                                                    Rs. {fmtMoney(recipe.total_cost)}
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            )}
                        </div>

                        {recipe.instructions && (
                            <div className="card p-4 print:shadow-none print:border print:border-gray-300">
                                <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                    <FileSpreadsheet className="w-4 h-4 text-blue-600" />
                                    Preparation Instructions
                                </h3>
                                <div className="prose prose-sm dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                                    {recipe.instructions}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="space-y-3">
                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                <Layers className="w-4 h-4 text-purple-600" />
                                Linked Menu Item
                            </h3>
                            {recipe.menu_item ? (
                                <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                                    <p className="font-bold text-purple-700 dark:text-purple-300">
                                        {recipe.menu_item.name}
                                    </p>
                                    <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">
                                        Menu ID: {recipe.menu_item.id}
                                    </p>
                                </div>
                            ) : (
                                <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                                    Not linked to any menu item.
                                </p>
                            )}
                        </div>

                        {recipe.variations && recipe.variations.length > 0 && (
                            <div className="card p-4">
                                <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                    <Layers className="w-4 h-4 text-indigo-600" />
                                    Variations ({recipe.variations.length})
                                </h3>
                                <div className="space-y-2">
                                    {recipe.variations.map((variation, index) => (
                                        <div
                                            key={index}
                                            className="p-3 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700"
                                        >
                                            <p className="font-medium text-sm text-gray-900 dark:text-white">
                                                {variation.name}
                                            </p>
                                            <div className="flex justify-between mt-1 text-xs">
                                                <span className="text-gray-500 dark:text-gray-400">Price Adj:</span>
                                                <span className={`font-mono font-medium ${
                                                    variation.price_adjustment >= 0 ? 'text-emerald-600' : 'text-red-600'
                                                }`}>
                                                    {variation.price_adjustment >= 0 ? '+' : ''}Rs. {fmtMoney(variation.price_adjustment)}
                                                </span>
                                            </div>
                                            <div className="flex justify-between text-xs">
                                                <span className="text-gray-500 dark:text-gray-400">Cost Adj:</span>
                                                <span className={`font-mono font-medium ${
                                                    variation.cost_adjustment >= 0 ? 'text-emerald-600' : 'text-red-600'
                                                }`}>
                                                    {variation.cost_adjustment >= 0 ? '+' : ''}Rs. {fmtMoney(variation.cost_adjustment)}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                <Clock className="w-4 h-4 text-gray-600" />
                                Recipe Information
                            </h3>
                            <div className="space-y-2 text-sm">
                                <InfoRow label="Status">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                                        recipe.is_active
                                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                            : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                                    }`}>
                                        {recipe.is_active ? 'Active' : 'Inactive'}
                                    </span>
                                </InfoRow>
                                <InfoRow label="Created At">
                                    <span className="text-gray-900 dark:text-white">
                                        {fmtDate(recipe.created_at)}
                                    </span>
                                </InfoRow>
                                <InfoRow label="Last Updated">
                                    <span className="text-gray-900 dark:text-white">
                                        {fmtDate(recipe.updated_at)}
                                    </span>
                                </InfoRow>
                                {recipe.creator && (
                                    <InfoRow label="Created By">
                                        <span className="text-gray-900 dark:text-white flex items-center gap-1">
                                            <User className="w-3 h-3" />
                                            {recipe.creator.name || 'Unknown'}
                                        </span>
                                    </InfoRow>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Modal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                title="Delete Recipe"
                size="sm"
            >
                <div className="space-y-3">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Are you sure you want to delete the recipe <strong>{recipe.name}</strong>? This action cannot be undone.
                    </p>
                    <div className="flex gap-2">
                        <Button
                            variant="secondary"
                            onClick={() => setShowDeleteModal(false)}
                            className="flex-1"
                            disabled={processing}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="primary"
                            onClick={handleDelete}
                            isLoading={processing}
                            disabled={processing}
                            className="flex-1 !bg-red-600 hover:!bg-red-700"
                        >
                            Confirm Delete
                        </Button>
                    </div>
                </div>
            </Modal>
        </AppLayout>
    );
}

function StatCard({ label, value, icon: Icon, color = 'emerald' }) {
    const colorClasses = {
        emerald: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400',
        blue: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400',
        purple: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400',
        amber: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400',
    };

    return (
        <div className={`card p-4 border-l-4 ${colorClasses[color]} flex items-center justify-between`}>
            <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{label}</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
            </div>
            <Icon className="w-8 h-8 opacity-20" />
        </div>
    );
}

function InfoRow({ label, children }) {
    return (
        <div className="flex justify-between items-center gap-2 py-1 border-b border-gray-100 dark:border-slate-800 last:border-0">
            <span className="text-gray-500 dark:text-gray-400 text-xs">{label}</span>
            <div className="text-right">{children}</div>
        </div>
    );
}