import { Page } from 'puppeteer';
import { BrowserService } from './BrowserService';
import type { Order, Dimensions, USPSCredentials } from '../types';

export class USPSService {
    private static readonly CNS_URL = 'https://cns.usps.com/';

    public async isLoggedIn(page: Page): Promise<boolean> {
        try {
            const signOut = await page.$('xpath/.//a[contains(translate(., "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "sign out")]');
            const logout = await page.$('xpath/.//a[contains(translate(., "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "log out")]');
            const profile = await page.$('span.user-name, a.nav-user-account');
            const cnsUrl = page.url().includes('cns.usps.com');
            const notLogin = !page.url().includes('login') && !page.url().includes('signin');

            return !!((signOut || logout || profile) || (cnsUrl && notLogin));
        } catch { return false; }
    }

    public async login(page: Page, credentials: USPSCredentials): Promise<'SUCCESS' | '2FA_REQUIRED' | 'MANUAL_REQUIRED'> {
        console.log('[USPSService] Navigating to Click-N-Ship...');
        await page.goto(USPSService.CNS_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
        await new Promise(r => setTimeout(r, 3000));

        if (await this.isLoggedIn(page)) {
            console.log('[USPSService] Already logged in.');
            return 'SUCCESS';
        }

        console.log('[USPSService] Attempting auto-login...');
        try {
            await this.performAutoLogin(page, credentials);

            // Check result
            const result = await this.checkLoginResult(page);
            if (result === 'SUCCESS') return 'SUCCESS';
            if (result === '2FA') return '2FA_REQUIRED';

            throw new Error('Login validation failed');
        } catch (error) {
            console.warn('[USPSService] Auto-login failed or timed out:', error);
            return 'MANUAL_REQUIRED';
        }
    }

    private async performAutoLogin(page: Page, credentials: USPSCredentials) {
        // Find Username
        const usernameSelectors = ['#username', 'input[name="username"]', '#tuserName'];
        let usernameInput;
        for (const sel of usernameSelectors) {
            if (await page.$(sel)) { usernameInput = sel; break; }
        }

        // Deep Search for Login Button if input not found
        if (!usernameInput) {
            const signInBtn = await page.$('xpath/.//a[contains(., "Sign In")] | .//a[contains(., "Log In")]');
            if (signInBtn) {
                await signInBtn.click();
                await page.waitForNavigation({ waitUntil: 'domcontentloaded' });
                // Retry finding input
                for (const sel of usernameSelectors) {
                    if (await page.$(sel)) { usernameInput = sel; break; }
                }
            }
        }

        if (!usernameInput) throw new Error('Login fields not found');

        await page.type(usernameInput, credentials.username, { delay: 50 });
        await page.type('input[type="password"]', credentials.password, { delay: 50 });
        await page.keyboard.press('Enter');
    }

    private async checkLoginResult(page: Page): Promise<'SUCCESS' | '2FA' | 'ERROR'> {
        return Promise.race([
            // 2FA
            page.waitForSelector('xpath/.//*[contains(., "Two-Step Verification")]', { timeout: 15000 }).then(() => '2FA' as const),
            page.waitForSelector('xpath/.//*[contains(., "Verify Your Identity")]', { timeout: 15000 }).then(() => '2FA' as const),
            // Success
            page.waitForSelector('xpath/.//a[contains(., "Sign Out") or contains(., "Log Out")]', { timeout: 20000 }).then(() => 'SUCCESS' as const),
        ]).catch(() => 'ERROR' as const);
    }

    public async handle2FASubmission(page: Page, code: string): Promise<boolean> {
        try {
            console.log(`[USPSService] Submitting 2FA Code: ${code}`);
            await page.waitForSelector('input#otpCode, input[name="otp"]', { timeout: 10000 });
            await page.type('input#otpCode, input[name="otp"]', code);

            const submitBtn = await page.$('#btn-submit, button[type="submit"]');
            if (submitBtn) await submitBtn.click();
            else await page.keyboard.press('Enter');

            await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 30000 });
            return true;
        } catch (e) {
            console.error('[USPSService] 2FA Submission failed', e);
            return false;
        }
    }

    public async fillShippingDetails(page: Page, order: Order, weight: string, dimensions: Dimensions): Promise<void> {
        console.log('[USPSService] Filling shipping form...');

        // Ensure on CNS
        if (!page.url().includes('cns.usps.com')) {
            await page.goto(USPSService.CNS_URL, { waitUntil: 'networkidle2' });
        }

        // Handle "Start Shipping" Splash
        try {
            const startBtn = await page.$('xpath/.//button[contains(., "Start Shipping")]');
            if (startBtn) await startBtn.click();
        } catch (e) { }

        // Helper to find input by label text
        const fillByLabel = async (labelText: string, value: string) => {
            try {
                // Strategy 1: Input inside label
                // Strategy 2: Input with ID matching label's 'for'
                // Strategy 3: Input near label text

                // Simplified XPath to find input associated with text
                const strategies = [
                    // Label with text -> input ID
                    `//label[contains(translate(., "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "${labelText.toLowerCase()}")]/@for`,
                    // Input having aria-label
                    `//input[contains(translate(@aria-label, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "${labelText.toLowerCase()}")]`,
                    // Placeholder
                    `//input[contains(translate(@placeholder, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "${labelText.toLowerCase()}")]`
                ];

                let input = null;

                // Try standard names first (fastest)
                if (labelText === 'First Name') input = await page.$('input[name*="firstName"], input[name*="FirstName"]');
                if (labelText === 'Address') input = await page.$('input[name*="address1"], input[name*="Address1"]');
                if (labelText === 'City') input = await page.$('input[name*="city"], input[name*="City"]');
                if (labelText === 'State') input = await page.$('select[name*="state"], select[name*="State"]');
                if (labelText === 'ZIP') input = await page.$('input[name*="zip"], input[name*="Zip"]');

                if (!input) {
                    // Fallback to labels
                    const labelHandles = await page.$$(`xpath///label[contains(translate(., "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "${labelText.toLowerCase()}")]`);
                    if (labelHandles.length > 0) {
                        const forId = await (await labelHandles[0].getProperty('htmlFor')).jsonValue();
                        if (forId) {
                            input = await page.$(`#${forId}`);
                        }
                    }
                }

                if (input) {
                    await input.click({ clickCount: 3 });
                    await input.press('Backspace');
                    await input.type(value);
                } else {
                    console.warn(`[USPSService] Could not find input for "${labelText}"`);
                }
            } catch (e) {
                console.warn(`[USPSService] Error filling "${labelText}":`, e);
            }
        };

        // Wait for form to adhere
        await page.waitForSelector('form', { timeout: 30000 });

        await fillByLabel('First Name', order.recipientName);
        await fillByLabel('Street Address', order.addressLine1);
        await fillByLabel('City', order.city);
        // State often dropdown, distinct handling
        // await fillByLabel('State', order.state); 
        await fillByLabel('ZIP', order.zipCode);

        // Weight
        const lbs = Math.floor(parseFloat(weight) / 16);
        const oz = parseFloat(weight) % 16;
        await fillByLabel('Pounds', lbs.toString());
        await fillByLabel('Ounces', oz.toString());

        // Next
        // Next
        const nextBtn = await page.$('xpath/.//button[contains(., "Next") or contains(., "Continue") or contains(., "Check Rates")]');
        if (nextBtn) {
            await nextBtn.click();

            // Handle Address Standardization Modal
            try {
                // Wait briefly to see if modal appears
                await new Promise(r => setTimeout(r, 2000));

                // Indicators of modal
                const modal = await page.$('xpath/.//*[contains(., "Address Validation") or contains(., "Verify Address")]');
                if (modal) {
                    console.log('[USPSService] Address validation modal detected. Accepting recommended...');
                    const useYoursBtn = await page.$('xpath/.//button[contains(., "Use Selected") or contains(., "Use This Address") or contains(., "Continue")]');
                    if (useYoursBtn) await useYoursBtn.click();
                }
            } catch (e) {
                console.log('[USPSService] No address modal check needed.');
            }

            await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 30000 }).catch(() => { });
        }
    }

    public async selectCheapestRate(page: Page): Promise<void> {
        console.log('[USPSService] selecting rate...');
        await page.waitForSelector('label.mail-service-label', { timeout: 30000 });

        // Simplicity: Click the first available option (usually usually the best defaults)
        // or specifically target Priority Mail
        const opt = await page.$('label.mail-service-label');
        if (opt) await opt.click();

        const addBtn = await page.$('xpath/.//button[contains(., "Add to Cart")]');
        if (addBtn) {
            await addBtn.click();
            await page.waitForNavigation().catch(() => { });
        }
    }
}
