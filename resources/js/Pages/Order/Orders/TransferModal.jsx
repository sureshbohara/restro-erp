import React, { useState, useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { ArrowLeftRight, Scissors, Combine } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import Button from '@/Components/Shared/Button';
import FormInput from '@/Components/Shared/FormInput';

export default function TransferModal({ isOpen, onClose, currentOrder, availableOrders = [] }) {
    const [actionType, setActionType] = useState('transfer');

    const { data, setData, post, processing, errors } = useForm({
        from_order_id: '',
        to_order_id: '',
        type: 'transfer',
        remarks: '',
        item_ids: [],
    });


    useEffect(() => {
        if (isOpen && currentOrder) {
            setData({
                from_order_id: currentOrder.id,
                to_order_id: '',
                type: 'transfer',
                remarks: '',
                item_ids: [],
            });
            setActionType('transfer');
        }
    }, [isOpen, currentOrder, setData]);

    const handleSubmit = (e) => {
        e.preventDefault();
        

        if (!data.from_order_id) {
            alert('Error: From Order ID is missing!');
            return;
        }

        post(route('order.order-transfers.store'), {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
            },
        });
    };

    const toggleItem = (itemId) => {
        const currentItems = data.item_ids || [];
        if (currentItems.includes(itemId)) {
            setData('item_ids', currentItems.filter(id => id !== itemId));
        } else {
            setData('item_ids', [...currentItems, itemId]);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Transfer / Split / Merge Order" size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                
         
                <div className="text-xs text-gray-500 bg-gray-100 dark:bg-slate-800 p-2 rounded">
                    Debug: From Order ID = {data.from_order_id || 'MISSING'} | Current Order = {currentOrder?.order_no || 'None'}
                </div>

     
                <div className="grid grid-cols-3 gap-3">
                    {[
                        { key: 'transfer', label: 'Transfer Table', icon: ArrowLeftRight, desc: 'Swap tables between two orders' },
                        { key: 'split', label: 'Split Bill', icon: Scissors, desc: 'Move specific items to another order' },
                        { key: 'merge', label: 'Merge Orders', icon: Combine, desc: 'Combine all items into this order' },
                    ].map((action) => (
                        <button
                            key={action.key}
                            type="button"
                            onClick={() => { setData('type', action.key); setActionType(action.key); }}
                            className={`p-3 rounded-lg border-2 text-left transition-all ${
                                data.type === action.key
                                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                                    : 'border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800'
                            }`}
                        >
                            <action.icon className={`w-5 h-5 mb-2 ${data.type === action.key ? 'text-emerald-600' : 'text-gray-400'}`} />
                            <p className="text-sm font-bold text-gray-900 dark:text-white">{action.label}</p>
                            <p className="text-[10px] text-gray-500 dark:text-gray-400">{action.desc}</p>
                        </button>
                    ))}
                </div>

 
                <FormInput
                    label="Target Order (To Order)"
                    type="select"
                    value={data.to_order_id}
                    onChange={(v) => setData('to_order_id', v)}
                    error={errors.to_order_id}
                    options={[
                        { value: '', label: '— Select an Order —' },
                        ...availableOrders.map(o => ({ value: o.id, label: `${o.order_no} (Table: ${o.table?.name || 'N/A'})` }))
                    ]}
                    required
                />

      
                {actionType === 'split' && currentOrder?.items?.length > 0 && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Select Items to Move <span className="text-red-500">*</span>
                        </label>
                        <div className="max-h-40 overflow-y-auto border border-gray-200 dark:border-slate-700 rounded-lg p-2 space-y-1">
                            {currentOrder.items.map((item) => (
                                <label key={item.id} className="flex items-center gap-2 p-2 hover:bg-gray-50 dark:hover:bg-slate-800 rounded cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.item_ids.includes(item.id)}
                                        onChange={() => toggleItem(item.id)}
                                        className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                                    />
                                    <span className="text-sm text-gray-700 dark:text-gray-300 flex-1">
                                        {item.quantity}x {item.menu_item?.name}
                                    </span>
                                    <span className="text-xs font-mono text-gray-500">Rs. {item.total_price}</span>
                                </label>
                            ))}
                        </div>
                        {errors.item_ids && <p className="mt-1 text-xs text-red-600">{errors.item_ids}</p>}
                    </div>
                )}

            
                <FormInput
                    label="Remarks / Reason (Optional)"
                    type="textarea"
                    value={data.remarks}
                    onChange={(v) => setData('remarks', v)}
                    error={errors.remarks}
                    rows={2}
                    placeholder="e.g., Customer moved to another table..."
                />

         
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>
                        Cancel
                    </Button>
                    <Button type="submit" variant="primary" isLoading={processing} disabled={processing || !data.to_order_id || !data.from_order_id}>
                        Confirm {actionType === 'transfer' ? 'Transfer' : actionType === 'split' ? 'Split' : 'Merge'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}