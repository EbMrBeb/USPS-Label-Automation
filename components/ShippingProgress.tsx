'use client';

import { useState, useEffect } from 'react';
import type { Order, AutomationStatusResponse } from '@/lib/types';
import StatusDisplay from './dashboard/StatusDisplay';
import ControlBar from './dashboard/ControlBar';

interface ShippingProgressProps {
    order: Order;
    onSuccess?: () => void;
}

export default function ShippingProgress({ order, onSuccess }: ShippingProgressProps) {
    const [statusData, setStatusData] = useState<AutomationStatusResponse>({
        step: 'INITIALIZING',
        details: 'Connecting...',
        success: true
    });

    // 2FA State
    const [twoFactorCode, setTwoFactorCode] = useState('');
    const [isSubmitting2FA, setIsSubmitting2FA] = useState(false);

    useEffect(() => {
        let pollInterval: NodeJS.Timeout;

        const checkStatus = async () => {
            try {
                const res = await fetch(`/api/usps/status?orderId=${order.orderNumber}`);
                const data = await res.json();

                if (data.success) {
                    setStatusData(data);

                    if (data.step === 'COMPLETED') {
                        clearInterval(pollInterval);
                        if (onSuccess) setTimeout(onSuccess, 1500);
                    }
                    if (data.step === 'FAILED') {
                        clearInterval(pollInterval);
                    }
                }
            } catch (err) {
                console.error('Polling error:', err);
            }
        };

        checkStatus(); // Initial check
        pollInterval = setInterval(checkStatus, 700);
        return () => clearInterval(pollInterval);
    }, [order.orderNumber, onSuccess]);

    const handleConfirmLogin = async () => {
        await fetch('/api/usps/confirm-login', { method: 'POST' });
    };

    const handleSubmit2FA = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting2FA(true);
        await fetch('/api/usps/submit-2fa', {
            method: 'POST',
            body: JSON.stringify({ code: twoFactorCode })
        });
        setTwoFactorCode('');
        setIsSubmitting2FA(false);
    };

    return (
        <div className="flex flex-col h-full">
            <h2 className="text-2xl font-bold mb-6 text-center">
                Processing Order #{order.orderNumber}
            </h2>

            {/* Visual Tracker */}
            <StatusDisplay
                currentStep={statusData.step}
                description={statusData.details || ''}
            />

            {/* Dynamic Content Area */}
            <div className="mt-8 flex-1 flex flex-col items-center justify-center min-h-[200px]">

                {/* 2FA Form */}
                {statusData.step === 'HANDLING_2FA' && (
                    <div className="bg-yellow-500/10 border border-yellow-500/50 rounded-lg p-6 w-full max-w-sm animate-fadeInUp">
                        <h3 className="text-yellow-400 font-bold text-center mb-4">Verification Code Required</h3>
                        <form onSubmit={handleSubmit2FA} className="flex gap-2">
                            <input
                                type="text"
                                value={twoFactorCode}
                                onChange={e => setTwoFactorCode(e.target.value)}
                                className="input text-center tracking-widest"
                                placeholder="000000"
                                maxLength={6}
                                autoFocus
                            />
                            <button type="submit" disabled={isSubmitting2FA} className="btn btn-primary">
                                {isSubmitting2FA ? '...' : 'Send'}
                            </button>
                        </form>
                    </div>
                )}

                {/* Error View */}
                {statusData.step === 'FAILED' && (
                    <div className="text-center text-red-400 bg-red-900/10 p-6 rounded-lg border border-red-500/20">
                        <div className="text-4xl mb-2">⚠️</div>
                        <p className="font-bold">Automation Stopped</p>
                        <p className="text-sm mt-2">{statusData.error || statusData.details}</p>
                    </div>
                )}

                {/* Manual Login Hint */}
                {statusData.step === 'WAITING_FOR_MANUAL_LOGIN' && (
                    <div className="text-center text-blue-300 animate-pulse">
                        <p>Waiting for you to sign in...</p>
                        <p className="text-xs text-gray-500 mt-2">Use the button below if stuck</p>
                    </div>
                )}
            </div>

            {/* Persistent Control Bar */}
            <ControlBar
                currentStep={statusData.step}
                onConfirmLogin={handleConfirmLogin}
            />
        </div>
    );
}
