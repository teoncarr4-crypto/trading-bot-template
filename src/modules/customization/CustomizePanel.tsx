import { useState } from 'react';
import clsx from 'clsx';
import { X, Plus, RotateCcw, GripVertical, Eye, EyeOff, Trash2 } from 'lucide-react';
import { ICON_NAMES, getIcon } from '@/modules/config';
import type { IconName, NavTabConfig, DashboardBlockConfig, BlockType } from '@/modules/config';

interface CustomizePanelProps {
    open: boolean;
    onClose: () => void;
    navTabs: NavTabConfig[];
    dashboardBlocks: DashboardBlockConfig[];
    onAddTab: (label: string, icon: IconName) => void;
    onAddBlock: (title: string, type: BlockType) => void;
    onRestoreDefaults: () => void;
}

const BLOCK_TYPES: { type: BlockType; label: string }[] = [
    { type: 'stat-cards',      label: 'Statistics' },
    { type: 'tick-chart',      label: 'Tick Chart' },
    { type: 'strategy-list',   label: 'Strategy List' },
    { type: 'live-indicators', label: 'Live Indicators' },
    { type: 'recent-activity', label: 'Recent Activity' },
    { type: 'latest-signal',   label: 'Latest Signal' },
    { type: 'quick-actions',   label: 'Quick Actions' },
    { type: 'error-banner',    label: 'Error Banner' },
    { type: 'custom',          label: 'Custom Block' },
];

