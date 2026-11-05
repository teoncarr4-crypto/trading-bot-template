import { useState, useCallback, useMemo, ReactNode } from 'react';
import clsx from 'clsx';
import {
    Activity, BarChart3, Settings2, Wallet, Zap, TrendingUp, TrendingDown,
    Clock, Circle, AlertCircle, ChevronRight, GripVertical, Eye, EyeOff,
    Trash2, Pencil,
} from 'lucide-react';
import { RSIStrategy, MovingAverageCrossoverStrategy, BollingerReversionStrategy } from '@/engine/strategies';
import { useTradingStrategy } from '@/engine/core/useTradingStrategy';
import type { ITradingStrategy, StrategyParams } from '@/engine/types/strategy';
import { PositionsDrawer, StrategyParamsDrawer, TelemetryDrawer } from '@/modules/panels';
import type { Position } from '@/modules/panels';
import type { DashboardBlockConfig, BlockType } from '@/modules/config';

const availableStrategies: ITradingStrategy[] = [
    new RSIStrategy(),
    new MovingAverageCrossoverStrategy(),
    new BollingerReversionStrategy(),
];

// ── Reusable block shell ──────────────────────────────────────

interface BlockShellProps {
    title: string;
    colSpan: 1 | 2 | 3;
    visible: boolean;
    editMode: boolean;
    onRename?: (title: string) => void;
    onToggleVisible?: () => void;
    onRemove?: () => void;
    onResize?: (span: 1 | 2 | 3) => void;
    draggable?: boolean;
    onDragStart?: () => void;
    onDragOver?: (e: React.DragEvent) => void;
    onDrop?: () => void;
    isDragging?: boolean;
    isDragOver?: boolean;
    children: ReactNode;
}

function BlockShell({
    title, colSpan, visible, editMode,
    onRename, onToggleVisible, onRemove, onResize,
    draggable, onDragStart, onDragOver, onDrop,
    isDragging, isDragOver,
    children,
}: BlockShellProps) {
    const [editingTitle, setEditingTitle] = useState(false);
    const [titleDraft, setTitleDraft] = useState(title);

    const colClass = colSpan === 3 ? 'lg:col-span-3' : colSpan === 2 ? 'lg:col-span-2' : 'lg:col-span-1';

    if (!visible && !editMode) return null;

    return (
        <div
            className={clsx(
                'rounded-xl border bg-slate-800/60 border-slate-700/60 p-5 transition-all',
                colClass,
                editMode && !visible && 'opacity-40 border-dashed',
                editMode && 'cursor-move',
                isDragging && 'opacity-40',
                isDragOver && 'ring-2 ring-cyan-400/50',
            )}
            draggable={editMode && draggable}
            onDragStart={onDragStart}
            onDragOver={onDragOver}
            onDrop={onDrop}
        >
            <div className='flex items-center justify-between mb-3'>
                <div className='flex items-center gap-2'>
                    {editMode && <GripVertical size={14} className='text-slate-500' />}
                    {editingTitle && editMode ? (
                        <input
                            autoFocus
                            value={titleDraft}
                            onChange={(e) => setTitleDraft(e.target.value)}
                            onBlur={() => { setEditingTitle(false); if (titleDraft.trim()) onRename?.(titleDraft.trim()); }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') { setEditingTitle(false); if (titleDraft.trim()) onRename?.(titleDraft.trim()); }
                                if (e.key === 'Escape') { setEditingTitle(false); setTitleDraft(title); }
                            }}
                            className='bg-slate-900 text-slate-100 px-2 py-0.5 rounded text-sm border border-cyan-500/40 outline-none w-40'
                        />
                    ) : (
                        <h3 className='text-sm font-semibold text-slate-200' onDoubleClick={() => editMode && setEditingTitle(true)}>
                            {title}
                        </h3>
                    )}
                </div>
                {editMode && (
                    <div className='flex items-center gap-1'>
                        <button onClick={() => setEditingTitle(true)} className='p-1 rounded text-slate-500 hover:text-cyan-400 hover:bg-slate-700' title='Rename'>
                            <Pencil size={12} />
                        </button>
                        {onResize && (
                            <select
                                value={colSpan}
                                onChange={(e) => onResize(Number(e.target.value) as 1 | 2 | 3)}
                                className='text-xs bg-slate-900 text-slate-300 border border-slate-700 rounded px-1 py-0.5'
                                title='Width'
                            >
                                <option value={1}>1col</option>
                                <option value={2}>2col</option>
                                <option value={3}>3col</option>
                            </select>
                        )}
                        <button onClick={onToggleVisible} className='p-1 rounded text-slate-500 hover:text-cyan-400 hover:bg-slate-700' title={visible ? 'Hide' : 'Show'}>
                            {visible ? <Eye size={12} /> : <EyeOff size={12} />}
                        </button>
                        <button onClick={onRemove} className='p-1 rounded text-slate-500 hover:text-red-400 hover:bg-slate-700' title='Remove'>
                            <Trash2 size={12} />
                        </button>
                    </div>
                )}
            </div>
            {children}
        </div>
    );
}

