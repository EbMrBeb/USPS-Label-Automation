'use client';

interface StatusDisplayProps {
    currentStep: string;
    description: string;
}

const UI_STEPS = [
    { id: 'init', label: 'Initializing', match: ['IDLE', 'INITIALIZING', 'LAUNCHING_BROWSER'] },
    { id: 'login', label: 'Logging In', match: ['LOGGING_IN', 'WAITING_FOR_MANUAL_LOGIN', 'HANDLING_2FA'] },
    { id: 'nav', label: 'Navigating', match: ['NAVIGATING_CNS'] },
    { id: 'fill', label: 'Shipping Info', match: ['FILLING_ADDRESS'] },
    { id: 'rates', label: 'Rates', match: ['GETTING_RATES'] },
    { id: 'cart', label: 'Cart', match: ['ADDING_TO_CART', 'COMPLETED'] },
];

export default function StatusDisplay({ currentStep, description }: StatusDisplayProps) {
    const currentIndex = UI_STEPS.findIndex(s => s.match.includes(currentStep));
    const activeIndex = currentIndex === -1 ? 0 : currentIndex;

    const progress = Math.min(100, Math.max(0, ((activeIndex + 1) / UI_STEPS.length) * 100));

    return (
        <div className="w-full">
            {/* Progress Bar */}
            <div className="mb-6">
                <div className="flex justify-between text-xs uppercase text-gray-500 mb-2">
                    <span>Start</span>
                    <span>Finish</span>
                </div>
                <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-blue-500 transition-all duration-500 ease-out"
                        style={{ width: `${progress}%` }}
                    />
                </div>
                <p className="text-center text-sm text-blue-300 mt-3 font-medium animate-pulse">
                    {description}
                </p>
            </div>

            {/* Steps Grid */}
            <div className="grid grid-cols-3 gap-2">
                {UI_STEPS.map((step, index) => {
                    const isCompleted = activeIndex > index;
                    const isCurrent = activeIndex === index;

                    return (
                        <div
                            key={step.id}
                            className={`p-2 rounded border text-center transition-all ${isCurrent
                                    ? 'bg-blue-500/20 border-blue-500 text-blue-300'
                                    : isCompleted
                                        ? 'bg-green-500/10 border-green-500/30 text-green-400'
                                        : 'bg-white/5 border-white/5 text-gray-600'
                                }`}
                        >
                            <div className="text-xs font-bold">{step.label}</div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
