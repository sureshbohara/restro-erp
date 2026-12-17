import React, { useState, useMemo } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Plus,
    Trash2,
    Save,
    FileSpreadsheet,
    Calculator,
    AlertCircle,
    ChefHat,
    Package,
    Loader2,
} from 'lucide-react';

import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import FormInput from '@/Components/Shared/FormInput';

const fmtMoney = (v) =>
    Number(v ?? 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

export default function RecipeForm({
    recipe = null,
    menuItems = [],
    items = [],
    units = [],
}) {
    const isEdit = !!recipe;

    const { data, setData, post, put, processing, errors } = useForm({
        name: recipe?.name || '',
        menu_item_id: recipe?.menu_item_id || '',
        yield_quantity: recipe?.yield_quantity || 1,
        yield_unit_id: recipe?.yield_unit_id || '',
        is_active: recipe?.is_active ?? true,
        instructions: recipe?.instructions || '',
        ingredients: recipe?.ingredients?.map((ing) => ({
            id: ing.id || null,
            item_id: ing.item_id || '',
            quantity: ing.quantity || 0,
            unit_id: ing.unit_id || '',
            unit_cost: ing.unit_cost || 0,
            wastage_percent: ing.wastage_percent || 0,
            total_cost: ing.total_cost || 0,
            notes: ing.notes || '',
        })) || [],
    });

    const calculateIngredientCost = (ingredient) => {
        const quantity = parseFloat(ingredient.quantity) || 0;
        const unitCost = parseFloat(ingredient.unit_cost) || 0;
        const wastagePercent = parseFloat(ingredient.wastage_percent) || 0;

        const effectiveQuantity = quantity * (1 + wastagePercent / 100);
        const totalCost = effectiveQuantity * unitCost;

        return Math.round(totalCost * 100) / 100;
    };

    const updateIngredient = (index, field, value) => {
        const updatedIngredients = [...data.ingredients];
        updatedIngredients[index] = {
            ...updatedIngredients[index],
            [field]: value,
        };

        if (['quantity', 'unit_cost', 'wastage_percent'].includes(field)) {
            updatedIngredients[index].total_cost = calculateIngredientCost(
                updatedIngredients[index]
            );
        }

        setData('ingredients', updatedIngredients);
    };

    const addIngredient = () => {
        setData('ingredients', [
            ...data.ingredients,
            {
                id: null,
                item_id: '',
                quantity: 0,
                unit_id: '',
                unit_cost: 0,
                wastage_percent: 0,
                total_cost: 0,
                notes: '',
            },
        ]);
    };

    const removeIngredient = (index) => {
        const updatedIngredients = data.ingredients.filter((_, i) => i !== index);
        setData('ingredients', updatedIngredients);
    };

    const totalCost = useMemo(() => {
        return data.ingredients.reduce((sum, ing) => sum + (ing.total_cost || 0), 0);
    }, [data.ingredients]);

    const costPerPortion = useMemo(() => {
        const yieldQty = parseFloat(data.yield_quantity) || 1;
        return yieldQty > 0 ? totalCost / yieldQty : 0;
    }, [totalCost, data.yield_quantity]);

    const submit = (e) => {
        e.preventDefault();

        const method = isEdit ? put : post;
        const url = isEdit
            ? route('recipe.recipes.update', recipe.id)
            : route('recipe.recipes.store');

        method(url, {
            preserveScroll: true,
        });
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Recipes', href: route('recipe.recipes.index') },
        { label: isEdit ? 'Edit Recipe' : 'Create Recipe', href: '#' },
    ];

    return (
        <AppLayout>
            <Head title={isEdit ? 'Edit Recipe' : 'Create Recipe'} />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <Breadcrumb
                        title="Recipe Management"
                        subTitle={isEdit ? 'Edit Recipe' : 'Create Recipe'}
                        breadcrumbItems={breadcrumbItems}
                    />

                    <div className="flex gap-2">
                        <Link href={route('recipe.recipes.index')}>
                            <Button variant="secondary" size="sm">
                                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                            </Button>
                        </Link>
                    </div>
                </div>

                <form onSubmit={submit} className="space-y-4">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <div className="lg:col-span-2 space-y-4">
                            <div className="card p-4">
                                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                    <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                                    Recipe Information
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput
                                        label="Recipe Name"
                                        type="text"
                                        value={data.name}
                                        onChange={(v) => setData('name', v)}
                                        error={errors.name}
                                        required
                                        placeholder="e.g., Chicken Momo Recipe"
                                    />

                                    <FormInput
                                        label="Menu Item"
                                        type="select"
                                        value={data.menu_item_id}
                                        onChange={(v) => setData('menu_item_id', v)}
                                        error={errors.menu_item_id}
                                        required
                                        options={[
                                            { value: '', label: '— Select Menu Item —' },
                                            ...menuItems.map((item) => ({
                                                value: item.id,
                                                label: item.name,
                                            })),
                                        ]}
                                    />

                                    <FormInput
                                        label="Yield Quantity"
                                        type="number"
                                        step="0.001"
                                        min="0.001"
                                        value={data.yield_quantity}
                                        onChange={(v) => setData('yield_quantity', v)}
                                        error={errors.yield_quantity}
                                        required
                                        placeholder="e.g., 10"
                                    />

                                    <FormInput
                                        label="Yield Unit"
                                        type="select"
                                        value={data.yield_unit_id}
                                        onChange={(v) => setData('yield_unit_id', v)}
                                        error={errors.yield_unit_id}
                                        options={[
                                            { value: '', label: '— Select Unit —' },
                                            ...units.map((unit) => ({
                                                value: unit.id,
                                                label: `${unit.name} (${unit.symbol})`,
                                            })),
                                        ]}
                                    />

                                    <div className="md:col-span-2">
                                        <FormInput
                                            label="Instructions / Preparation Notes"
                                            type="textarea"
                                            value={data.instructions}
                                            onChange={(v) => setData('instructions', v)}
                                            error={errors.instructions}
                                            rows={4}
                                            placeholder="Describe the preparation process..."
                                        />
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            id="is_active"
                                            checked={data.is_active}
                                            onChange={(e) => setData('is_active', e.target.checked)}
                                            className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                                        />
                                        <label htmlFor="is_active" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Active Recipe
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div className="card p-4">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                        <Package className="w-4 h-4 text-emerald-600" />
                                        Ingredients ({data.ingredients.length})
                                    </h3>
                                    <Button
                                        type="button"
                                        variant="primary"
                                        size="sm"
                                        onClick={addIngredient}
                                    >
                                        <Plus className="w-4 h-4 mr-1.5" /> Add Ingredient
                                    </Button>
                                </div>

                                {errors.ingredients && (
                                    <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                        <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                                            <AlertCircle className="w-4 h-4" />
                                            {typeof errors.ingredients === 'string'
                                                ? errors.ingredients
                                                : 'Please check ingredient details'}
                                        </p>
                                    </div>
                                )}

                                {data.ingredients.length === 0 ? (
                                    <div className="text-center py-8 border-2 border-dashed border-gray-300 dark:border-slate-700 rounded-lg">
                                        <Package className="w-12 h-12 mx-auto mb-3 text-gray-400 opacity-30" />
                                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                            No ingredients added yet
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            Click "Add Ingredient" to start
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {data.ingredients.map((ingredient, index) => (
                                            <div
                                                key={index}
                                                className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700"
                                            >
                                                <div className="flex items-center justify-between mb-3">
                                                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                                                        Ingredient #{index + 1}
                                                    </h4>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeIngredient(index)}
                                                        className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                                        title="Remove ingredient"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                                    <div className="lg:col-span-2">
                                                        <FormInput
                                                            label="Item (Raw Material)"
                                                            type="select"
                                                            value={ingredient.item_id}
                                                            onChange={(v) => updateIngredient(index, 'item_id', v)}
                                                            error={errors[`ingredients.${index}.item_id`]}
                                                            required
                                                            options={[
                                                                { value: '', label: '— Select Item —' },
                                                                ...items.map((item) => ({
                                                                    value: item.id,
                                                                    label: `${item.name} (${item.sku})`,
                                                                })),
                                                            ]}
                                                        />
                                                    </div>

                                                    <FormInput
                                                        label="Quantity"
                                                        type="number"
                                                        step="0.001"
                                                        min="0.001"
                                                        value={ingredient.quantity}
                                                        onChange={(v) => updateIngredient(index, 'quantity', v)}
                                                        error={errors[`ingredients.${index}.quantity`]}
                                                        required
                                                        placeholder="0.000"
                                                    />

                                                    <FormInput
                                                        label="Unit"
                                                        type="select"
                                                        value={ingredient.unit_id}
                                                        onChange={(v) => updateIngredient(index, 'unit_id', v)}
                                                        error={errors[`ingredients.${index}.unit_id`]}
                                                        options={[
                                                            { value: '', label: '— Select Unit —' },
                                                            ...units.map((unit) => ({
                                                                value: unit.id,
                                                                label: `${unit.name} (${unit.symbol})`,
                                                            })),
                                                        ]}
                                                    />

                                                    <FormInput
                                                        label="Unit Cost (Rs.)"
                                                        type="number"
                                                        step="0.01"
                                                        min="0"
                                                        value={ingredient.unit_cost}
                                                        onChange={(v) => updateIngredient(index, 'unit_cost', v)}
                                                        error={errors[`ingredients.${index}.unit_cost`]}
                                                        placeholder="0.00"
                                                    />

                                                    <FormInput
                                                        label="Wastage %"
                                                        type="number"
                                                        step="0.01"
                                                        min="0"
                                                        max="100"
                                                        value={ingredient.wastage_percent}
                                                        onChange={(v) => updateIngredient(index, 'wastage_percent', v)}
                                                        error={errors[`ingredients.${index}.wastage_percent`]}
                                                        placeholder="0.00"
                                                    />

                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                                            Total Cost (Rs.)
                                                        </label>
                                                        <div className="w-full px-3 py-2 text-sm font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                                                            {fmtMoney(ingredient.total_cost)}
                                                        </div>
                                                    </div>

                                                    <div className="md:col-span-2 lg:col-span-3">
                                                        <FormInput
                                                            label="Notes (Optional)"
                                                            type="text"
                                                            value={ingredient.notes}
                                                            onChange={(v) => updateIngredient(index, 'notes', v)}
                                                            error={errors[`ingredients.${index}.notes`]}
                                                            placeholder="e.g., Use fresh chicken only"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="card p-4">
                                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                    <Calculator className="w-4 h-4 text-emerald-600" />
                                    Cost Summary
                                </h3>

                                <div className="space-y-3">
                                    <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total Recipe Cost</p>
                                        <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                                            Rs. {fmtMoney(totalCost)}
                                        </p>
                                    </div>

                                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Cost Per Portion</p>
                                        <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                            Rs. {fmtMoney(costPerPortion)}
                                        </p>
                                        <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1">
                                            Based on {data.yield_quantity || 1} portions
                                        </p>
                                    </div>

                                    <div className="p-3 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700">
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total Ingredients</p>
                                        <p className="text-lg font-bold text-gray-900 dark:text-white">
                                            {data.ingredients.length} items
                                        </p>
                                    </div>

                                    {data.menu_item_id && (
                                        <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Linked Menu Item</p>
                                            <p className="text-sm font-bold text-purple-600 dark:text-purple-400">
                                                {menuItems.find((m) => m.id === parseInt(data.menu_item_id))?.name || '—'}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-slate-700">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? (
                                            <>
                                                <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Save className="w-5 h-5 mr-2" /> {isEdit ? 'Update Recipe' : 'Create Recipe'}
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>

                            <div className="card p-4">
                                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                                    <ChefHat className="w-4 h-4 text-amber-600" />
                                    Recipe Tips
                                </h3>
                                <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1.5 list-disc list-inside">
                                    <li>Add all raw materials used in this recipe</li>
                                    <li>Include wastage % for items that shrink during cooking</li>
                                    <li>Yield quantity = number of portions this recipe makes</li>
                                    <li>Cost per portion helps you set menu prices</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}