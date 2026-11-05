/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './src/modules/**/*.{js,jsx,ts,tsx}',
        './src/engine/**/*.{js,jsx,ts,tsx}',
        './src/pages/**/*.{js,jsx,ts,tsx}',
        './src/components/**/*.{js,jsx,ts,tsx}',
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                brand: {
                    50: '#eff6ff',
                    100: '#dbeafe',
                    200: '#bfdbfe',
                    300: '#93c5fd',
                    400: '#60a5fa',
                    500: '#3b82f6',
                    600: '#2563eb',
                    700: '#1d4ed8',
                    800: '#1e40af',
                    900: '#1e3a8a',
                },
                surface: {
                    0: '#ffffff',
                    50: '#f8fafc',
                    100: '#f1f5f9',
                    200: '#e2e8f0',
                    300: '#cbd5e1',
                    400: '#94a3b8',
                    500: '#64748b',
                    600: '#475569',
                    700: '#334155',
                    800: '#1e293b',
                    900: '#0f172a',
                },
                signal: {
                    buy: '#22c55e',
                    sell: '#ef4444',
                    neutral: '#64748b',
                },
            },
            spacing: {
                'drawer-w': '366px',
                'drawer-w-sm': '320px',
            },
            fontFamily: {
                sans: ['system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
                mono: ['SF Mono', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
            },
            animation: {
                'slide-in-right': 'slide-in-right 0.25s ease-out',
                'slide-in-left': 'slide-in-left 0.25s ease-out',
                'fade-in': 'fade-in 0.2s ease-out',
            },
            keyframes: {
                'slide-in-right': {
                    '0%': { transform: 'translateX(100%)' },
                    '100%': { transform: 'translateX(0)' },
                },
                'slide-in-left': {
                    '0%': { transform: 'translateX(-100%)' },
                    '100%': { transform: 'translateX(0)' },
                },
                'fade-in': {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
            },
        },
    },
    plugins: [],
    corePlugins: {
        preflight: false,
    },
};
