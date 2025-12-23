interface HeaderProps {
    user: {
        name: string;
        email: string;
        role: string;
        avatar?: string | null;
    };
}

export function Header({ user }: HeaderProps) {
    return (
        <header className="h-16 shrink-0 flex items-center justify-between border-b border-border-dark bg-background-dark/80 backdrop-blur-md px-6 z-20 sticky top-0">
            <div className="flex items-center gap-4 lg:hidden">
                <button className="text-text-secondary hover:text-white">
                    <span className="material-symbols-outlined">menu</span>
                </button>
                <span className="text-lg font-bold">LearnY</span>
            </div>

            {/* Global Search */}
            <div className="hidden md:flex flex-1 max-w-xl">
                <div className="relative w-full group">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-text-secondary group-focus-within:text-primary transition-colors">
                        <span className="material-symbols-outlined">search</span>
                    </div>
                    <input
                        className="block w-full rounded-lg border border-border-dark bg-surface-dark py-2 pl-10 pr-3 text-sm placeholder-text-secondary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all text-white"
                        placeholder="Search for courses, students, or content..."
                        type="text"
                    />
                </div>
            </div>

            <div className="flex items-center gap-4 ml-auto">
                <button className="relative p-2 text-text-secondary hover:text-white transition-colors rounded-full hover:bg-surface-dark">
                    <span className="material-symbols-outlined">notifications</span>
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 border border-background-dark"></span>
                </button>

                <div className="h-6 w-px bg-border-dark hidden sm:block"></div>

                <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full overflow-hidden bg-gradient-to-tr from-primary to-purple-500 shrink-0">
                        {user.avatar ? (
                            <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
                        ) : null}
                    </div>
                    <div className="hidden md:flex flex-col overflow-hidden">
                        <span className="text-sm font-bold truncate">{user.name}</span>
                        <span className="text-xs text-text-secondary truncate">{user.role}</span>
                    </div>
                </div>
            </div>
        </header>
    );
}
