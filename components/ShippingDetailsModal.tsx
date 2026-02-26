'use client';

import { useState } from 'react';
import ShippingProgress from './ShippingProgress';
import type { Order } from '@/lib/types';
import { getCredentials } from '@/lib/credentialsStore';

interface WeightPromptProps {
    order: Order;
    onClose: () => void;
    onSuccess: () => void;
}

export default function ShippingDetailsModal({ order, onClose, onSuccess }: WeightPromptProps) {
    const [weight, setWeight] = useState('');
    const [length, setLength] = useState('');
    const [width, setWidth] = useState('');
    const [height, setHeight] = useState('');
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!weight || parseFloat(weight) <= 0) {
            setError('Please enter a valid weight');
            return;
        }

        const credentials = getCredentials();
        if (!credentials) {
            setError('USPS credentials not found. Please set them in Settings.');
            return;
        }

        setProcessing(true);
        setError(null);

        try {
            // Trigger background automation
            const response = await fetch('/api/usps/create-label', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    order,
                    weight,
                    dimensions: {
                        length: parseFloat(length) || 0,
                        width: parseFloat(width) || 0,
                        height: parseFloat(height) || 0
                    },
                    credentials,
                }),
            });

            const result = await response.json();

            if (!result.success) {
                setError(result.error || 'Failed to start automation');
                setProcessing(false);
            }
            // If success, we just stay in processing state (showing ShippingProgress)
            // The ShippingProgress component will handle polling.

        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            setProcessing(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeInUp">
            <div className="glass max-w-2xl w-full p-8 max-h-[90vh] overflow-y-auto">
                {processing ? (
                    <ShippingProgress order={order} onSuccess={onSuccess} />
                ) : (
                    <>
                        <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                            Shipping Details
                        </h2>

                        {/* Order Summary */}
                        <div className="mb-6 p-4 rounded-lg bg-white/5 border border-white/10">
                            <p className="text-sm text-gray-400 mb-3">Order #{order.orderNumber}</p>

                            <div className="mb-4">
                                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Recipient</p>
                                <p className="font-semibold text-white">{order.recipientName}</p>
                                <p className="text-sm text-gray-400">{order.addressLine1}</p>
                                {order.addressLine2 && <p className="text-sm text-gray-400">{order.addressLine2}</p>}
                                <p className="text-sm text-gray-400">{order.city}, {order.state} {order.zipCode}</p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Items to Ship</p>
                                <ul className="space-y-1">
                                    {order.products.map((product, index) => (
                                        <li key={index} className="text-sm text-gray-300">
                                            <span className="font-semibold text-blue-400">{product.quantity}x</span>{' '}
                                            {product.productName}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* Shipping Inputs */}
                        <form onSubmit={handleSubmit}>
                            {/* Weight */}
                            <div className="mb-6">
                                <label className="block text-sm font-medium mb-2">
                                    Package Weight (oz)
                                </label>
                                <input
                                    type="number"
                                    step="0.1"
                                    min="0.1"
                                    value={weight}
                                    onChange={(e) => setWeight(e.target.value)}
                                    className="input"
                                    placeholder="e.g., 12"
                                    autoFocus
                                    required
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    Enter the weight of the package in ounces
                                </p>
                            </div>

                            {/* Dimensions */}
                            <div className="mb-6">
                                <label className="block text-sm font-medium mb-2">
                                    Dimensions (inches) - Optional
                                </label>
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="text-xs text-gray-400 mb-1 block">Length</label>
                                        <input
                                            type="number"
                                            step="0.1"
                                            value={length}
                                            onChange={(e) => setLength(e.target.value)}
                                            className="input"
                                            placeholder="L"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-400 mb-1 block">Width</label>
                                        <input
                                            type="number"
                                            step="0.1"
                                            value={width}
                                            onChange={(e) => setWidth(e.target.value)}
                                            className="input"
                                            placeholder="W"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-400 mb-1 block">Height</label>
                                        <input
                                            type="number"
                                            step="0.1"
                                            value={height}
                                            onChange={(e) => setHeight(e.target.value)}
                                            className="input"
                                            placeholder="H"
                                        />
                                    </div>
                                </div>
                            </div>

                            {error && (
                                <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/50">
                                    <p className="text-red-400 text-sm">{error}</p>
                                </div>
                            )}

                            {/* Buttons */}
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="btn btn-secondary flex-1"
                                    disabled={processing}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary flex-1"
                                    disabled={processing}
                                >
                                    Get Rates
                                </button>
                            </div>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}
