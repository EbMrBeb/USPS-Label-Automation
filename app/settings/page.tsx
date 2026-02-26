'use client';

import { useState, useEffect } from 'react';
import { saveCredentials, getCredentials, clearCredentials, saveSettings, getSettings } from '@/lib/credentialsStore';

export default function SettingsPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [saved, setSaved] = useState(false);
    const [hasCredentials, setHasCredentials] = useState(false);

    useEffect(() => {
        const creds = getCredentials();
        if (creds) {
            setUsername(creds.username);
            setPassword(creds.password);
            setHasCredentials(true);
        }
    }, []);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();

        if (!username || !password) {
            alert('Please enter both username and password');
            return;
        }

        saveCredentials(username, password);
        setSaved(true);
        setHasCredentials(true);

        setTimeout(() => setSaved(false), 3000);
    };

    const handleClear = () => {
        if (confirm('Are you sure you want to clear saved credentials?')) {
            clearCredentials();
            setUsername('');
            setPassword('');
            setHasCredentials(false);
        }
    };

    return (
        <main className="min-h-screen p-6">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-8 flex items-center gap-4 animate-fadeInUp">
                    <a
                        href="/"
                        className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </a>
                    <div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                            Settings
                        </h1>
                        <p className="text-gray-400">Configure your USPS credentials and preferences</p>
                    </div>
                </div>

                {/* Success Message */}
                {saved && (
                    <div className="glass p-4 mb-6 border-l-4 border-green-500 animate-fadeInUp">
                        <p className="text-green-400 font-medium">✓ Settings saved successfully!</p>
                    </div>
                )}

                {/* USPS Credentials */}
                <div className="glass p-8 mb-6 animate-fadeInUp">
                    <h2 className="text-2xl font-semibold mb-6">USPS Click-N-Ship Credentials</h2>

                    <form onSubmit={handleSave} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                USPS Username / Email
                            </label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="input"
                                placeholder="your-email@example.com"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">
                                USPS Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="input pr-12"
                                    placeholder="••••••••"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                                >
                                    {showPassword ? (
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                        </svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                Your credentials are encrypted and stored locally in your browser
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button type="submit" className="btn btn-primary flex-1">
                                Save Credentials
                            </button>
                            {hasCredentials && (
                                <button
                                    type="button"
                                    onClick={handleClear}
                                    className="btn btn-secondary"
                                >
                                    Clear
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* Google Sheets Info */}
                <div className="glass p-8 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
                    <h2 className="text-2xl font-semibold mb-4">Google Sheets Configuration</h2>

                    <div className="space-y-4">
                        <div className="flex items-start gap-3">
                            <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <svg className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <div>
                                <p className="font-medium">Sheet ID: 1gzGomiwgwdk924qa-bBUfUD0776e0qwGbCkVjXIOgFE</p>
                                <p className="text-sm text-gray-400">Configured in application</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <svg className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <div>
                                <p className="font-medium">Orders Tab: "Orders"</p>
                                <p className="text-sm text-gray-400">Inventory Tab: "Inventory"</p>
                            </div>
                        </div>

                        <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg mt-4">
                            <p className="text-sm text-blue-400">
                                <strong>Note:</strong> Google Sheets authentication is handled via service account. Make sure the sheet is publicly accessible or shared with the service account email.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Quick Links */}
                <div className="glass p-8 animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
                    <h2 className="text-2xl font-semibold mb-4">Quick Links</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <a
                            href="https://docs.google.com/spreadsheets/d/1gzGomiwgwdk924qa-bBUfUD0776e0qwGbCkVjXIOgFE"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-4 bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 rounded-lg transition-colors flex items-center gap-3 group"
                        >
                            <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-400 group-hover:scale-110 transition-transform">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="font-semibold text-green-100">Open Google Sheet</h3>
                                <p className="text-sm text-green-400/70">View orders and inventory</p>
                            </div>
                        </a>

                        <a
                            href="https://cns.usps.com/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-4 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 rounded-lg transition-colors flex items-center gap-3 group"
                        >
                            <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="font-semibold text-blue-100">USPS Click-N-Ship</h3>
                                <p className="text-sm text-blue-400/70">Manage shipping labels</p>
                            </div>
                        </a>
                    </div>
                </div>
            </div>
        </main>
    );
}
