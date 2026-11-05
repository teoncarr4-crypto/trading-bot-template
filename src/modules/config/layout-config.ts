import type { IconName } from './icon-registry';

export interface NavTabConfig {
    id: string;
    label: string;
    icon: IconName;
    visible: boolean;
    isDefault: boolean;
    order: number;
}

export type BlockType =
    | 'stat-cards' | 'tick-chart' | 'strategy-list'
    | 'live-indicators' | 'recent-activity' | 'latest-signal'
    | 'quick-actions' | 'error-banner' | 'custom';

export interface DashboardBlockConfig {
    id: string;
    title: string;
    type: BlockType;
    visible: boolean;
    colSpan: 1 | 2 | 3;
    order: number;
    isDefault: boolean;
    config?: Record<string, unknown>;
}

export interface TapExLayoutConfig {
    navTabs: NavTabConfig[];
    dashboardBlocks: DashboardBlockConfig[];
}

export const DEFAULT_NAV_TABS: NavTabConfig[] = [
    { id: 'dashboard',      label: 'Dashboard',      icon: 'LayoutDashboard', visible: true,  isDefault: true,  order: 0 },
    { id: 'bulk-trader',    label: 'Bulk Trader',    icon: 'Layers',          visible: true,  isDefault: true,  order: 1 },
    { id: 'speedbot',       label: 'SpeedBot',       icon: 'Zap',             visible: true,  isDefault: true,  order: 2 },
    { id: 'ai-scanner',     label: 'AI Scanner',     icon: 'ScanSearch',      visible: true,  isDefault: true,  order: 3 },
    { id: 'digit-analyzer', label: 'Digit Analyzer', icon: 'Hash',            visible: true,  isDefault: true,  order: 4 },
    { id: 'bot-builder',    label: 'Bot Builder',    icon: 'Bot',             visible: true,  isDefault: true,  order: 5 },
    { id: 'strategy-lab',   label: 'Strategy Lab',   icon: 'FlaskConical',    visible: true,  isDefault: true,  order: 6 },
    { id: 'manual-trader',  label: 'Manual Trader',  icon: 'Hand',            visible: true,  isDefault: true,  order: 7 },
    { id: 'charts',         label: 'Charts',         icon: 'CandlestickChart',visible: true,  isDefault: true,  order: 8 },
    { id: 'risk-manager',   label: 'Risk Manager',   icon: 'ShieldCheck',     visible: true,  isDefault: true,  order: 9 },
];

export const DEFAULT_DASHBOARD_BLOCKS: DashboardBlockConfig[] = [
    { id: 'stat-cards',      title: 'Statistics',      type: 'stat-cards',      visible: true, colSpan: 3, order: 0, isDefault: true },
    { id: 'tick-chart',      title: 'Tick Stream',     type: 'tick-chart',      visible: true, colSpan: 3, order: 1, isDefault: true },
    { id: 'strategy-list',   title: 'Available Strategies', type: 'strategy-list', visible: true, colSpan: 2, order: 2, isDefault: true },
    { id: 'quick-actions',   title: 'Quick Actions',   type: 'quick-actions',   visible: true, colSpan: 1, order: 3, isDefault: true },
    { id: 'live-indicators', title: 'Live Indicators', type: 'live-indicators', visible: true, colSpan: 2, order: 4, isDefault: true },
    { id: 'latest-signal',   title: 'Latest Signal',   type: 'latest-signal',   visible: true, colSpan: 1, order: 5, isDefault: true },
    { id: 'recent-activity', title: 'Recent Activity', type: 'recent-activity', visible: true, colSpan: 2, order: 6, isDefault: true },
];

export const DEFAULT_LAYOUT: TapExLayoutConfig = {
    navTabs: DEFAULT_NAV_TABS,
    dashboardBlocks: DEFAULT_DASHBOARD_BLOCKS,
};

const STORAGE_KEY = 'tapex-layout-config';

export function loadLayoutConfig(): TapExLayoutConfig {
    if (typeof window === 'undefined') return DEFAULT_LAYOUT;
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return DEFAULT_LAYOUT;
        const parsed = JSON.parse(raw) as TapExLayoutConfig;
        if (!parsed.navTabs || !parsed.dashboardBlocks) return DEFAULT_LAYOUT;
        return parsed;
    } catch {
        return DEFAULT_LAYOUT;
    }
}

export function saveLayoutConfig(config: TapExLayoutConfig): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
        // ignore quota errors
    }
}

export function clearLayoutConfig(): void {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch {
        // ignore
    }
}
