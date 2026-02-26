import { NextResponse } from 'next/server';
import { AutomationManager } from '@/lib/services/AutomationManager';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const manager = AutomationManager.getInstance();
        const status = manager.getStatus();

        // If no automation has run yet
        if (status.step === 'IDLE' && !status.orderId) {
            return NextResponse.json({ success: false, error: 'No active automation' });
        }

        return NextResponse.json({
            success: true,
            step: status.step,
            details: status.details,
            // error: status.lastError // Optional: expose error if needed
        });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to get status' }, { status: 500 });
    }
}
