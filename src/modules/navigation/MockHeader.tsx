import { useRef, useEffect, useState, useCallback } from 'react';
import clsx from 'clsx';
import { Zap, LogOut, ArrowLeftRight, Settings2, Check, X } from 'lucide-react';
import { TabNavigation } from './TabNavigation';
import type { NavTabConfig, IconName } from '@/modules/config';

interface MockHeaderProps {
    tabs: NavTabConfig[];
    activeTabId: string;
    onSelectTab: (id: string) => void;
    editMode: boolean;
    onRenameTab: (id: string, label: string) => void;
    onToggleTabVisible: (id: string) => void;
    onDeleteTab: (id: string) => void;
    onReorderTabs: (fromIndex: number, toIndex: number) => void;
    onOpenCustomize: () => void;
    onSaveLayout: () => void;
    onCancelEdit: () => void;
    onToggleEditMode: () => void;
}

export function MockHeader({
    tabs, activeTabId, onSelectTab,
    editMode,
    onRenameTab, onToggleTabVisible, onDeleteTab, onReorderTabs,
    onOpenCustomize, onSaveLayout, onCancelEdit, onToggleEditMode,
}: MockHeaderProps) {
    const [isLoggedIn] = useState(true);
    const [currency] = useState<string | undefined>('USD');
    const [isDark, setIsDark] = useState(() => {
        if (typeof window === 'undefined') return false;
        return document.documentElement.classList.contains('dark') ||
            window.matchMedia?.('(prefers-color-scheme: dark)').matches || false;
    });

    useEffect(() => {
        const root = document.documentElement;
        if (isDark) root.classList.add('dark');
        else root.classList.remove('dark');
    }, [isDark]);

    return (
        <header className='sticky top-0 z-50 w-full border-b border-slate-700/60 bg-slate-900/95 backdrop-blur-md'>
            {/* Top bar: brand + account actions + edit controls */}
            <div className='px-4 sm:px-6 lg:px-8'>
                <div className='flex items-center justify-between h-14'>
                    {/* Brand */}
                    <div className='flex items-center gap-2.5 shrink-0'>
                        <div className='w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20'>
                            <Zap size={18} className='text-white' />
                        </div>
                        <span className='text-base font-bold tracking-tight text-slate-100 hidden sm:block'>
                            TapEx
                            <span className='ml-1.5 text-[10px] font-medium uppercase tracking-wider text-cyan-400 align-middle'>
                                Trading
                            </span>
                        </span>
                    </div>

                    {/* Right: account + controls */}
                    <div className='flex items-center gap-2 shrink-0'>
                        {/* Edit mode controls */}
                        {editMode ? (
                            <>
                                <button
                                    onClick={onSaveLayout}
                                    className='flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 text-sm font-medium hover:bg-emerald-500/20 transition-colors border border-emerald-500/20'
                                >
                                    <Check size={15} />
                                    <span className='hidden sm:inline'>Save</span>
                                </button>
                                <button
                                    onClick={onCancelEdit}
                                    className='flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-400 text-sm font-medium hover:bg-slate-800 hover:text-slate-200 transition-colors'
                                >
                                    <X size={15} />
                                    <span className='hidden sm:inline'>Cancel</span>
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    onClick={onToggleEditMode}
                                    className='flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-400 text-sm font-medium hover:bg-slate-800 hover:text-slate-200 transition-colors'
                                >
                                    <Settings2 size={15} />
                                    <span className='hidden sm:inline'>Edit Layout</span>
                                </button>
                                <button
                                    onClick={onOpenCustomize}
                                    className='flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-400 text-sm font-medium hover:bg-slate-800 hover:text-slate-200 transition-colors'
                                >
                                    <span className='hidden sm:inline'>Customize</span>
                                </button>
                            </>
                        )}

                        {/* Dark mode toggle */}
                        <button
                            onClick={() => setIsDark(prev => !prev)}
                            className='text-xs text-slate-500 hover:text-slate-200 px-2.5 py-1.5 rounded-lg hover:bg-slate-800 transition-colors'
                        >
                            {isDark ? 'Light' : 'Dark'}
                        </button>

                        {/* Account */}
                        {isLoggedIn && (
                            <>
                                {currency && (
                                    <button className='flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 text-sm font-medium hover:bg-cyan-500/20 transition-colors border border-cyan-500/20'>
                                        <ArrowLeftRight size={15} />
                                        <span className='hidden sm:inline'>Transfer</span>
                                    </button>
                                )}
                                <div className='flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-400 border border-slate-700/50'>
                                    <span className='w-2 h-2 rounded-full bg-emerald-500 animate-pulse' />
                                    <span>Demo · {currency}</span>
                                </div>
                                <button className='flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-400 text-sm font-medium hover:bg-slate-800 hover:text-slate-200 transition-colors'>
                                    <LogOut size={15} />
                                    <span className='hidden sm:inline'>Log out</span>
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Navigation bar */}
            <TabNavigation
                tabs={tabs}
                activeTabId={activeTabId}
                onSelectTab={onSelectTab}
                editMode={editMode}
                onRenameTab={onRenameTab}
                onToggleVisible={onToggleTabVisible}
                onDeleteTab={onDeleteTab}
                onReorderTabs={onReorderTabs}
            />
        </header>
    );
}

export default MockHeader;
