'use client';

interface ControlBarProps {
    onConfirmLogin: () => void;
    currentStep: string;
}

export default function ControlBar({ onConfirmLogin, currentStep }: ControlBarProps) {
    return (
        <div className="fixed bottom-0 left-0 right-0 bg-gray-900/90 backdrop-blur-md border-t border-gray-800 p-4 z-50 animate-fadeInUp">
            <div className="max-w-4xl mx-auto flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-sm text-gray-400 font-mono">
                        STATUS: <span className="text-white">{currentStep.replace(/_/g, ' ')}</span>
                    </span>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={onConfirmLogin}
                        className="btn bg-blue-600 hover:bg-blue-500 text-white border-none flex items-center gap-2"
                        title="Click this if you have logged in but the app is still waiting"
                    >
                        <span>🔓</span>
                        <span>I Have Logged In</span>
                    </button>

                    <button
                        onClick={async () => {
                            await fetch('/api/usps/inspect', { method: 'POST' });
                        }}
                        className="btn text-gray-500 hover:text-white border-gray-700"
                        title="Save HTML of current page for debugging"
                    >
                        <span>🔍</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
