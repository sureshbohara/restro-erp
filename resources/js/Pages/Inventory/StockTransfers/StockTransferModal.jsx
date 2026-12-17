import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Save, ArrowLeftRight, X, Plus, Trash2, AlertCircle } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function StockTransferModal({ isOpen, onClose, transfer = null, stores = [], items = [] }) {
    const isEdit = !!transfer;

    const formatDate = (dateString) => {
        if (!dateString) return new Date().toISOString().split('T')[0];
        return String(dateString).split('T')[0];
    };

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        from_store_id: transfer?.from_store_id || '',
        to_store_id: transfer?.to_store_id || '',
        transfer_date: formatDate(transfer?.transfer_date),
        items: transfer?.items?.map((t) => ({
            item_id: t.item_id,
            quantity: t.sent_quantity,
        })) || [{ item_id: '', quantity: 0 }],
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (transfer) {
                setData({
                    from_store_id: transfer.from_store_id || '',
                    to_store_id: transfer.to_store_id || '',
                    transfer_date: formatDate(transfer.transfer_date),
                    items: transfer.items?.map((t) => ({
                        item_id: t.item_id,
                        quantity: t.sent_quantity,
                    })) || [{ item_id: '', quantity: 0 }],
                });
            } else {
                reset();
                setData('transfer_date', new Date().toISOString().split('T')[0]);
                setData('items', [{ item_id: '', quantity: 0 }]);
            }
        }
    }, [isOpen, transfer]);

    const addItem = () => {
        setData('items', [...data.items, { item_id: '', quantity: 0 }]);
    };

    const removeItem = (index) => {
        const updated = data.items.filter((_, i) => i !== index);
        setData('items', updated);
    };

    const updateItem = (index, field, value) => {
        const updated = [...data.items];
        updated[index] = { ...updated[index], [field]: value };
        setData('items', updated);
    };

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit
            ? route('inventory.stock-transfers.update', transfer.id)
            : route('inventory.stock-transfers.store');
        method(url, {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Stock Transfer' : 'Create Stock Transfer'} size="xl">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <div className="flex items-center gap-3">
                        <ArrowLeftRight className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        <p className="text-sm text-emerald-700 dark:text-emerald-300">Configure stock transfer details.</p>
                    </div>
                    <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput
                        label="From Store"
                        type="select"
                        value={data.from_store_id}
                        onChange={(v) => setData('from_store_id', v)}
                        error={errors.from_store_id}
                        required
                        options={[{ value: '', label: '— Select Source Store —' }, ...stores.map((s) => ({ value: s.id, label: s.name }))]}
                    />
                    <FormInput
                        label="To Store"
                        type="select"
                        value={data.to_store_id}
                        onChange={(v) => setData('to_store_id', v)}
                        error={errors.to_store_id}
                        required
                        options={[{ value: '', label: '— Select Destination Store —' }, ...stores.map((s) => ({ value: s.id, label: s.name }))]}
                    />
                    <FormInput
                        label="Transfer Date"
                        type="date"
                        value={data.transfer_date}
                        onChange={(v) => setData('transfer_date', v)}
                        error={errors.transfer_date}
                        required
                    />
                </div>

                <div className="border-t border-gray-200 dark:border-slate-700 pt-4">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <ArrowLeftRight className="w-4 h-4 text-emerald-600" />
                            Transfer Items ({data.items.length})
                        </h3>
                        <Button type="button" variant="primary" size="sm" onClick={addItem}>
                            <Plus className="w-4 h-4 mr-1.5" /> Add Item
                        </Button>
                    </div>

                    {errors.items && (
                        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                            <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                                <AlertCircle className="w-4 h-4" />
                                {typeof errors.items === 'string' ? errors.items : 'Please check items'}
                            </p>
                        </div>
                    )}

                    <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                        {data.items.map((item, index) => (
                            <div key={index} className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700">
                                <div className="flex items-center justify-between mb-3">
                                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Item #{index + 1}</h4>
                                    <button type="button" onClick={() => removeItem(index)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <FormInput
                                        label="Item"
                                        type="select"
                                        value={item.item_id}
                                        onChange={(v) => updateItem(index, 'item_id', v)}
                                        error={errors[`items.${index}.item_id`]}
                                        required
                                        options={[
                                            { value: '', label: '— Select Item —' },
                                            ...items.map((i) => ({
                                                value: i.id,
                                                label: `${i.name} (${i.sku})`,
                                            })),
                                        ]}
                                    />
                                    <FormInput
                                        label="Quantity"
                                        type="number"
                                        step="0.001"
                                        min="0.001"
                                        value={item.quantity}
                                        onChange={(v) => updateItem(index, 'quantity', v)}
                                        error={errors[`items.${index}.quantity`]}
                                        required
                                        placeholder="0.000"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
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