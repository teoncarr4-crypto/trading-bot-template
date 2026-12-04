/**
 * TapEx central module configuration.
 *
 * Modeled on the DBTraders-style workspace shell: a persistent module bar;
 * each tab is a workspace. New modules plug in here.
 */

export interface ITapExModule {
    id: string;
    label: string;
    icon: string;
    available: boolean;
    description?: string;
}

export const TAPEX_MODULES: ITapExModule[] = [
    {
        id: 'digit-analyzer',
        label: 'Digit Analyzer',
        icon: 'activity',
        available: true,
        description: 'Real-time last-digit statistics for Deriv volatility indices',
    },
    {
        id: 'speedbot',
        label: 'SpeedBot',
        icon: 'zap',
        available: false,
        description: 'Fast automated trading bot',
    },
    {
        id: 'bulk-trader',
        label: 'Bulk Trader',
        icon: 'layers',
        available: false,
        description: 'Place multiple trades simultaneously',
    },
    {
        id: 'auto-digit-trader',
        label: 'Automated Digit Trading',
        icon: 'repeat',
        available: false,
        description: 'Rule-based digit strategy execution',
    },
    {
        id: 'strategy-scanner',
        label: 'Strategy Scanner',
        icon: 'scan-line',
        available: false,
        description: 'Scan markets for strategy opportunities',
    },
    {
        id: 'advanced-charts',
        label: 'Advanced Charts',
        icon: 'bar-chart-3',
        available: false,
        description: 'Full charting workspace',
    },
    {
        id: 'ai-assistant',
        label: 'AI Trading Assistant',
        icon: 'bot',
        available: false,
        description: 'AI-guided trading insights',
    },
    {
        id: 'risk-engine',
        label: 'Risk Management',
        icon: 'shield',
        available: false,
        description: 'Position sizing and loss limits',
    },
];
