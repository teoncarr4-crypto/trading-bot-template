import React from 'react';
import { observer } from 'mobx-react-lite';
import type { LucideIcon } from 'lucide-react';
import {
    Activity,
    BarChart3,
    Bot,
    Gift,
    Repeat,
    ScanLine,
    Sparkles,
    Target,
    Zap,
} from 'lucide-react';
import { TAPEX_MODULES } from './tapex-modules';
import './tapex-mainnav.scss';

const ICONS: Record<string, LucideIcon> = {
    activity: Activity,
    bot: Bot,
    gift: Gift,
    'scan-line': ScanLine,
    target: Target,
    zap: Zap,
    sparkles: Sparkles,
    repeat: Repeat,
    'bar-chart-3': BarChart3,
};

interface ITapExMainNavProps {
    active_module_id: string;
    onSelectModule: (id: string) => void;
}

/**
 * Main horizontal navigation row, DBTraders-style:
 * one flat bar of top-level items, active item highlighted.
 * No dropdowns are invented — the reference items are top-level.
 */
export const TapExMainNav: React.FC<ITapExMainNavProps> = observer(({ active_module_id, onSelectModule }) => {
    return (
        <nav className='tapex-mainnav' aria-label='TapEx modules'>
            <div className='tapex-mainnav__scroll'>
                {TAPEX_MODULES.map(module => {
                    const Icon = ICONS[module.icon] ?? Activity;
                    const is_active = module.id === active_module_id;
                    const is_soon = !module.available;
                    return (
                        <button
                            key={module.id}
                            className={`tapex-mainnav__item${is_active ? ' tapex-mainnav__item--active' : ''}`}
                            onClick={() => {
                                if (module.external_path) {
                                    window.location.assign(module.external_path);
                                } else if (module.available) {
                                    onSelectModule(module.id);
                                }
                            }}
                            disabled={is_soon}
                            title={is_soon ? `${module.label} — coming soon` : module.label}
                            type='button'
                        >
                            <Icon size={15} />
                            <span>{module.label}</span>
                            {is_soon && <span className='tapex-mainnav__soon'>soon</span>}
                        </button>
                    );
                })}
            </div>
        </nav>
    );
});