// ── Individual block renderers ────────────────────────────────

function TickSparkline({ ticks }: { ticks: Array<{ quote: number }> }) {
    if (ticks.length < 2) {
        return <div className='h-16 flex items-center justify-center text-xs text-slate-500'>Collecting tick data...</div>;
    }
    const quotes = ticks.slice(-60).map(t => t.quote);
    const min = Math.min(...quotes);
    const max = Math.max(...quotes);
    const range = max - min || 1;
    const width = 100, height = 40, step = width / (quotes.length - 1);
    const points = quotes.map((q, i) => `${(i * step).toFixed(2)},${(height - ((q - min) / range) * height).toFixed(2)}`).join(' ');
    const lastQuote = quotes[quotes.length - 1];
    const firstQuote = quotes[0];
    const isUp = lastQuote >= firstQuote;
    const strokeColor = isUp ? '#22c55e' : '#ef4444';

    return (
        <div className='relative'>
            <svg viewBox={`0 0 ${width} ${height}`} className='w-full h-16' preserveAspectRatio='none'>
                <polyline fill='none' stroke={strokeColor} strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' points={points} />
            </svg>
            <div className='flex items-center justify-between mt-1 text-xs text-slate-500 font-mono'>
                <span>Low: {min.toFixed(2)}</span>
                <span>High: {max.toFixed(2)}</span>
                <span className={isUp ? 'text-emerald-400' : 'text-red-400'}>
                    {isUp ? '↑' : '↓'} {Math.abs(lastQuote - firstQuote).toFixed(2)}
                </span>
            </div>
        </div>
    );
}

function StatCards({ strategy, signals, ticks }: { strategy: ITradingStrategy; signals: number; ticks: number }) {
    return (
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
            {[
                { icon: <Zap size={18} className='text-cyan-400' />, label: 'Strategy', value: strategy.name, accent: 'bg-cyan-500/10' },
                { icon: <Activity size={18} className='text-emerald-400' />, label: 'Signals', value: String(signals), accent: 'bg-emerald-500/10' },
                { icon: <TrendingUp size={18} className='text-blue-400' />, label: 'Live Price', value: ticks > 0 ? 'Active' : '—', accent: 'bg-blue-500/10' },
                { icon: <Clock size={18} className='text-purple-400' />, label: 'Ticks', value: String(ticks), accent: 'bg-purple-500/10' },
            ].map((s, i) => (
                <div key={i} className='flex items-center gap-3 p-3 rounded-lg bg-slate-900/40 border border-slate-700/40'>
                    <div className={clsx('p-2 rounded-lg', s.accent)}>{s.icon}</div>
                    <div>
                        <div className='text-xs text-slate-500'>{s.label}</div>
                        <div className='text-sm font-semibold text-slate-200'>{s.value}</div>
                    </div>
                </div>
            ))}
        </div>
    );
}

