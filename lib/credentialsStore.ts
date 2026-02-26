import CryptoJS from 'crypto-js';

const STORAGE_KEY = 'usps_app_settings';

// Generate a browser fingerprint for encryption key
function getBrowserFingerprint(): string {
    if (typeof window === 'undefined') return 'server-side';

    const navigator = window.navigator;
    const screen = window.screen;

    const fingerprint = [
        navigator.userAgent,
        navigator.language,
        screen.colorDepth,
        screen.width + 'x' + screen.height,
        new Date().getTimezoneOffset(),
    ].join('|');

    return CryptoJS.SHA256(fingerprint).toString();
}

// Encrypt data
function encrypt(data: string): string {
    const key = getBrowserFingerprint();
    return CryptoJS.AES.encrypt(data, key).toString();
}

// Decrypt data
function decrypt(encryptedData: string): string {
    const key = getBrowserFingerprint();
    const bytes = CryptoJS.AES.decrypt(encryptedData, key);
    return bytes.toString(CryptoJS.enc.Utf8);
}

// Save credentials
export function saveCredentials(username: string, password: string): void {
    const credentials = { username, password };
    const encrypted = encrypt(JSON.stringify(credentials));
    localStorage.setItem('usps_credentials', encrypted);
}

// Get credentials
export function getCredentials(): { username: string; password: string } | null {
    const encrypted = localStorage.getItem('usps_credentials');
    if (!encrypted) return null;

    try {
        const decrypted = decrypt(encrypted);
        return JSON.parse(decrypted);
    } catch (error) {
        console.error('Failed to decrypt credentials:', error);
        return null;
    }
}

// Clear credentials
export function clearCredentials(): void {
    localStorage.removeItem('usps_credentials');
}

// Save general settings
export function saveSettings(settings: Record<string, any>): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

// Get settings
export function getSettings(): Record<string, any> {
    const settings = localStorage.getItem(STORAGE_KEY);
    return settings ? JSON.parse(settings) : {};
}
