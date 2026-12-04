/**
 * TapEx global module registry.
 * Order and structure follow the DBTraders-style reference layout:
 * utility row (logo, reports, account) + horizontal main nav row.
 */

export interface ITapExModule {
    id: string;
    label: string;
    icon: string;
    /** true = renders a real workspace; false = coming-soon placeholder */
    available: boolean;
    /** external app route (e.g. existing DBot Bot Builder) */
    external_path?: string;
    description?: string;
}

export const TAPEX_MODULES: ITapExModule[] = [
    {
        id: 'dashboard',
        label: 'Dashboard',
        icon: 'activity',
        available: false,
        description: 'Account overview and trading summary',
    },
    {
        id: 'bot-builder',
        label: 'Bot Builder',
        icon: 'bot',
        available: true,
        external_path: '/dbot',
        description: 'Visual strategy builder (opens the original bot workspace)',
    },
    {
        id: 'free-bots',
        label: 'Free Bots',
        icon: 'gift',
        available: false,
        description: 'Free pre-built trading bots',
    },
    {
        id: 'pro-scanner',
        label: 'Pro Scanner',
        icon: 'scan-line',
        available: false,
        description: 'Market scanning tools',
    },
    {
        id: 'strategy-pro',
        label: 'Strategy Pro',
        icon: 'target',
        available: false,
        description: 'Advanced strategy management',
    },
    {
        id: 'speedbot',
        label: 'Speedbot',
        icon: 'zap',
        available: false,
        description: 'Fast automated trading bot',
    },
    {
        id: 'ai-software',
        label: 'AI Software',
        icon: 'sparkles',
        available: false,
        description: 'AI-assisted trading tools',
    },
    {
        id: 'auto-trader',
        label: 'Auto Trader',
        icon: 'repeat',
        available: false,
        description: 'Automated digit trading',
    },
    {
        id: 'analysis-tool',
        label: 'Analysis Tool',
        icon: 'bar-chart-3',
        available: true,
        description: 'Real-time last-digit statistics for Deriv volatility indices',
    },
];
