import puppeteer, { Browser, Page } from 'puppeteer';
import * as path from 'path';

export class BrowserService {
    private static instance: BrowserService;
    private browser: Browser | null = null;
    private page: Page | null = null;
    private userDataDir: string;

    private constructor() {
        this.userDataDir = path.join(process.cwd(), 'chrome-data');
    }

    public static getInstance(): BrowserService {
        if (!BrowserService.instance) {
            BrowserService.instance = new BrowserService();
        }
        return BrowserService.instance;
    }

    public async launch(headless: boolean = false): Promise<Page> {
        if (this.browser) {
            // Already launched, check if connected
            if (this.browser.isConnected()) {
                const pages = await this.browser.pages();
                this.page = pages.length > 0 ? pages[0] : await this.browser.newPage();
                return this.page;
            } else {
                this.browser = null; // Re-launch if disconnected
            }
        }

        console.log('[BrowserService] Launching Chrome...');
        this.browser = await puppeteer.launch({
            headless: headless,
            defaultViewport: null,
            userDataDir: this.userDataDir,
            args: [
                '--start-maximized',
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-infobars',
                '--window-position=0,0',
                '--ignore-certificate-errors',
                '--disable-blink-features=AutomationControlled',
                '--enable-features=NetworkService',
            ],
            ignoreDefaultArgs: ['--enable-automation'],
        });

        const pages = await this.browser.pages();
        this.page = pages[0];

        // Anti-detect helper
        await this.page.evaluateOnNewDocument(() => {
            Object.defineProperty(navigator, 'webdriver', {
                get: () => undefined,
            });
        });

        return this.page;
    }

    public async getPage(): Promise<Page> {
        if (!this.page || !this.browser || !this.browser.isConnected()) {
            return this.launch();
        }
        return this.page;
    }

    public async close(): Promise<void> {
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
            this.page = null;
        }
    }

    public async takeScreenshot(namePrefix: string): Promise<string | null> {
        if (this.page) {
            try {
                const timestamp = Date.now();
                const filename = `error-${namePrefix}-${timestamp}.png`;
                const screenshotPath = path.join(process.cwd(), filename);
                await this.page.screenshot({ path: screenshotPath, fullPage: true });
                console.log(`[BrowserService] Screenshot saved: ${screenshotPath}`);
                return filename;
            } catch (e) {
                console.error('[BrowserService] Failed to take screenshot', e);
            }
        }
        return null;
    }

    public async dumpHtml(namePrefix: string): Promise<string | null> {
        if (this.page) {
            try {
                const timestamp = Date.now();
                const filename = `debug-${namePrefix}-${timestamp}.html`;
                const filePath = path.join(process.cwd(), filename);
                const html = await this.page.content();
                require('fs').writeFileSync(filePath, html);
                console.log(`[BrowserService] HTML dump saved: ${filePath}`);
                return filename;
            } catch (e) {
                console.error('[BrowserService] Failed to dump HTML', e);
            }
        }
        return null;
    }
}
