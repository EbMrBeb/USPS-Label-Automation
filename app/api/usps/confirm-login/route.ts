import { NextResponse } from 'next/server';
import { AutomationManager } from '@/lib/services/AutomationManager';

export async function POST() {
    try {
        AutomationManager.getInstance().signalManualContinue();
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to signal login' }, { status: 500 });
    }
}
