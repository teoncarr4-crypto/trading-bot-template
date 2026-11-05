import { useState, useEffect, useCallback, useMemo } from 'react';
import { ThemeProvider } from '@deriv-com/quill-ui';
import { MockHeader } from '@/modules/navigation';
import { DashboardWorkspace } from '@/modules/dashboard';
import { CustomizePanel } from '@/modules/customization';
import {
    DEFAULT_LAYOUT, loadLayoutConfig, saveLayoutConfig, clearLayoutConfig,
} from '@/modules/config';
import type { NavTabConfig, DashboardBlockConfig, IconName, BlockType, TapExLayoutConfig } from '@/modules/config';

function MockAppShell() {
    const [config, setConfig] = useState<TapExLayoutConfig>(() => loadLayoutConfig());
    const [activeTabId, setActiveTabId] = useState<string>(() => {
        const loaded = loadLayoutConfig();
        const firstVisible = [...loaded.navTabs].sort((a, b) => a.order - b.order).find(t => t.visible);
        return firstVisible?.id ?? 'dashboard';
    });
    const [editMode, setEditMode] = useState(false);
    const [configBeforeEdit, setConfigBeforeEdit] = useState<TapExLayoutConfig | null>(null);
    const [customizeOpen, setCustomizeOpen] = useState(false);

    // Persist config to localStorage whenever it changes (not during edit mode draft)
    const persistConfig = useCallback((next: TapExLayoutConfig) => {
        saveLayoutConfig(next);
    }, []);

    // ── Tab handlers ──────────────────────────────────────────

    const handleRenameTab = useCallback((id: string, label: string) => {
        setConfig(prev => ({
            ...prev,
            navTabs: prev.navTabs.map(t => t.id === id ? { ...t, label } : t),
        }));
    }, []);

    const handleToggleTabVisible = useCallback((id: string) => {
        setConfig(prev => ({
            ...prev,
            navTabs: prev.navTabs.map(t => t.id === id ? { ...t, visible: !t.visible } : t),
        }));
    }, []);

    const handleDeleteTab = useCallback((id: string) => {
        setConfig(prev => ({
            ...prev,
            navTabs: prev.navTabs.filter(t => t.id !== id),
        }));
        setActiveTabId(prev => {
            if (prev !== id) return prev;
            const remaining = config.navTabs.filter(t => t.id !== id && t.visible).sort((a, b) => a.order - b.order);
            return remaining[0]?.id ?? 'dashboard';
        });
    }, [config.navTabs]);

    const handleReorderTabs = useCallback((fromIndex: number, toIndex: number) => {
        setConfig(prev => {
            const sorted = [...prev.navTabs].sort((a, b) => a.order - b.order);
            const [moved] = sorted.splice(fromIndex, 1);
            sorted.splice(toIndex, 0, moved);
            const reordered = sorted.map((t, i) => ({ ...t, order: i }));
            // Merge back preserving any hidden tabs that weren't in the visible sorted list
            const reorderedIds = new Set(reordered.map(t => t.id));
            const hidden = prev.navTabs.filter(t => !reorderedIds.has(t.id));
            return { ...prev, navTabs: [...reordered, ...hidden] };
        });
    }, []);

    const handleAddTab = useCallback((label: string, icon: IconName) => {
        setConfig(prev => {
            const maxOrder = Math.max(-1, ...prev.navTabs.map(t => t.order));
            const newTab: NavTabConfig = {
                id: `custom-${Date.now()}`,
                label,
                icon,
                visible: true,
                isDefault: false,
                order: maxOrder + 1,
            };
            return { ...prev, navTabs: [...prev.navTabs, newTab] };
        });
    }, []);

    // ── Block handlers ────────────────────────────────────────

    const handleRenameBlock = useCallback((id: string, title: string) => {
        setConfig(prev => ({
            ...prev,
            dashboardBlocks: prev.dashboardBlocks.map(b => b.id === id ? { ...b, title } : b),
        }));
    }, []);

    const handleToggleBlockVisible = useCallback((id: string) => {
        setConfig(prev => ({
            ...prev,
            dashboardBlocks: prev.dashboardBlocks.map(b => b.id === id ? { ...b, visible: !b.visible } : b),
        }));
    }, []);

    const handleRemoveBlock = useCallback((id: string) => {
        setConfig(prev => ({
            ...prev,
            dashboardBlocks: prev.dashboardBlocks.filter(b => b.id !== id),
        }));
    }, []);

    const handleResizeBlock = useCallback((id: string, span: 1 | 2 | 3) => {
        setConfig(prev => ({
            ...prev,
            dashboardBlocks: prev.dashboardBlocks.map(b => b.id === id ? { ...b, colSpan: span } : b),
        }));
    }, []);

    const handleReorderBlocks = useCallback((fromIndex: number, toIndex: number) => {
        setConfig(prev => {
            const sorted = [...prev.dashboardBlocks].sort((a, b) => a.order - b.order);
            const [moved] = sorted.splice(fromIndex, 1);
            sorted.splice(toIndex, 0, moved);
            const reordered = sorted.map((b, i) => ({ ...b, order: i }));
            return { ...prev, dashboardBlocks: reordered };
        });
    }, []);

    const handleAddBlock = useCallback(() => {
        setConfig(prev => {
            const maxOrder = Math.max(-1, ...prev.dashboardBlocks.map(b => b.order));
            const newBlock: DashboardBlockConfig = {
                id: `custom-block-${Date.now()}`,
                title: 'New Block',
                type: 'custom',
                visible: true,
                colSpan: 1,
                order: maxOrder + 1,
                isDefault: false,
            };
            return { ...prev, dashboardBlocks: [...prev.dashboardBlocks, newBlock] };
        });
    }, []);

    const handleAddBlockFromPanel = useCallback((title: string, type: BlockType) => {
        setConfig(prev => {
            const maxOrder = Math.max(-1, ...prev.dashboardBlocks.map(b => b.order));
            const newBlock: DashboardBlockConfig = {
                id: `custom-block-${Date.now()}`,
                title,
                type,
                visible: true,
                colSpan: type === 'stat-cards' || type === 'tick-chart' ? 3 : 1,
                order: maxOrder + 1,
                isDefault: false,
            };
            return { ...prev, dashboardBlocks: [...prev.dashboardBlocks, newBlock] };
        });
    }, []);

    // ── Edit mode ─────────────────────────────────────────────

    const handleEnterEdit = useCallback(() => {
        setConfigBeforeEdit(config);
        setEditMode(true);
    }, [config]);

    const handleSaveLayout = useCallback(() => {
        persistConfig(config);
        setEditMode(false);
        setConfigBeforeEdit(null);
    }, [config, persistConfig]);

    const handleCancelEdit = useCallback(() => {
        if (configBeforeEdit) {
            setConfig(configBeforeEdit);
        }
        setEditMode(false);
        setConfigBeforeEdit(null);
    }, [configBeforeEdit]);

    const handleRestoreDefaults = useCallback(() => {
        clearLayoutConfig();
        setConfig(DEFAULT_LAYOUT);
        const firstVisible = DEFAULT_LAYOUT.navTabs.find(t => t.visible);
        setActiveTabId(firstVisible?.id ?? 'dashboard');
    }, []);

    // Persist non-edit changes immediately (add tab, add block, restore)
    useEffect(() => {
        if (!editMode) {
            persistConfig(config);
        }
    }, [config, editMode, persistConfig]);

    const activeTab = useMemo(() =>
        config.navTabs.find(t => t.id === activeTabId) ?? config.navTabs[0],
        [config.navTabs, activeTabId]
    );

    const isDashboard = activeTab?.id === 'dashboard';

    return (
        <ThemeProvider theme='dark'>
            <div className='min-h-screen bg-slate-950'>
                <MockHeader
                    tabs={config.navTabs}
                    activeTabId={activeTabId}
                    onSelectTab={setActiveTabId}
                    editMode={editMode}
                    onRenameTab={handleRenameTab}
                    onToggleTabVisible={handleToggleTabVisible}
                    onDeleteTab={handleDeleteTab}
                    onReorderTabs={handleReorderTabs}
                    onOpenCustomize={() => setCustomizeOpen(true)}
                    onSaveLayout={handleSaveLayout}
                    onCancelEdit={handleCancelEdit}
                    onToggleEditMode={handleEnterEdit}
                />
                {isDashboard ? (
                    <DashboardWorkspace
                        blocks={config.dashboardBlocks}
                        editMode={editMode}
                        onRenameBlock={handleRenameBlock}
                        onToggleBlockVisible={handleToggleBlockVisible}
                        onRemoveBlock={handleRemoveBlock}
                        onResizeBlock={handleResizeBlock}
                        onReorderBlocks={handleReorderBlocks}
                        onAddBlock={handleAddBlock}
                    />
                ) : (
                    <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20'>
                        <div className='flex flex-col items-center justify-center text-center'>
                            <div className='w-16 h-16 rounded-2xl bg-slate-800/60 border border-slate-700/50 flex items-center justify-center mb-4'>
                                <span className='text-2xl font-bold text-slate-600'>
                                    {activeTab?.label?.charAt(0) ?? '?'}
                                </span>
                            </div>
                            <h2 className='text-xl font-bold text-slate-200'>{activeTab?.label ?? 'Workspace'}</h2>
                            <p className='text-sm text-slate-500 mt-2'>
                                This workspace is ready for configuration. Connect your trading logic here.
                            </p>
                        </div>
                    </div>
                )}
                <CustomizePanel
                    open={customizeOpen}
                    onClose={() => setCustomizeOpen(false)}
                    navTabs={config.navTabs}
                    dashboardBlocks={config.dashboardBlocks}
                    onAddTab={handleAddTab}
                    onAddBlock={handleAddBlockFromPanel}
                    onRestoreDefaults={handleRestoreDefaults}
                />
            </div>
        </ThemeProvider>
    );
}

export default MockAppShell;