function StrategyList({ strategies, selectedIndex, onSelect }: {
    strategies: ITradingStrategy[];
    selectedIndex: number;
    onSelect: (i: number) => void;
}) {
    return (
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-2'>
            {strategies.map((s, i) => (
                <button
                    key={s.name}
                    onClick={() => onSelect(i)}
                    className={clsx(
                        'text-left p-3 rounded-lg border transition-all',
                        i === selectedIndex
                            ? 'border-cyan-500/50 bg-cyan-500/5 ring-1 ring-cyan-500/20'
                            : 'border-slate-700/50 hover:border-cyan-500/30 bg-slate-900/40'
                    )}
                >
                    <div className='flex items-start justify-between'>
                        <div>
                            <h4 className='text-sm font-medium text-slate-200'>{s.name}</h4>
                            <p className='text-xs text-slate-500 mt-0.5'>{s.description}</p>
                        </div>
                        <span className='text-xs text-slate-600'>v{s.version}</span>
                    </div>
                </button>
            ))}
        </div>
    );
}

function QuickActions({ onParams, onPositions, onTelemetry }: {
    onParams: () => void; onPositions: () => void; onTelemetry: () => void;
}) {
    const items = [
        { icon: <Settings2 size={16} />, label: 'Configure', onClick: onParams },
        { icon: <Wallet size={16} />, label: 'Positions', onClick: onPositions },
        { icon: <Activity size={16} />, label: 'Telemetry', onClick: onTelemetry },
    ];
    return (
        <div className='space-y-1.5'>
            {items.map((item, i) => (
                <button
                    key={i}
                    onClick={item.onClick}
                    className='w-full flex items-center justify-between p-2.5 rounded-lg bg-slate-900/40 hover:bg-slate-700/40 transition-colors'
                >
                    <span className='flex items-center gap-2 text-sm text-slate-300'>
                        {item.icon} {item.label}
                    </span>
                    <ChevronRight size={14} className='text-slate-600' />
                </button>
            ))}
        </div>
    );
}

function LiveIndicators({ indicators }: { indicators: Record<string, number> }) {
    if (Object.keys(indicators).length === 0) {
        return (
            <div className='flex flex-col items-center justify-center py-8 text-slate-600'>
                <Circle size={28} className='mb-2 opacity-40' />
                <p className='text-sm'>Start a strategy to see indicators</p>
            </div>
        );
    }
    return (
        <div className='grid grid-cols-2 sm:grid-cols-3 gap-2'>
            {Object.entries(indicators).map(([key, value]) => (
                <div key={key} className='p-2.5 rounded-lg bg-slate-900/40'>
                    <div className='text-xs text-slate-500'>{key}</div>
                    <div className='text-base font-mono font-semibold text-slate-200 mt-0.5'>{value.toFixed(2)}</div>
                </div>
            ))}
        </div>
    );
}

function LatestSignal({ signals }: { signals: Array<{ direction: string; symbol: string; price: number; confidence: number }> }) {
    if (signals.length === 0) return <div className='text-sm text-slate-600 py-4 text-center'>No signals yet</div>;
    const last = signals[signals.length - 1];
    const isCall = last.direction === 'CALL';
    return (
        <div className='flex items-center gap-3'>
            {isCall ? <TrendingUp size={24} className='text-emerald-400' /> : <TrendingDown size={24} className='text-red-400' />}
            <div>
                <div className='text-sm font-medium text-slate-200'>{last.direction} {last.symbol}</div>
                <div className='text-xs text-slate-500'>@ {last.price.toFixed(2)} · {(last.confidence * 100).toFixed(0)}% confidence</div>
            </div>
        </div>
    );
}

