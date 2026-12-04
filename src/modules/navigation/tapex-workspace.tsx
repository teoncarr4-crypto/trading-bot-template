import React, { useEffect, useMemo, useState } from 'react';
import { observer } from 'mobx-react-lite';
import type { LucideIcon } from 'lucide-react';
import { Activity, BarChart3, Bot, Layers, Repeat, ScanLine, Shield, Zap } from 'lucide-react';
import { DigitAnalyzerPage } from '@/modules/digit-analyzer/digit-analyzer-page';
import { DigitAnalyzerStore } from '@/modules/digit-analyzer/store/digit-analyzer-store';
import { TAPEX_MODULES } from './tapex-modules';
import './tapex-workspace.scss';

const ICONS: Record<string, LucideIcon> = {
    activity: Activity,
    zap: Zap,
    layers: Layers,
    repeat: Repeat,
    'scan-line': ScanLine,
    'bar-chart-3': BarChart3,
    bot: Bot,
    shield: Shield,
};

/**
 * TapEx workspace shell.
 * Renders the module tab bar and the active workspace without page reloads.
 * DBTraders-style: persistent module bar + tabbed workspace.
 */
export const TapExWorkspace: React.FC = observer(() => {
    const [active_module_id, setActiveModuleId] = useState<string>(() => {
        return sessionStorage.getItem('tapex_active_module') || 'digit-analyzer';
    });

    const analyzer_store = useMemo(
        () =>
            new DigitAnalyzerStore(() => {
                // Notification handled via MobX observable + observer rerender
            }),
        []
    );

    // Cleanup analyzer subscription on unmount
    useEffect(() => {
        return () => {
            analyzer_store.stopAnalysis();
        };
    }, [analyzer_store]);

    const selectModule = (id: string) => {
        setActiveModuleId(id);
        sessionStorage.setItem('tapex_active_module', id);
    };

    const active_module = TAPEX_MODULES.find(m => m.id === active_module_id) ?? TAPEX_MODULES[0];

    return (
        <div className='tapex-workspace'>
            <nav className='tapex-workspace__nav' aria-label='TapEx modules'>
                <div className='tapex-workspace__nav-scroll'>
                    {TAPEX_MODULES.map(module => {
                        const Icon = ICONS[module.icon] ?? Activity;
                        const is_active = module.id === active_module_id;
                        return (
                            <button
                                key={module.id}
                                className={`tapex-workspace__tab${is_active ? ' tapex-workspace__tab--active' : ''}${
                                    !module.available ? ' tapex-workspace__tab--soon' : ''
                                }`}
                                onClick={() => module.available && selectModule(module.id)}
                                disabled={!module.available}
                                title={module.available ? module.label : `${module.label} (coming soon)`}
                            >
                                <Icon size={16} />
                                <span className='tapex-workspace__tab-label'>{module.label}</span>
                                {!module.available && <span className='tapex-workspace__soon-badge'>soon</span>}
                            </button>
                        );
                    })}
                </div>
            </nav>

            <div className='tapex-workspace__content'>
                {active_module.id === 'digit-analyzer' && <DigitAnalyzerPage store={analyzer_store} />}
                {!active_module.available && (
                    <div className='tapex-workspace__placeholder'>
                        <h2>{active_module.label}</h2>
                        <p>{active_module.description}</p>
                        <p className='tapex-workspace__placeholder-note'>This module is planned for a future release.</p>
                    </div>
                )}
            </div>
        </div>
    );
});

export default TapExWorkspace;
