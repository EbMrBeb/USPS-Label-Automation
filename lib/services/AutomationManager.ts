import { BrowserService } from './BrowserService';
import { USPSService } from './USPSService';
import { Order, Dimensions, USPSCredentials, AutomationStep } from '../types';

interface AutomationState {
    step: AutomationStep;
    details: string;
    orderId: string | null;
    lastError: string | null;
    isPaused: boolean;
}

// Global declaration to prevent garbage collection in Dev
declare global {
    var automationManagerInstance: AutomationManager | undefined;
}

export class AutomationManager {
    private state: AutomationState = {
        step: 'IDLE',
        details: 'Ready',
        orderId: null,
        lastError: null,
        isPaused: false
    };

    private browserService: BrowserService;
    private uspsService: USPSService;

    // Context for resuming
    private currentContext: {
        order: Order;
        weight: string;
        dimensions: Dimensions;
        credentials: USPSCredentials;
    } | null = null;

    private signalContinue = false;

    private constructor() {
        this.browserService = BrowserService.getInstance();
        this.uspsService = new USPSService();
    }

    public static getInstance(): AutomationManager {
        if (!global.automationManagerInstance) {
            global.automationManagerInstance = new AutomationManager();
        }
        return global.automationManagerInstance;
    }

    public getStatus() {
        return { ...this.state };
    }

    public updateStatus(step: AutomationStep, details: string) {
        this.state.step = step;
        this.state.details = details;
        console.log(`[AutomationManager] ${step}: ${details}`);
    }

    public signalManualContinue() {
        this.signalContinue = true;
        console.log('[AutomationManager] Manual continue signaled.');

        // Immediate check: if we are stuck in manually required state, 
        // effectively we want to break the loop. 
        // The loop in start() will pick this up.
    }

    public async signalInspectPage() {
        console.log('[AutomationManager] Dumping page for inspection...');
        await this.browserService.dumpHtml('manual_inspect');
        await this.browserService.takeScreenshot('manual_inspect');
    }

    public async start(orderId: string, order: Order, weight: string, dimensions: Dimensions, credentials: USPSCredentials) {
        this.state.orderId = orderId;
        this.currentContext = { order, weight, dimensions, credentials };
        this.state.lastError = null;
        this.signalContinue = false; // Reset signal

        try {
            this.updateStatus('INITIALIZING', 'Starting automation...');
            const page = await this.browserService.launch();

            this.updateStatus('LOGGING_IN', 'Checking login status...');
            const loginResult = await this.uspsService.login(page, credentials);

            if (loginResult === '2FA_REQUIRED') {
                this.updateStatus('HANDLING_2FA', 'Waiting for SMS code...');
                return; // Pause for user input
            }

            if (loginResult === 'MANUAL_REQUIRED') {
                await this.waitForManualLogin(page);
            }

            // Proceed to Shipping
            await this.runShippingFlow(page, order, weight, dimensions);

        } catch (error) {
            this.handleError(error);
        }
    }

    private async waitForManualLogin(page: any) {
        this.updateStatus('WAITING_FOR_MANUAL_LOGIN', 'Please sign in manually.');
        const startTime = Date.now();

        // Loop for 5 minutes
        while (Date.now() - startTime < 300000) {
            // Check signal
            // Re-read signal from 'this' - since it's a singleton, it should be shared.
            if (this.signalContinue) {
                this.updateStatus('LOGGING_IN', 'User confirmed login.');
                return;
            }

            // Check browser logic
            if (await this.uspsService.isLoggedIn(page)) {
                this.updateStatus('LOGGING_IN', 'Manual login detected.');
                return;
            }

            // Wait 1s
            await new Promise(r => setTimeout(r, 1000));
        }
        throw new Error('Manual login timed out.');
    }

    public async submit2FACode(code: string) {
        if (this.state.step !== 'HANDLING_2FA') {
            throw new Error('Not expecting 2FA code currently.');
        }

        try {
            const page = await this.browserService.getPage();
            const success = await this.uspsService.handle2FASubmission(page, code);

            if (!success) throw new Error('Invalid code or timeout');

            // Resume
            if (this.currentContext) {
                const { order, weight, dimensions } = this.currentContext;
                await this.runShippingFlow(page, order, weight, dimensions);
            }
        } catch (error) {
            this.handleError(error);
        }
    }

    private async runShippingFlow(page: any, order: Order, weight: string, dimensions: Dimensions) {
        this.updateStatus('NAVIGATING_CNS', 'Navigating to Click-N-Ship...');
        await this.uspsService.fillShippingDetails(page, order, weight, dimensions);

        this.updateStatus('GETTING_RATES', 'Selecting best rate...');
        await this.uspsService.selectCheapestRate(page);

        this.updateStatus('COMPLETED', 'Label in cart. Please checkout.');
        // Don't close browser
    }

    private async handleError(error: any) {
        console.error('Automation Error:', error);
        this.state.step = 'FAILED';
        this.state.lastError = error instanceof Error ? error.message : String(error);

        // Screenshot
        await this.browserService.takeScreenshot('error');
    }
}
