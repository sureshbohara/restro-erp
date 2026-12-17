import React, { useEffect, useState } from 'react';
import {
    Banknote,
    CheckCircle,
    CreditCard,
    QrCode,
    Smartphone,
    Wallet,
} from 'lucide-react';

import Modal from '@/Components/Shared/Modal';
import Button from '@/Components/Shared/Button';
import FormInput from '@/Components/Shared/FormInput';

const getPaymentIcon = (code) => {
    const map = {
        cash: Banknote,
        card: CreditCard,
        esewa: Wallet,
        khalti: Smartphone,
        fonepay: Smartphone,
        nepalpay: Wallet,
        qr: QrCode,
    };
    return map[code?.toLowerCase()] || Wallet;
};

export default function CheckoutModal({
    isOpen,
    onClose,
    totalAmount,
    paymentMethods = [],
    onConfirm,
}) {
    const [paymentMethodCode, setPaymentMethodCode] = useState(
        paymentMethods[0]?.code ?? 'cash'
    );
    const [amountPaid, setAmountPaid] = useState(Number(totalAmount).toFixed(2));
    const [reference, setReference] = useState('');
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        setAmountPaid(Number(totalAmount).toFixed(2));
        setReference('');
        setPaymentMethodCode(paymentMethods[0]?.code ?? 'cash');
        setProcessing(false);
    }, [isOpen, totalAmount, paymentMethods]);

    const selectedMethod = paymentMethods.find((m) => m.code === paymentMethodCode);
    const requiresReference = !!selectedMethod?.requires_reference;

    const paidValue = parseFloat(amountPaid) || 0;
    const changeAmount = Math.max(0, Number((paidValue - totalAmount).toFixed(2)));
    const isUnderpaid = paidValue < totalAmount;
    const isReferenceMissing = requiresReference && reference.trim() === '';
    const canSubmit =
        !processing &&
        !isUnderpaid &&
        paymentMethods.length > 0 &&
        !isReferenceMissing;

    const handleConfirm = (e) => {
        e.preventDefault();
        if (!canSubmit) return;

        setProcessing(true);
        onConfirm({
            paymentMethodCode,
            amountPaid: paidValue,
            reference: reference.trim() || null,
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Checkout & Payment" size="lg">
            <form onSubmit={handleConfirm} className="space-y-5">
                {/* Total banner */}
                <div className="text-center p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-200 dark:border-emerald-800">
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                        Total Amount Due
                    </p>
                    <p className="text-3xl font-bold text-emerald-800 dark:text-emerald-300 mt-1">
                        Rs.{' '}
                        {Number(totalAmount).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                        })}
                    </p>
                </div>

         
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Payment Method
                    </label>

                    {paymentMethods.length === 0 ? (
                        <p className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-200 dark:border-red-800">
                            No active payment methods configured.
                        </p>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {paymentMethods.map((method) => {
                                const Icon = getPaymentIcon(method.code);
                                const active = paymentMethodCode === method.code;
                                return (
                                    <button
                                        key={method.id}
                                        type="button"
                                        onClick={() => {
                                            setPaymentMethodCode(method.code);
                                            setReference('');
                                        }}
                                        className={`flex flex-col items-center justify-center p-2.5 rounded-lg border-2 transition-all ${
                                            active
                                                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                                                : 'border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800'
                                        }`}
                                    >
                                        <Icon className="w-5 h-5 mb-1" />
                                        <span className="text-xs font-medium text-center leading-tight">
                                            {method.name}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 gap-2">
                <FormInput
                    label="Amount Received"
                    type="number"
                    step="0.01"
                    value={amountPaid}
                    onChange={(value) => setAmountPaid(value)}
                    required
                    placeholder="0.00"
                />

        
                {requiresReference && (
                    <FormInput
                        label={`${selectedMethod?.name || 'Payment'} Reference / Transaction ID`}
                        type="text"
                        value={reference}
                        onChange={(value) => setReference(value)}
                        required
                        placeholder="Enter transaction reference..."
                    />
                )}
             </div>
       
                <div
                    className={`p-3 rounded-lg border flex items-center justify-between ${
                        isUnderpaid
                            ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400'
                            : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400'
                    }`}
                >
                    <span className="font-medium text-sm">
                        {isUnderpaid ? 'Remaining Due' : 'Change to Return'}
                    </span>
                    <span className="text-lg font-bold">
                        Rs.{' '}
                        {changeAmount.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                        })}
                    </span>
                </div>

           
                <div className="flex gap-2 pt-1">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={onClose}
                        className="flex-1"
                        disabled={processing}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="primary"
                        className="flex-1"
                        disabled={!canSubmit}
                    >
                        {processing ? (
                            <>
                                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                                Processing...
                            </>
                        ) : (
                            <>
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Complete Payment
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}