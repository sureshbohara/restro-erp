import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Save, ShoppingBag, X } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function ItemModal({ isOpen, onClose, item = null, units = [], categories = [] }) {
    const isEdit = !!item;
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        sku: '',
        name: '',
        category: '',
        unit_id: '',
        reorder_level: 0,
        max_stock_level: '',
        last_purchase_price: 0,
        average_cost: 0,
        track_expiry: false,
        is_active: true,
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (item) {
                setData({
                    sku: item.sku || '',
                    name: item.name || '',
                    category: item.category || '',
                    unit_id: item.unit_id || '',
                    reorder_level: item.reorder_level || 0,
                    max_stock_level: item.max_stock_level || '',
                    last_purchase_price: item.last_purchase_price || 0,
                    average_cost: item.average_cost || 0,
                    track_expiry: item.track_expiry ?? false,
                    is_active: item.is_active ?? true,
                });
            } else {
                reset();
                setData('track_expiry', false);
                setData('is_active', true);
            }
        }
    }, [isOpen, item]);

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('inventory.items.update', item.id) : route('inventory.items.store');
        method(url, { preserveScroll: true, onSuccess: () => { reset(); onClose(); } });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Item' : 'Add Item'} size="lg">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <div className="flex items-center gap-3">
                        <ShoppingBag className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        <p className="text-sm text-emerald-700 dark:text-emerald-300">Configure raw material details.</p>
                    </div>
                    <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="SKU" value={data.sku} onChange={(v) => setData('sku', v)} error={errors.sku} required placeholder="e.g., RAW-MEAT-01" />
                    <FormInput label="Item Name" value={data.name} onChange={(v) => setData('name', v)} error={errors.name} required placeholder="e.g., Minced Buff" />
                    <FormInput
                        label="Category"
                        type="select"
                        value={data.category}
                        onChange={(v) => setData('category', v)}
                        error={errors.category}
                        options={[{ value: '', label: '— Select Category —' }, ...categories]}
                    />
                    <FormInput
                        label="Unit of Measurement"
                        type="select"
                        value={data.unit_id}
                        onChange={(v) => setData('unit_id', v)}
                        error={errors.unit_id}
                        options={[{ value: '', label: '— Select Unit —' }, ...units.map((u) => ({ value: u.id, label: `${u.name} (${u.symbol})` }))]}
                    />
                    <FormInput label="Reorder Level" type="number" step="0.001" min="0" value={data.reorder_level} onChange={(v) => setData('reorder_level', v)} error={errors.reorder_level} required placeholder="0.000" />
                    <FormInput label="Max Stock Level" type="number" step="0.001" min="0" value={data.max_stock_level} onChange={(v) => setData('max_stock_level', v)} error={errors.max_stock_level} placeholder="0.000" />
                    <FormInput label="Last Purchase Price (Rs.)" type="number" step="0.01" min="0" value={data.last_purchase_price} onChange={(v) => setData('last_purchase_price', v)} error={errors.last_purchase_price} placeholder="0.00" />
                    <FormInput label="Average Cost (Rs.)" type="number" step="0.01" min="0" value={data.average_cost} onChange={(v) => setData('average_cost', v)} error={errors.average_cost} placeholder="0.00" disabled />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <label className="flex items-center gap-2 cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800">
                        <input type="checkbox" checked={data.track_expiry} onChange={(e) => setData('track_expiry', e.target.checked)} className="w-4 h-4 rounded text-emerald-600" />
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Track Expiry Date</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800">
                        <input type="checkbox" checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} className="w-4 h-4 rounded text-emerald-600" />
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active Item</span>
                    </label>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>Cancel</Button>
                    <Button type="submit" isLoading={processing} disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}