interface CardProps {
    children: React.ReactNode;
    className?: string;
    hover?: boolean;
}

export function Card({ children, className = '', hover = false }: CardProps) {
    return (
        <div
            className={`bg-white dark:bg-surface-dark rounded-xl border border-slate-200 dark:border-border-dark shadow-sm ${hover ? 'hover:shadow-md hover:border-primary/50 transition-all duration-200' : ''
                } ${className}`}
        >
            {children}
        </div>
    );
}
