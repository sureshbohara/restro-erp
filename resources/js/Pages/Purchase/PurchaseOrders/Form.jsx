import React, { useMemo } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Plus, Trash2, Save, FileText, Calculator, Loader2, AlertCircle } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import FormInput from '@/Components/Shared/FormInput';

const fmtMoney = (v) =>
    Number(v ?? 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

export default function PurchaseOrderForm({ 
    purchaseOrder = null, 
    suppliers = [], 
    items = [], 
    taxRates = [] 
}) {
    const isEdit = !!purchaseOrder;
    const defaultTaxId = taxRates.find((t) => t.type === 'vat')?.id || taxRates[0]?.id || '';

    const { data, setData, post, put, processing, errors } = useForm({
        po_number: purchaseOrder?.po_number || '',
        branch_id: purchaseOrder?.branch_id || 1,
        supplier_id: purchaseOrder?.supplier_id || '',
        order_date: purchaseOrder?.order_date || new Date().toISOString().split('T')[0],
        expected_delivery_date: purchaseOrder?.expected_delivery_date || '',
        tax_rate_id: purchaseOrder?.tax_rate_id || defaultTaxId, 
        items: purchaseOrder?.items?.map((item) => ({
            id: item.id || null,
            item_id: item.item_id || '',
            quantity: item.quantity || 0,
            unit_price: item.unit_price || 0,
            total_price: item.total_price || 0,
        })) || [],
        discount: purchaseOrder?.discount || 0,
    });

    const addItem = () => {
        setData('items', [
            ...data.items,
            { id: null, item_id: '', quantity: 0, unit_price: 0, total_price: 0 },
        ]);
    };

    const removeItem = (index) => {
        const updated = data.items.filter((_, i) => i !== index);
        setData('items', updated);
    };

    const updateItem = (index, field, value) => {
        const updated = [...data.items];
        updated[index] = { ...updated[index], [field]: value };

        if (field === 'quantity' || field === 'unit_price') {
            const qty = parseFloat(updated[index].quantity) || 0;
            const price = parseFloat(updated[index].unit_price) || 0;
            updated[index].total_price = round2(qty * price);
        }

        setData('items', updated);
    };

    const round2 = (n) => Math.round(n * 100) / 100;

    const subTotal = useMemo(() => {
        return data.items.reduce((sum, item) => sum + (parseFloat(item.total_price) || 0), 0);
    }, [data.items]);

    const vatAmount = useMemo(() => {
        if (!data.tax_rate_id) return 0;
        const selectedTax = taxRates.find((t) => t.id === parseInt(data.tax_rate_id));
        if (!selectedTax) return 0;
        
        const rate = parseFloat(selectedTax.rate) || 0;
        return round2(subTotal * (rate / 100));
    }, [subTotal, data.tax_rate_id, taxRates]);

    const discountAmount = useMemo(() => {
        return parseFloat(data.discount) || 0;
    }, [data.discount]);

    const totalAmount = useMemo(() => {
        return round2(subTotal + vatAmount - discountAmount);
    }, [subTotal, vatAmount, discountAmount]);

    const submit = (e) => {
        e.preventDefault();

        const payload = {
            ...data,
            sub_total: subTotal,
            vat_amount: vatAmount, 
            total_amount: totalAmount,
        };

        const method = isEdit ? put : post;
        const url = isEdit
            ? route('purchase.purchase-orders.update', purchaseOrder.id)
            : route('purchase.purchase-orders.store');

        method(url, { preserveScroll: true });
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Purchase Orders', href: route('purchase.purchase-orders.index') },
        { label: isEdit ? 'Edit PO' : 'Create PO', href: '#' },
    ];

    return (
        <AppLayout>
            <Head title={isEdit ? 'Edit Purchase Order' : 'Create Purchase Order'} />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <Breadcrumb
                        title="Purchase Orders"
                        subTitle={isEdit ? 'Edit PO' : 'Create PO'}
                        breadcrumbItems={breadcrumbItems}
                    />
                    <Link href={route('purchase.purchase-orders.index')}>
                        <Button variant="secondary" size="sm">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                        </Button>
                    </Link>
                </div>

                <form onSubmit={submit} className="space-y-4">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <div className="lg:col-span-2 space-y-4">
                            <div className="card p-4">
                                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                    <FileText className="w-4 h-4 text-emerald-600" />
                                    Purchase Order Information
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput
                                        label="PO Number"
                                        type="text"
                                        value={data.po_number}
                                        onChange={(v) => setData('po_number', v)}
                                        error={errors.po_number}
                                        placeholder="Auto-generated if empty"
                                    />

                                    <FormInput
                                        label="Supplier"
                                        type="select"
                                        value={data.supplier_id}
                                        onChange={(v) => setData('supplier_id', v)}
                                        error={errors.supplier_id}
                                        required
                                        options={[
                                            { value: '', label: '— Select Supplier —' },
                                            ...suppliers.map((s) => ({ value: s.id, label: s.name })),
                                        ]}
                                    />

                                    <FormInput
                                        label="Order Date"
                                        type="date"
                                        value={data.order_date}
                                        onChange={(v) => setData('order_date', v)}
                                        error={errors.order_date}
                                        required
                                    />

                                    <FormInput
                                        label="Expected Delivery Date"
                                        type="date"
                                        value={data.expected_delivery_date}
                                        onChange={(v) => setData('expected_delivery_date', v)}
                                        error={errors.expected_delivery_date}
                                    />
                                </div>
                            </div>

                            <div className="card p-4">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                        <Calculator className="w-4 h-4 text-emerald-600" />
                                        Order Items ({data.items.length})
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

                                {data.items.length === 0 ? (
                                    <div className="text-center py-8 border-2 border-dashed border-gray-300 dark:border-slate-700 rounded-lg">
                                        <FileText className="w-12 h-12 mx-auto mb-3 text-gray-400 opacity-30" />
                                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                            No items added yet
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            Click "Add Item" to start
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {data.items.map((item, index) => (
                                            <div
                                                key={index}
                                                className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700"
                                            >
                                                <div className="flex items-center justify-between mb-3">
                                                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                                                        Item #{index + 1}
                                                    </h4>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeItem(index)}
                                                        className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                                                    <div className="md:col-span-2">
                                                        <FormInput
                                                            label="Raw Material"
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
                                                    </div>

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

                                                    <FormInput
                                                        label="Unit Price (Rs.)"
                                                        type="number"
                                                        step="0.01"
                                                        min="0"
                                                        value={item.unit_price}
                                                        onChange={(v) => updateItem(index, 'unit_price', v)}
                                                        error={errors[`items.${index}.unit_price`]}
                                                        required
                                                        placeholder="0.00"
                                                    />

                                                    <div className="md:col-span-4">
                                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                                            Total Price (Rs.)
                                                        </label>
                                                        <div className="w-full px-3 py-2 text-sm font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                                                            Rs. {fmtMoney(item.total_price)}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                       
                        <div className="space-y-4">
                            <div className="card p-4 sticky top-4">
                                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                    <Calculator className="w-4 h-4 text-emerald-600" />
                                    Cost Summary
                                </h3>

                                <div className="space-y-3">
                                    <div className="p-3 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700">
                                        <div className="flex justify-between text-sm mb-2">
                                            <span className="text-gray-600 dark:text-gray-400">Sub Total</span>
                                            <span className="font-mono font-semibold text-gray-900 dark:text-white">
                                                Rs. {fmtMoney(subTotal)}
                                            </span>
                                        </div>
                                    </div>

                           
                                    <div className="p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg border border-primary-200 dark:border-primary-800">
                                        <FormInput
                                            label="Tax Rate"
                                            type="select"
                                            value={data.tax_rate_id}
                                            onChange={(v) => setData('tax_rate_id', v)}
                                            error={errors.tax_rate_id}
                                            options={[
                                                { value: '', label: '— Select Tax Rate —' },
                                                ...taxRates.map((tax) => ({
                                                    value: tax.id,
                                                    label: `${tax.name} (${Number(tax.rate).toFixed(2)}%)`,
                                                })),
                                            ]}
                                        />
                                        
                                        <div className="flex justify-between text-sm mt-2 pt-2 border-t border-primary-200 dark:border-primary-800">
                                            <span className="text-primary-700 dark:text-primary-300 font-medium">
                                                Tax Amount
                                            </span>
                                            <span className="font-mono font-bold text-primary-600 dark:text-primary-400">
                                                Rs. {fmtMoney(vatAmount)}
                                            </span>
                                        </div>
                                    </div>

                                    <FormInput
                                        label="Discount (Rs.)"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={data.discount || 0}
                                        onChange={(v) => setData('discount', v)}
                                        error={errors.discount}
                                        placeholder="0.00"
                                    />

                                    <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
                                        <div className="flex justify-between">
                                            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                                Grand Total
                                            </span>
                                            <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                                                Rs. {fmtMoney(totalAmount)}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-slate-700">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? (
                                            <>
                                                <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Save className="w-5 h-5 mr-2" />
                                                {isEdit ? 'Update PO' : 'Create PO'}
                                            </>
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