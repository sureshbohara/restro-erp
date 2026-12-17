import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { ReceiptText, Save, Plus, Trash2 } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { formatTime } from '@/Utils/date.js';
import { PRICE_LIST_TYPE_OPTIONS } from '@/Utils/options.js';

export default function PriceListFormModal({ isOpen, onClose, priceList = null, menuItems = [] }) {
    const isEdit = !!priceList;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        type: 'standard',
        start_time: '',
        end_time: '',
        valid_from: '',
        valid_to: '',
        is_active: true,
        items: [],
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (priceList) {
                setData({
                    name: priceList.name || '',
                    type: priceList.type || 'standard',
                    start_time: formatTime(priceList.start_time) || '',
                    end_time: formatTime(priceList.end_time) || '',
                    valid_from: priceList.valid_from || '',
                    valid_to: priceList.valid_to || '',
                    is_active: priceList.is_active ?? true,
                    items: priceList.items?.map(i => ({
                        menu_item_id: i.menu_item_id?.toString() || '',
                        price: i.price || 0,
                    })) || [],
                });
            } else {
                reset();
            }
        }
    }, [isOpen, priceList]);

    const handleChange = (field) => (e) => {
        const value = e && e.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e;
        setData(field, value);
    };

    const addItem = () => {
        setData('items', [...data.items, { menu_item_id: '', price: 0 }]);
    };

    const removeItem = (index) => {
        setData('items', data.items.filter((_, i) => i !== index));
    };

    const updateItem = (index, field, value) => {
        const updated = [...data.items];
        updated[index][field] = value;
        setData('items', updated);
    };

    const submit = (e) => {
        e.preventDefault();
        const url = isEdit 
            ? route('menu.price-lists.update', priceList.id) 
            : route('menu.price-lists.store');
        const method = isEdit ? put : post;
        
        method(url, data, { 
            preserveScroll: true, 
            onSuccess: () => { 
                reset(); 
                onClose(); 
            }
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Price List' : 'Add Price List'} size="xl">
      
            <form onSubmit={submit} className="flex flex-col h-[75vh]">
                
         
                <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                    
                   <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                        <ReceiptText className="w-5 h-5 text-purple-600 dark:text-purple-400 flex-shrink-0" />
                        <p className="text-sm text-emerald-700 dark:text-emerald-300">
                            Create custom pricing for specific items based on time, season, or order type.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                        <FormInput 
                            label="Type" 
                            type="select" 
                            value={data.type} 
                            onChange={handleChange('type')} 
                            error={errors.type} 
                            options={PRICE_LIST_TYPE_OPTIONS} 
                            placeholder="Select type" 
                        />
                        
                        <FormInput 
                            label="Price List Name" 
                            value={data.name} 
                            onChange={handleChange('name')} 
                            error={errors.name} 
                            required 
                            placeholder="e.g., Happy Hour, Delivery Prices" 
                        />
                        

                         <FormInput 
                            label="Start Time" 
                            type="time" 
                            value={data.start_time} 
                            onChange={handleChange('start_time')} 
                            error={errors.start_time} 
                        />
                        <FormInput 
                            label="End Time" 
                            type="time" 
                            value={data.end_time} 
                            onChange={handleChange('end_time')} 
                            error={errors.end_time} 
                        />


                          <FormInput 
                            label="Valid From" 
                            type="date" 
                            value={data.valid_from} 
                            onChange={handleChange('valid_from')} 
                            error={errors.valid_from} 
                        />
                        <FormInput 
                            label="Valid To" 
                            type="date" 
                            value={data.valid_to} 
                            onChange={handleChange('valid_to')} 
                            error={errors.valid_to} 
                        />
                    </div>

                  

                 

                    <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active</span>
                        <input 
                            type="checkbox" 
                            checked={data.is_active} 
                            onChange={handleChange('is_active')} 
                            className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" 
                        />
                    </label>

         
                    <div className="border-t border-gray-200 dark:border-slate-700 pt-4">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Custom Prices</h3>
                            <Button type="button" variant="outline" size="sm" onClick={addItem}>
                                <Plus className="w-4 h-4 mr-1" /> Add Item
                            </Button>
                        </div>

                        {data.items.length === 0 ? (
                            <p className="text-sm text-gray-500 text-center py-6 bg-gray-50 dark:bg-slate-800 rounded-lg">
                                No items added yet. Click "Add Item" to set custom prices.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {data.items.map((item, index) => (
                                    <div key={index} className="grid grid-cols-12 gap-3 items-end p-3 bg-gray-50 dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700">
                                        
                            
                                        <div className="col-span-8">
                                            <FormInput 
                                                label="Menu Item" 
                                                type="select" 
                                                value={item.menu_item_id} 
                                                onChange={(value) => updateItem(index, 'menu_item_id', value)} 
                                                error={errors[`items.${index}.menu_item_id`]} 
                                                options={menuItems} 
                                                placeholder="Select item" 
                                            />
                                        </div>
                                        
                               
                                        <div className="col-span-3">
                                            <FormInput 
                                                label="New Price" 
                                                type="number" 
                                                step="0.01" 
                                                value={item.price} 
                                                onChange={(value) => updateItem(index, 'price', value)} 
                                                error={errors[`items.${index}.price`]} 
                                                placeholder="0.00" 
                                            />
                                        </div>
                                        
                                        <div className="col-span-1 pb-2">
                                            <Button 
                                                type="button" 
                                                variant="outline" 
                                                size="sm" 
                                                onClick={() => removeItem(index)} 
                                                className="text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20 w-full flex justify-center"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex-shrink-0 pt-4 border-t border-gray-200 dark:border-slate-700 mt-4 bg-white dark:bg-slate-800 -mx-5 px-5 pb-5">
                    <div className="flex justify-end gap-3">
                        <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>
                            Cancel
                        </Button>
                        <Button type="submit" isLoading={processing} disabled={processing}>
                            <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}
                        </Button>
                    </div>
                </div>
            </form>
        </Modal>
    );
}