function RecentActivity({ logs, onViewAll }: {
    logs: Array<{ timestamp: number; level: string; message: string }>;
    onViewAll: () => void;
}) {
    if (logs.length === 0) return null;
    return (
        <div>
            <div className='flex items-center justify-between mb-2'>
                <button onClick={onViewAll} className='flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300'>
                    View all <ChevronRight size={12} />
                </button>
            </div>
            <div className='space-y-1 max-h-[140px] overflow-y-auto'>
                {logs.slice(-5).reverse().map((log, i) => (
                    <div key={i} className='flex items-center gap-2 text-xs'>
                        <span className='text-slate-600 font-mono'>{new Date(log.timestamp).toLocaleTimeString()}</span>
                        <span className={clsx(
                            'font-medium',
                            log.level === 'error' ? 'text-red-400' :
                            log.level === 'warn' ? 'text-yellow-400' :
                            log.level === 'signal' ? 'text-cyan-400' : 'text-slate-500'
                        )}>{log.message}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function ErrorBanner() {
    return (
        <div className='flex items-start gap-2'>
            <AlertCircle size={16} className='text-red-400 shrink-0 mt-0.5' />
            <div>
                <p className='text-sm font-medium text-red-300'>Strategy Error</p>
                <p className='text-xs text-red-400/70 mt-0.5'>Check telemetry logs for details.</p>
            </div>
        </div>
    );
}

function CustomBlock() {
    return (
        <div className='flex flex-col items-center justify-center py-8 text-slate-600'>
            <BarChart3 size={28} className='mb-2 opacity-40' />
            <p className='text-sm'>Custom block — add your content</p>
        </div>
    );
}

// ── Block renderer ────────────────────────────────────────────

function renderBlock(
    type: BlockType,
    ctx: {
        strategy: ITradingStrategy;
        signals: ReturnType<typeof useTradingStrategy>['state']['signals'];
        ticks: ReturnType<typeof useTradingStrategy>['ticks'];
        indicators: Record<string, number>;
        logs: ReturnType<typeof useTradingStrategy>['state']['logs'];
        status: string;
        onParams: () => void;
        onPositions: () => void;
        onTelemetry: () => void;
    }
): ReactNode {
    switch (type) {
        case 'stat-cards':      return <StatCards strategy={ctx.strategy} signals={ctx.signals.length} ticks={ctx.ticks.length} />;
        case 'tick-chart':      return <TickSparkline ticks={ctx.ticks} />;
        case 'strategy-list':   return <StrategyList strategies={availableStrategies} selectedIndex={0} onSelect={() => {}} />;
        case 'quick-actions':   return <QuickActions onParams={ctx.onParams} onPositions={ctx.onPositions} onTelemetry={ctx.onTelemetry} />;
        case 'live-indicators': return <LiveIndicators indicators={ctx.indicators} />;
        case 'latest-signal':   return <LatestSignal signals={ctx.signals} />;
        case 'recent-activity': return <RecentActivity logs={ctx.logs} onViewAll={ctx.onTelemetry} />;
        case 'error-banner':    return ctx.status === 'error' ? <ErrorBanner /> : null;
        case 'custom':          return <CustomBlock />;
        default:                return null;
    }
}

// ── Main dashboard workspace ──────────────────────────────────

interface DashboardWorkspaceProps {
    blocks: DashboardBlockConfig[];
    editMode: boolean;
    onRenameBlock: (id: string, title: string) => void;
    onToggleBlockVisible: (id: string) => void;
    onRemoveBlock: (id: string) => void;
    onResizeBlock: (id: string, span: 1 | 2 | 3) => void;
    onReorderBlocks: (fromIndex: number, toIndex: number) => void;
    onAddBlock: () => void;
}

export function DashboardWorkspace({
    blocks, editMode,
    onRenameBlock, onToggleBlockVisible, onRemoveBlock, onResizeBlock, onReorderBlocks, onAddBlock,
}: DashboardWorkspaceProps) {
    const [selectedStrategyIndex, setSelectedStrategyIndex] = useState(0);
    const [strategyParams, setStrategyParams] = useState<StrategyParams>({});
    const [positionsOpen, setPositionsOpen] = useState(false);
    const [paramsOpen, setParamsOpen] = useState(false);
    const [telemetryOpen, setTelemetryOpen] = useState(false);
    const [dragIndex, setDragIndex] = useState<number | null>(null);
    const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

    const selectedStrategy = availableStrategies[selectedStrategyIndex];

    const { state, params, ticks, start, stop, pause, reset } = useTradingStrategy({
        strategy: selectedStrategy,
        symbol: 'R_100',
        params: strategyParams,
        mockTicks: true,
        mockTickInterval: 800,
        mockTickVolatility: 8,
    });

    const handleParamsChange = useCallback((next: StrategyParams) => setStrategyParams(next), []);

    const sortedBlocks = useMemo(() => [...blocks].sort((a, b) => a.order - b.order), [blocks]);

    const ctx = {
        strategy: selectedStrategy,
        signals: state.signals,
        ticks,
        indicators: state.indicators,
        logs: state.logs,
        status: state.status,
        onParams: () => setParamsOpen(true),
        onPositions: () => setPositionsOpen(true),
        onTelemetry: () => setTelemetryOpen(true),
    };

    return (
        <div className='min-h-screen bg-slate-950'>
            <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6'>
                {editMode && (
                    <div className='mb-4 p-3 rounded-lg bg-cyan-500/5 border border-cyan-500/20 flex items-center justify-between'>
                        <span className='text-sm text-cyan-300'>Edit mode — drag to reorder, double-click titles to rename, resize via the dropdown</span>
                        <button
                            onClick={onAddBlock}
                            className='flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 text-sm font-medium hover:bg-cyan-500/20 transition-colors border border-cyan-500/20'
                        >
                            + Add Block
                        </button>
                    </div>
                )}

                <div className='grid grid-cols-1 lg:grid-cols-3 gap-4'>
                    {sortedBlocks.map((block, index) => (
                        <BlockShell
                            key={block.id}
                            title={block.title}
                            colSpan={block.colSpan}
                            visible={block.visible}
                            editMode={editMode}
                            onRename={(title) => onRenameBlock(block.id, title)}
                            onToggleVisible={() => onToggleBlockVisible(block.id)}
                            onRemove={() => onRemoveBlock(block.id)}
                            onResize={(span) => onResizeBlock(block.id, span)}
                            draggable
                            onDragStart={() => editMode && setDragIndex(index)}
                            onDragOver={(e) => {
                                if (!editMode || dragIndex === null) return;
                                e.preventDefault();
                                setDragOverIndex(index);
                            }}
                            onDrop={() => {
                                if (editMode && dragIndex !== null && dragIndex !== index) onReorderBlocks(dragIndex, index);
                                setDragIndex(null);
                                setDragOverIndex(null);
                            }}
                            isDragging={dragIndex === index}
                            isDragOver={dragOverIndex === index}
                        >
                            {renderBlock(block.type, ctx)}
                        </BlockShell>
                    ))}
                </div>
            </div>

            <StrategyParamsDrawer
                isOpen={paramsOpen}
                onClose={() => setParamsOpen(false)}
                strategy={selectedStrategy}
                params={params}
                onParamsChange={handleParamsChange}
                status={state.status}
                onStart={start}
                onStop={stop}
                onPause={pause}
                onReset={reset}
            />
            <PositionsDrawer
                isOpen={positionsOpen}
                onClose={() => setPositionsOpen(false)}
                positions={[] as Position[]}
            />
            <TelemetryDrawer
                isOpen={telemetryOpen}
                onClose={() => setTelemetryOpen(false)}
                signals={state.signals}
                logs={state.logs}
                indicators={state.indicators}
            />
        </div>
    );
}

export default DashboardWorkspace;
