import React, { useEffect } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { UtensilsCrossed, Save, ArrowLeft, Loader2, Image as ImageIcon, X, Plus, Trash2, Info, AlertCircle } from 'lucide-react'; // ⭐ AlertCircle added
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { useImageUpload } from '@/hooks/useImageUpload';

export default function MenuItemForm({ item = null, dropdownData = {} }) {
    const isEdit = !!item;
    const { fileInputRef, previewImage, handleImageChange, removeImage } = useImageUpload(item?.image_url);
    
    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: '',
        menu_category_id: '',
        sku: '',
        name: '',
        description: '',
        price: '',
        cost_price: '',
        tax_rate_id: '',
        is_veg: true,
        is_active: true,
        in_stock: true,
        prep_time_minutes: 0,
        preparation_counter_id: '', 
        image: null,
        remove_image: false,
        variants: [],
        modifier_group_ids: [],
    });

    useEffect(() => {
        if (item) {
            setData({
                branch_id: item.branch_id ?? '',
                menu_category_id: item.menu_category_id ?? '',
                sku: item.sku ?? '',
                name: item.name ?? '',
                description: item.description ?? '',
                price: item.price ?? '',
                cost_price: item.cost_price ?? '',
                tax_rate_id: item.tax_rate_id ?? '',
                is_veg: item.is_veg ?? true,
                is_active: item.is_active ?? true,
                in_stock: item.in_stock ?? true,
                prep_time_minutes: item.prep_time_minutes ?? 0,
                preparation_counter_id: item.preparation_counter_id ?? '', // ⭐ ADD THIS
                image: null,
                remove_image: false,
                variants: item.variants?.map(v => ({
                    name: v.name ?? '',
                    price: v.price ?? '',
                    cost_price: v.cost_price ?? '',
                })) ?? [],
                modifier_group_ids: item.modifier_groups?.map(g => g.id) ?? [],
            });
        }
    }, [item, setData]);

    const onImageSelect = (e) => {
        const file = handleImageChange(e);
        if (file) {
            setData('image', file);
            setData('remove_image', false);
        }
    };

    const onImageRemove = () => {
        removeImage();
        setData('image', null);
        setData('remove_image', true);
    };

    const handleChange = (field) => (e) => {
        const value = e && e.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e;
        setData(field, value);
    };

    const addVariant = () => setData('variants', [...data.variants, { name: '', price: '', cost_price: '' }]);
    const removeVariant = (index) => setData('variants', data.variants.filter((_, i) => i !== index));
    
    const updateVariant = (index, field, value) => {
        const updated = [...data.variants];
        updated[index][field] = value;
        setData('variants', updated);
    };

    const toggleModifierGroup = (groupId) => {
        const current = data.modifier_group_ids || [];
        const idStr = String(groupId);
        if (current.some(id => String(id) === idStr)) {
            setData('modifier_group_ids', current.filter(id => String(id) !== idStr));
        } else {
            setData('modifier_group_ids', [...current, groupId]);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        const payload = { ...data };
        
        if (!(payload.image instanceof File)) {
            delete payload.image;
        }

        const url = isEdit ? route('menu.items.update', item.id) : route('menu.items.store');
        const method = isEdit ? 'put' : 'post';

        router.post(url, isEdit ? { ...payload, _method: method } : payload, {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    return (
        <AppLayout>
            <Head title={isEdit ? 'Edit Menu Item' : 'Create Menu Item'} />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb 
                        title="Menu Management" 
                        subTitle={isEdit ? 'Edit Menu Item' : 'Create Menu Item'} 
                        breadcrumbItems={[{ label: 'Menu Items', href: route('menu.items.index') }]} 
                    />
                    <Link href={route('menu.items.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Go Back
                        </Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        {/* ================= LEFT COLUMN ================= */}
                        <div className="lg:col-span-2">
                            <div className="card p-6 space-y-8">
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                        <UtensilsCrossed className="w-5 h-5 text-emerald-600" /> Basic Information
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormInput label="Item Name" value={data.name} onChange={handleChange('name')} error={errors.name} required placeholder="e.g., Chicken Momo" />
                                        <FormInput label="Category" type="select" value={data.menu_category_id} onChange={handleChange('menu_category_id')} error={errors.menu_category_id} options={dropdownData.categories || []} required placeholder="Select Category" />
                                        <FormInput label="SKU / Code" value={data.sku} onChange={handleChange('sku')} error={errors.sku} placeholder="e.g., MOM-001" />
                                        <FormInput label="Branch (Optional)" type="select" value={data.branch_id} onChange={handleChange('branch_id')} error={errors.branch_id} options={dropdownData.branches || []} placeholder="All Branches" />
                                    </div>
                                    <div className="mt-4">
                                        <FormInput label="Description" type="textarea" value={data.description} onChange={handleChange('description')} error={errors.description} rows={3} placeholder="Brief description of the item..." />
                                    </div>
                                </div>

                                <div className="border-t border-gray-200 dark:border-slate-700"></div>

                                <div>
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Pricing & Tax</h2>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <FormInput label="Selling Price" type="number" step="0.01" value={data.price} onChange={handleChange('price')} error={errors.price} required placeholder="0.00" />
                                        <FormInput label="Cost Price" type="number" step="0.01" value={data.cost_price} onChange={handleChange('cost_price')} error={errors.cost_price} placeholder="0.00" />
                                        <FormInput label="Tax Rate" type="select" value={data.tax_rate_id} onChange={handleChange('tax_rate_id')} error={errors.tax_rate_id} options={dropdownData.tax_rates || []} placeholder="Select Tax" />
                                    </div>
                                </div>

                                <div className="border-t border-gray-200 dark:border-slate-700"></div>

                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Variants (Optional)</h2>
                                        <Button type="button" variant="outline" size="sm" onClick={addVariant}>
                                            <Plus className="w-4 h-4 mr-1" /> Add Variant
                                        </Button>
                                    </div>
                                    
                                    {data.variants.length === 0 ? (
                                        <p className="text-sm text-gray-500 text-center py-6 bg-gray-50 dark:bg-slate-800 rounded-lg border border-dashed border-gray-300 dark:border-slate-700">
                                            No variants added. Click "Add Variant" to add sizes/types.
                                        </p>
                                    ) : (
                                        <div className="space-y-3">
                                            {data.variants.map((variant, index) => (
                                                <div key={index} className="grid grid-cols-12 gap-3 items-end p-3 bg-gray-50 dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700">
                                                    <div className="col-span-5">
                                                        <FormInput label="Variant Name" value={variant.name} onChange={(value) => updateVariant(index, 'name', value)} placeholder="e.g., Large" />
                                                    </div>
                                                    <div className="col-span-3">
                                                        <FormInput label="Price" type="number" step="0.01" value={variant.price} onChange={(value) => updateVariant(index, 'price', value)} placeholder="0.00" />
                                                    </div>
                                                    <div className="col-span-3">
                                                        <FormInput label="Cost Price" type="number" step="0.01" value={variant.cost_price} onChange={(value) => updateVariant(index, 'cost_price', value)} placeholder="0.00" />
                                                    </div>
                                                    <div className="col-span-1 pb-2">
                                                        <Button type="button" variant="outline" size="sm" onClick={() => removeVariant(index)} className="text-red-600 border-red-200 hover:bg-red-50 w-full flex justify-center">
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                   
                        <div className="lg:col-span-1">
                            <div className="card p-6 lg:sticky lg:top-14 space-y-6">
      
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Status & Availability</h3>
                                    <div className="space-y-3">
                                        <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                                            <div>
                                                <span className="text-sm font-medium text-gray-900 dark:text-white block">Vegetarian 🌱</span>
                                                <span className="text-xs text-gray-500 dark:text-gray-400">Mark as veg option</span>
                                            </div>
                                            <input type="checkbox" checked={data.is_veg} onChange={handleChange('is_veg')} className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                                        </label>
                                        <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                                            <div>
                                                <span className="text-sm font-medium text-gray-900 dark:text-white block">In Stock</span>
                                                <span className="text-xs text-gray-500 dark:text-gray-400">Available for ordering</span>
                                            </div>
                                            <input type="checkbox" checked={data.in_stock} onChange={handleChange('in_stock')} className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                                        </label>
                                        <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                                            <div>
                                                <span className="text-sm font-medium text-gray-900 dark:text-white block">Active</span>
                                                <span className="text-xs text-gray-500 dark:text-gray-400">Visible on the menu</span>
                                            </div>
                                            <input type="checkbox" checked={data.is_active} onChange={handleChange('is_active')} className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                                        </label>
                                    </div>
                                </div>

                          
                                <div className="border-t border-gray-200 dark:border-slate-700 pt-4">
                                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                                        Preparation Counter
                                    </h3>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                                        Which kitchen station will prepare this item?
                                    </p>
                                    <select
                                        value={data.preparation_counter_id || ''}
                                        onChange={(e) => setData('preparation_counter_id', e.target.value === '' ? null : e.target.value)}
                                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                                    >
                                        <option value="">— Default (Auto-assign) —</option>
                                        {(dropdownData.preparation_counters || []).map(counter => (
                                            <option key={counter.value} value={counter.value}>
                                                {counter.label}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.preparation_counter_id && (
                                        <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                                            <AlertCircle className="w-3 h-3" /> {errors.preparation_counter_id}
                                        </p>
                                    )}
                                </div>

                                <div className="border-t border-gray-200 dark:border-slate-700 pt-4">
                                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Item Image</h3>
                                    <div className="flex items-center gap-3">
                                        <div className="relative w-16 h-16 border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg flex items-center justify-center overflow-hidden bg-gray-50 dark:bg-slate-800 flex-shrink-0">
                                            {previewImage ? <img src={previewImage} alt="Preview" className="w-full h-full object-cover" /> : <ImageIcon className="w-6 h-6 text-gray-400" />}
                                            {previewImage && (
                                                <button type="button" onClick={onImageRemove} className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 shadow-sm">
                                                    <X className="w-3 h-3" />
                                                </button>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={onImageSelect} className="block w-full text-xs text-gray-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer" />
                                            {errors.image && <p className="mt-1 text-xs text-red-600">{errors.image}</p>}
                                        </div>
                                    </div>
                                </div>

                                <div className="border-t border-gray-200 dark:border-slate-700 pt-4">
                                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Modifier Groups</h3>
                                    {(dropdownData.modifier_groups || []).length === 0 ? (
                                        <p className="text-xs text-gray-500 italic">No modifier groups available.</p>
                                    ) : (
                                        <div className="space-y-2 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
                                            {dropdownData.modifier_groups.map(group => {
                                                const isSelected = data.modifier_group_ids.some(id => String(id) === String(group.value));
                                                return (
                                                    <label key={group.value} className={`flex items-center gap-2 p-2 rounded border cursor-pointer transition-colors ${isSelected ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : 'border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800'}`}>
                                                        <input type="checkbox" checked={isSelected} onChange={() => toggleModifierGroup(group.value)} className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                                                        <span className="text-sm text-gray-700 dark:text-gray-300">{group.label}</span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>

                                <div className="border-t border-gray-200 dark:border-slate-700 pt-4 mt-2">
                                    <Button type="submit" isLoading={processing} className="w-full shadow-md">
                                        {processing ? (
                                            <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Saving...</>
                                        ) : (
                                            <><Save className="w-5 h-5 mr-2" /> {isEdit ? 'Update Item' : 'Create Item'}</>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}