export function CustomizePanel({
    open, onClose, navTabs, dashboardBlocks,
    onAddTab, onAddBlock, onRestoreDefaults,
}: CustomizePanelProps) {
    const [tab, setTab] = useState<'navigation' | 'dashboard'>('navigation');
    const [newTabLabel, setNewTabLabel] = useState('');
    const [newTabIcon, setNewTabIcon] = useState<IconName>('LayoutDashboard');
    const [newBlockTitle, setNewBlockTitle] = useState('');
    const [newBlockType, setNewBlockType] = useState<BlockType>('custom');
    const [iconPickerOpen, setIconPickerOpen] = useState(false);

    if (!open) return null;

    const sortedTabs = [...navTabs].sort((a, b) => a.order - b.order);
    const sortedBlocks = [...dashboardBlocks].sort((a, b) => a.order - b.order);

    return (
        <div className='fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm' onClick={onClose}>
            <div
                className='w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl'
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className='flex items-center justify-between p-5 border-b border-slate-700 sticky top-0 bg-slate-900 z-10'>
                    <h2 className='text-lg font-bold text-slate-100'>Customize Layout</h2>
                    <button onClick={onClose} className='p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors'>
                        <X size={20} />
                    </button>
                </div>

                {/* Tab switcher */}
                <div className='flex gap-1 p-4 border-b border-slate-700/50'>
                    <button
                        onClick={() => setTab('navigation')}
                        className={clsx(
                            'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                            tab === 'navigation' ? 'bg-cyan-500/15 text-cyan-400' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                        )}
                    >
                        Navigation
                    </button>
                    <button
                        onClick={() => setTab('dashboard')}
                        className={clsx(
                            'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                            tab === 'dashboard' ? 'bg-cyan-500/15 text-cyan-400' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                        )}
                    >
                        Dashboard Blocks
                    </button>
                </div>

                <div className='p-5'>
                    {tab === 'navigation' && (
                        <>
                            <div className='space-y-1.5 mb-5'>
                                {sortedTabs.map((t) => {
                                    const Icon = getIcon(t.icon);
                                    return (
                                        <div key={t.id} className={clsx(
                                            'flex items-center gap-3 p-3 rounded-lg border transition-colors',
                                            t.visible ? 'border-slate-700/50 bg-slate-800/40' : 'border-slate-700/30 bg-slate-800/20 opacity-60'
                                        )}>
                                            <GripVertical size={14} className='text-slate-600 shrink-0' />
                                            <div className='flex items-center gap-2 flex-1'>
                                                <Icon size={16} className='text-slate-400' />
                                                <span className='text-sm text-slate-200'>{t.label}</span>
                                                {t.isDefault && <span className='text-[10px] text-slate-600 uppercase tracking-wide'>default</span>}
                                            </div>
                                            <span className='text-xs text-slate-600'>{t.visible ? 'visible' : 'hidden'}</span>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Add new tab */}
                            <div className='p-4 rounded-lg bg-slate-800/40 border border-slate-700/50'>
                                <h3 className='text-sm font-medium text-slate-300 mb-3'>Add New Tab</h3>
                                <div className='flex gap-2 mb-3'>
                                    <input
                                        value={newTabLabel}
                                        onChange={(e) => setNewTabLabel(e.target.value)}
                                        placeholder='Tab name'
                                        className='flex-1 bg-slate-900 text-slate-100 text-sm px-3 py-2 rounded-lg border border-slate-700 outline-none focus:border-cyan-500/40'
                                    />
                                    <button
                                        onClick={() => setIconPickerOpen(!iconPickerOpen)}
                                        className='flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-900 text-slate-300 text-sm border border-slate-700 hover:border-cyan-500/40 transition-colors'
                                    >
                                        {(() => { const I = getIcon(newTabIcon); return <I size={16} />; })()}
                                        <span className='text-xs'>Icon</span>
                                    </button>
                                </div>
                                {iconPickerOpen && (
                                    <div className='grid grid-cols-8 gap-1 mb-3 p-2 rounded-lg bg-slate-900 border border-slate-700/50 max-h-32 overflow-y-auto'>
                                        {ICON_NAMES.map(name => {
                                            const I = getIcon(name);
                                            return (
                                                <button
                                                    key={name}
                                                    onClick={() => { setNewTabIcon(name); setIconPickerOpen(false); }}
                                                    className={clsx(
                                                        'p-2 rounded transition-colors',
                                                        newTabIcon === name ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800'
                                                    )}
                                                >
                                                    <I size={16} />
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                                <button
                                    onClick={() => {
                                        if (newTabLabel.trim()) {
                                            onAddTab(newTabLabel.trim(), newTabIcon);
                                            setNewTabLabel('');
                                            setIconPickerOpen(false);
                                        }
                                    }}
                                    disabled={!newTabLabel.trim()}
                                    className='flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-500/10 text-cyan-400 text-sm font-medium hover:bg-cyan-500/20 transition-colors border border-cyan-500/20 disabled:opacity-40'
                                >
                                    <Plus size={14} /> Add Tab
                                </button>
                            </div>
                            <p className='text-xs text-slate-600 mt-3'>
                                Tip: Use edit mode in the navigation bar to rename, hide, delete, and drag-reorder tabs directly.
                            </p>
                        </>
                    )}

                    {tab === 'dashboard' && (
                        <>
                            <div className='space-y-1.5 mb-5'>
                                {sortedBlocks.map((b) => (
                                    <div key={b.id} className={clsx(
                                        'flex items-center gap-3 p-3 rounded-lg border transition-colors',
                                        b.visible ? 'border-slate-700/50 bg-slate-800/40' : 'border-slate-700/30 bg-slate-800/20 opacity-60'
                                    )}>
                                        <GripVertical size={14} className='text-slate-600 shrink-0' />
                                        <div className='flex-1'>
                                            <span className='text-sm text-slate-200'>{b.title}</span>
                                            <span className='ml-2 text-xs text-slate-600'>{b.type}</span>
                                        </div>
                                        <span className='text-xs text-slate-600'>{b.colSpan}col</span>
                                        <span className='text-xs text-slate-600'>{b.visible ? 'visible' : 'hidden'}</span>
                                    </div>
                                ))}
                            </div>

                            <div className='p-4 rounded-lg bg-slate-800/40 border border-slate-700/50'>
                                <h3 className='text-sm font-medium text-slate-300 mb-3'>Add New Block</h3>
                                <div className='flex gap-2 mb-3'>
                                    <input
                                        value={newBlockTitle}
                                        onChange={(e) => setNewBlockTitle(e.target.value)}
                                        placeholder='Block title'
                                        className='flex-1 bg-slate-900 text-slate-100 text-sm px-3 py-2 rounded-lg border border-slate-700 outline-none focus:border-cyan-500/40'
                                    />
                                    <select
                                        value={newBlockType}
                                        onChange={(e) => setNewBlockType(e.target.value as BlockType)}
                                        className='bg-slate-900 text-slate-300 text-sm px-3 py-2 rounded-lg border border-slate-700 outline-none'
                                    >
                                        {BLOCK_TYPES.map(bt => (
                                            <option key={bt.type} value={bt.type}>{bt.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <button
                                    onClick={() => {
                                        if (newBlockTitle.trim()) {
                                            onAddBlock(newBlockTitle.trim(), newBlockType);
                                            setNewBlockTitle('');
                                        }
                                    }}
                                    disabled={!newBlockTitle.trim()}
                                    className='flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-500/10 text-cyan-400 text-sm font-medium hover:bg-cyan-500/20 transition-colors border border-cyan-500/20 disabled:opacity-40'
                                >
                                    <Plus size={14} /> Add Block
                                </button>
                            </div>
                            <p className='text-xs text-slate-600 mt-3'>
                                Tip: Use edit mode on the dashboard to rename, resize, hide, remove, and drag-reorder blocks directly.
                            </p>
                        </>
                    )}

                    {/* Restore defaults */}
                    <div className='mt-6 pt-4 border-t border-slate-700/50'>
                        <button
                            onClick={() => {
                                if (confirm('Restore all navigation tabs and dashboard blocks to their defaults? This will undo your customizations.')) {
                                    onRestoreDefaults();
                                }
                            }}
                            className='flex items-center gap-1.5 px-4 py-2 rounded-lg text-slate-400 text-sm font-medium hover:text-slate-100 hover:bg-slate-800 transition-colors border border-slate-700/50'
                        >
                            <RotateCcw size={14} /> Restore Default Layout
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CustomizePanel;
