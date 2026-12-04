import React, { useEffect, useMemo, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { TapExTopBar } from '@/components/layout/header/tapex-topbar';
import { DigitAnalyzerPage } from '@/modules/digit-analyzer/digit-analyzer-page';
import { AnalyzerControls } from '@/modules/digit-analyzer/components/analyzer-controls';
import { DigitAnalyzerStore } from '@/modules/digit-analyzer/store/digit-analyzer-store';
import { TapExMainNav } from './tapex-mainnav';
import { TAPEX_MODULES } from './tapex-modules';
import './tapex-workspace.scss';

/**
 * TapEx application shell.
 * One shared global shell across all workspaces: utility row on top,
 * horizontal main nav below it, workspace content, and — for the
 * Analysis Tool — the persistent bottom execution controls.
 * Renders fully without authorization or WebSocket connection.
 */
export const TapExWorkspace: React.FC = observer(() => {
    const [active_module_id, setActiveModuleId] = useState<string>(() => {
        return sessionStorage.getItem('tapex_active_module') || 'analysis-tool';
    });

    const analyzer_store = useMemo(() => new DigitAnalyzerStore(() => {}), []);

    // Rerender on engine updates (engine is not observable itself)
    const [, force] = useState(0);
    useEffect(() => {
        const interval = setInterval(() => force(n => n + 1), 250);
        return () => clearInterval(interval);
    }, []);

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
    const show_execution_bar = active_module.id === 'analysis-tool';

    return (
        <div className='tapex-shell'>
            <TapExTopBar />
            <TapExMainNav active_module_id={active_module_id} onSelectModule={selectModule} />

            <div className='tapex-shell__content'>
                {active_module.id === 'analysis-tool' && (
                    <>
                        <DigitAnalyzerPage store={analyzer_store} />
                    </>
                )}
                {!active_module.available && (
                    <div className='tapex-shell__placeholder'>
                        <h2>{active_module.label}</h2>
                        <p>{active_module.description}</p>
                        <p className='tapex-shell__placeholder-note'>This module is planned for a future release.</p>
                    </div>
                )}
            </div>

            {show_execution_bar && (
                <div className='tapex-shell__execution'>
                    <AnalyzerControls store={analyzer_store} />
                </div>
            )}
        </div>
    );
});

export default TapExWorkspace;
