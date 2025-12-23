/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: 'class',
    content: [
        './pages/**/*.{js,ts,jsx,tsx,mdx}',
        './components/**/*.{js,ts,jsx,tsx,mdx}',
        './app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                primary: '#135bec',
                'primary-hover': '#0e4bce',
                'background-light': '#f6f6f8',
                'background-dark': '#111318',
                'surface-dark': '#1d212b',
                'surface-darker': '#161921',
                'border-dark': '#282e39',
                'text-secondary': '#9da6b9',
            },
            fontFamily: {
                display: ['Lexend', 'sans-serif'],
            },
            borderRadius: {
                DEFAULT: '0.5rem',
                lg: '0.75rem',
                xl: '1rem',
                full: '9999px',
            },
        },
    },
    plugins: [],
};
