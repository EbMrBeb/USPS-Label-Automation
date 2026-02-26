import { AutomationStep, AutomationStatusResponse } from './types';

// Global store for automation statuses
// Using a simple object as a map, keyed by Order ID
const statusStore: Record<string, AutomationStatusResponse> = {};

export function updateStatus(orderId: string, step: AutomationStep, details?: string, error?: string) {
    statusStore[orderId] = {
        orderId,
        step,
        details,
        error,
        timestamp: Date.now()
    };
}

export function getStatus(orderId: string): AutomationStatusResponse | null {
    return statusStore[orderId] || null;
}

export function clearStatus(orderId: string) {
    delete statusStore[orderId];
}
