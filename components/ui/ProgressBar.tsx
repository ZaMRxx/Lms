interface ProgressBarProps {
    value: number; // 0-100
    className?: string;
    showLabel?: boolean;
    color?: string;
}

export function ProgressBar({ value, className = '', showLabel = false, color = 'bg-primary' }: ProgressBarProps) {
    const percentage = Math.min(100, Math.max(0, value));

    return (
        <div className={`w-full ${className}`}>
            {showLabel && (
                <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-slate-700 dark:text-slate-200">Progress</span>
                    <span className="text-text-secondary">{percentage}%</span>
                </div>
            )}
            <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2">
                <div
                    className={`${color} h-2 rounded-full transition-all duration-300`}
                    style={{ width: `${percentage}%` }}
                ></div>
            </div>
        </div>
    );
}
