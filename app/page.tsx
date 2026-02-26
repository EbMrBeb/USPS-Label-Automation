'use client';

import { useState, useEffect } from 'react';
import OrderList from '@/components/OrderList';
import type { Order } from '@/lib/types';

type ViewMode = 'pending' | 'completed';

export default function Home() {
    const [viewMode, setViewMode] = useState<ViewMode>('pending');
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchOrders();
    }, [viewMode]);

    const fetchOrders = async () => {
        setLoading(true);
        setError(null);

        try {
            const endpoint = viewMode === 'pending'
                ? '/api/sheets/pending-orders'
                : '/api/sheets/completed-orders';

            const response = await fetch(endpoint);

            if (!response.ok) {
                throw new Error('Failed to fetch orders');
            }

            const data = await response.json();

            // Inject Test Order for development
            if (viewMode === 'pending') {
                const testOrder: Order = {
                    orderNumber: 'TEST-1234',
                    products: [
                        { quantity: 1, productName: 'Test Product (Testing Only)' }
                    ],
                    recipientName: 'Test User',
                    addressLine1: '123 Test Lane',
                    city: 'Test City',
                    state: 'TX',
                    zipCode: '12345',
                    status: 'Open',
                    sheetRow: -1
                };
                setOrders([testOrder, ...(data.orders || [])]);
            } else {
                setOrders(data.orders || []);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    const handleLabelCreated = (orderNumber: string) => {
        // Remove the order from the list after successful label creation
        setOrders(orders.filter(order => order.orderNumber !== orderNumber));
    };

    const handleCreateTestOrder = () => {
        const testOrder: Order = {
            orderNumber: `TEST-${Date.now().toString().slice(-4)}`,
            products: [
                { quantity: 1, productName: 'Test Product A' },
                { quantity: 2, productName: 'Test Product B' }
            ],
            recipientName: 'Test Recipient',
            addressLine1: '123 Test St',
            city: 'Test City',
            state: 'TX',
            zipCode: '77001',
            status: 'Open',
            sheetRow: -1 // Indicates this is a test order
        };
        setOrders([testOrder, ...orders]);
        setViewMode('pending');
    };

    return (
        <main className="min-h-screen p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8 flex items-center justify-between animate-fadeInUp">
                    <div>
                        <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                            USPS Label Automation
                        </h1>
                        <p className="text-gray-400">Create shipping labels with Click-N-Ship</p>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={handleCreateTestOrder}
                            className="btn bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/50"
                        >
                            + Test Order
                        </button>
                        <button
                            onClick={fetchOrders}
                            className="btn btn-secondary"
                            disabled={loading}
                        >
                            {loading ? 'Loading...' : 'Refresh'}
                        </button>

                        <a href="/inventory" className="btn btn-secondary">
                            Inventory
                        </a>
                        <a href="/settings" className="btn btn-secondary">
                            Settings
                        </a>
                    </div>
                </div>

                {/* Tabs */}
                <div className="mb-6 flex gap-3 animate-fadeInUp">
                    <button
                        onClick={() => setViewMode('pending')}
                        className={`px-6 py-3 rounded-lg font-medium transition-all ${viewMode === 'pending'
                            ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30'
                            : 'glass text-gray-400 hover:text-white'
                            }`}
                    >
                        Pending Orders
                    </button>
                    <button
                        onClick={() => setViewMode('completed')}
                        className={`px-6 py-3 rounded-lg font-medium transition-all ${viewMode === 'completed'
                            ? 'bg-green-500 text-white shadow-lg shadow-green-500/30'
                            : 'glass text-gray-400 hover:text-white'
                            }`}
                    >
                        Completed Orders
                    </button>
                </div>

                {/* Content */}
                {error && (
                    <div className="glass p-4 mb-6 border-l-4 border-red-500 animate-fadeInUp">
                        <p className="text-red-400 font-medium">Error: {error}</p>
                        <p className="text-red-300 text-sm mt-2">
                            Make sure your Google Sheet is set to "Anyone with the link can view"
                        </p>
                    </div>
                )}

                {loading ? (
                    <div className="glass p-12 text-center animate-pulse">
                        <div className="inline-block w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-gray-400">Loading {viewMode} orders...</p>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="glass p-12 text-center">
                        <svg
                            className="w-16 h-16 mx-auto mb-4 text-gray-600"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                        </svg>
                        <p className="text-gray-400 text-lg">
                            {viewMode === 'pending' ? 'No pending orders' : 'No completed orders'}
                        </p>
                        <p className="text-gray-500 text-sm mt-2">
                            {viewMode === 'pending'
                                ? 'All orders have been processed!'
                                : 'Complete some orders to see them here'}
                        </p>
                    </div>
                ) : (
                    <OrderList
                        orders={orders}
                        onLabelCreated={handleLabelCreated}
                        isCompleted={viewMode === 'completed'}
                    />
                )}
            </div>
        </main>
    );
}

