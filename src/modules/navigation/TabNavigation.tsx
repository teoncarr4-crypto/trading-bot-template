import { useRef, useEffect, useState, useCallback } from 'react';
import clsx from 'clsx';
import { ChevronLeft, ChevronRight, GripVertical, Eye, EyeOff, Trash2, Pencil } from 'lucide-react';
import { getIcon } from '@/modules/config';
import type { NavTabConfig } from '@/modules/config';

interface TabNavigationProps {
    tabs: NavTabConfig[];
    activeTabId: string;
    onSelectTab: (id: string) => void;
    editMode?: boolean;
    onRenameTab?: (id: string, label: string) => void;
    onToggleVisible?: (id: string) => void;
    onDeleteTab?: (id: string) => void;
    onReorderTabs?: (fromIndex: number, toIndex: number) => void;
}

export function TabNavigation({
    tabs,
    activeTabId,
    onSelectTab,
    editMode = false,
    onRenameTab,
    onToggleVisible,
    onDeleteTab,
    onReorderTabs,
}: TabNavigationProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(true);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editLabel, setEditLabel] = useState('');
    const [dragIndex, setDragIndex] = useState<number | null>(null);
    const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

    const visibleTabs = tabs.filter(t => t.visible || editMode);
    const sortedTabs = [...visibleTabs].sort((a, b) => a.order - b.order);

    const updateScrollState = useCallback(() => {
        const el = scrollRef.current;
        if (!el) return;
        setCanScrollLeft(el.scrollLeft > 2);
        setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
    }, []);

    useEffect(() => {
        updateScrollState();
        const el = scrollRef.current;
        if (!el) return;
        el.addEventListener('scroll', updateScrollState);
        window.addEventListener('resize', updateScrollState);
        return () => {
            el.removeEventListener('scroll', updateScrollState);
            window.removeEventListener('resize', updateScrollState);
        };
    }, [updateScrollState, sortedTabs.length]);

    const scrollBy = (dir: number) => {
        const el = scrollRef.current;
        if (!el) return;
        el.scrollBy({ left: dir * 200, behavior: 'smooth' });
    };

    const startEdit = (tab: NavTabConfig) => {
        setEditingId(tab.id);
        setEditLabel(tab.label);
    };

    const commitEdit = () => {
        if (editingId && onRenameTab && editLabel.trim()) {
            onRenameTab(editingId, editLabel.trim());
        }
        setEditingId(null);
        setEditLabel('');
    };

    const handleDragStart = (index: number) => {
        if (!editMode) return;
        setDragIndex(index);
    };

    const handleDragOver = (e: React.DragEvent, index: number) => {
        if (!editMode || dragIndex === null) return;
        e.preventDefault();
        setDragOverIndex(index);
    };

    const handleDrop = (index: number) => {
        if (!editMode || dragIndex === null || !onReorderTabs) {
            setDragIndex(null);
            setDragOverIndex(null);
            return;
        }
        if (dragIndex !== index) {
            onReorderTabs(dragIndex, index);
        }
        setDragIndex(null);
        setDragOverIndex(null);
    };

    return (
        <nav className='border-t border-slate-700/40 relative'>
            {canScrollLeft && !editMode && (
                <>
                    <div className='absolute left-0 top-0 bottom-0 w-10 bg-gradient-to-r from-slate-900 to-transparent z-10 pointer-events-none' />
                    <button
                        onClick={() => scrollBy(-1)}
                        className='absolute left-1 top-1/2 -translate-y-1/2 z-20 p-1 rounded-md bg-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-700 transition-colors'
                        aria-label='Scroll tabs left'
                    >
                        <ChevronLeft size={16} />
                    </button>
                </>
            )}

            <div
                ref={scrollRef}
                className={clsx(
                    'flex items-stretch gap-0.5 overflow-x-auto px-4 sm:px-6 lg:px-8',
                    editMode && 'flex-wrap py-2'
                )}
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                {sortedTabs.map((tab, index) => {
                    const Icon = getIcon(tab.icon);
                    const isActive = tab.id === activeTabId;
                    const isEditing = editingId === tab.id;
                    const isDragOver = dragOverIndex === index;
                    const isDragging = dragIndex === index;

                    return (
                        <div
                            key={tab.id}
                            draggable={editMode}
                            onDragStart={() => handleDragStart(index)}
                            onDragOver={(e) => handleDragOver(e, index)}
                            onDrop={() => handleDrop(index)}
                            onDragEnd={() => { setDragIndex(null); setDragOverIndex(null); }}
                            className={clsx(
                                'flex items-center relative group transition-all',
                                editMode && 'cursor-move',
                                isDragging && 'opacity-40',
                                isDragOver && 'ring-2 ring-cyan-400/50 rounded-lg',
                            )}
                        >
                            {editMode && (
                                <GripVertical size={14} className='text-slate-500 shrink-0 ml-1' />
                            )}
                            <button
                                onClick={() => {
                                    if (!editMode) onSelectTab(tab.id);
                                }}
                                className={clsx(
                                    'flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-all relative',
                                    isActive && !editMode
                                        ? 'text-cyan-400'
                                        : 'text-slate-400 hover:text-slate-200',
                                    !tab.visible && editMode && 'opacity-40',
                                )}
                            >
                                <Icon size={16} className={clsx('shrink-0', isActive && !editMode && 'scale-110')} />
                                {isEditing ? (
                                    <input
                                        autoFocus
                                        value={editLabel}
                                        onChange={(e) => setEditLabel(e.target.value)}
                                        onBlur={commitEdit}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') commitEdit();
                                            if (e.key === 'Escape') { setEditingId(null); setEditLabel(''); }
                                        }}
                                        className='bg-slate-800 text-slate-100 px-1 py-0 rounded text-sm border border-cyan-500/40 outline-none w-28'
                                    />
                                ) : (
                                    <span>{tab.label}</span>
                                )}
                                {isActive && !editMode && (
                                    <span className='absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500' />
                                )}
                                {!isActive && !editMode && (
                                    <span className='absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-transparent group-hover:bg-slate-600/40 transition-colors' />
                                )}
                            </button>

                            {editMode && !isEditing && (
                                <div className='flex items-center gap-0.5 mr-1 opacity-0 group-hover:opacity-100 transition-opacity'>
                                    <button
                                        onClick={() => startEdit(tab)}
                                        className='p-1 rounded text-slate-500 hover:text-cyan-400 hover:bg-slate-800'
                                        title='Rename'
                                    >
                                        <Pencil size={12} />
                                    </button>
                                    <button
                                        onClick={() => onToggleVisible?.(tab.id)}
                                        className='p-1 rounded text-slate-500 hover:text-cyan-400 hover:bg-slate-800'
                                        title={tab.visible ? 'Hide' : 'Show'}
                                    >
                                        {tab.visible ? <Eye size={12} /> : <EyeOff size={12} />}
                                    </button>
                                    <button
                                        onClick={() => onDeleteTab?.(tab.id)}
                                        className='p-1 rounded text-slate-500 hover:text-red-400 hover:bg-slate-800'
                                        title='Delete'
                                        disabled={tab.isDefault}
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {canScrollRight && !editMode && (
                <>
                    <div className='absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-slate-900 to-transparent z-10 pointer-events-none' />
                    <button
                        onClick={() => scrollBy(1)}
                        className='absolute right-1 top-1/2 -translate-y-1/2 z-20 p-1 rounded-md bg-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-700 transition-colors'
                        aria-label='Scroll tabs right'
                    >
                        <ChevronRight size={16} />
                    </button>
                </>
            )}
        </nav>
    );
}

export default TabNavigation;
