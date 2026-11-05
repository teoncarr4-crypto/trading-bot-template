import type { ComponentType } from 'react';
import {
    LayoutDashboard, Layers, Zap, ScanSearch, Hash,
    Bot, FlaskConical, Hand, CandlestickChart, ShieldCheck,
    TrendingUp, Activity, Wallet, Settings2, BarChart3,
    Clock, AlertCircle, Newspaper, Gauge, Target,
    LineChart, Calculator, FileText, Bell, Database,
} from 'lucide-react';

export type IconName =
    | 'LayoutDashboard' | 'Layers' | 'Zap' | 'ScanSearch' | 'Hash'
    | 'Bot' | 'FlaskConical' | 'Hand' | 'CandlestickChart' | 'ShieldCheck'
    | 'TrendingUp' | 'Activity' | 'Wallet' | 'Settings2' | 'BarChart3'
    | 'Clock' | 'AlertCircle' | 'Newspaper' | 'Gauge' | 'Target'
    | 'LineChart' | 'Calculator' | 'FileText' | 'Bell' | 'Database';

const ICONS: Record<IconName, ComponentType<{ size?: number; className?: string }>> = {
    LayoutDashboard, Layers, Zap, ScanSearch, Hash,
    Bot, FlaskConical, Hand, CandlestickChart, ShieldCheck,
    TrendingUp, Activity, Wallet, Settings2, BarChart3,
    Clock, AlertCircle, Newspaper, Gauge, Target,
    LineChart, Calculator, FileText, Bell, Database,
};

export const ICON_NAMES = Object.keys(ICONS) as IconName[];

export function getIcon(name: IconName): ComponentType<{ size?: number; className?: string }> {
    return ICONS[name] ?? LayoutDashboard;
}
