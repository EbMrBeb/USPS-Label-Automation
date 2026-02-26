'use client';

import { useState, useEffect } from 'react';
import type { InventoryItem } from '@/lib/types';
import Link from 'next/link';

export default function InventoryPage() {
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchInventory();
    }, []);

    const fetchInventory = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('/api/sheets/inventory');
            if (!response.ok) throw new Error('Failed to fetch inventory');
            const data = await response.json();
            setInventory(data.inventory || []);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load inventory');
        } finally {
            setLoading(false);
        }
    };

    const handleQuantityChange = (index: number, change: number) => {
        const newInventory = [...inventory];
        const item = newInventory[index];
        const newQuantity = Math.max(0, item.quantity + change);

        // Optimistic update
        item.quantity = newQuantity;
        setInventory(newInventory);

        // TODO: Persist change to backend (requires API upgrade)
        // For now, these changes are local only
    };

    return (
        <main className="min-h-screen p-6 relative">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8 animate-fadeInUp">
                    <div>
                        <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
                            Inventory Management
                        </h1>
                        <p className="text-gray-400">Manually track and adjust stock levels</p>
                    </div>
                    <Link href="/" className="btn btn-secondary">
                        ← Back to Orders
                    </Link>
                </div>

                {error && (
                    <div className="glass p-4 mb-6 border-l-4 border-red-500 animate-fadeInUp">
                        <p className="text-red-400">{error}</p>
                    </div>
                )}

                {loading ? (
                    <div className="glass p-12 text-center animate-pulse">
                        <div className="inline-block w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-gray-400">Loading inventory...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fadeInUp">
                        {inventory.map((item, index) => (
                            <div key={index} className="glass p-6 rounded-xl hover:bg-white/5 transition-all">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-xl font-bold text-white break-words pr-4">
                                        {item.productName}
                                    </h3>
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${item.quantity > 10 ? 'bg-green-500/20 text-green-400' :
                                            item.quantity > 0 ? 'bg-yellow-500/20 text-yellow-400' :
                                                'bg-red-500/20 text-red-400'
                                        }`}>
                                        {item.quantity > 0 ? 'In Stock' : 'Out of Stock'}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between bg-black/30 p-4 rounded-lg">
                                    <span className="text-gray-400 text-sm uppercase tracking-wider font-semibold">Quantity</span>
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={() => handleQuantityChange(index, -1)}
                                            className="w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                                        >
                                            -
                                        </button>
                                        <span className="text-2xl font-mono font-bold text-white w-12 text-center">
                                            {item.quantity}
                                        </span>
                                        <button
                                            onClick={() => handleQuantityChange(index, 1)}
                                            className="w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                                <p className="text-xs text-gray-500 mt-4 text-center">
                                    * Changes are local-only (Read-Only Mode)
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
