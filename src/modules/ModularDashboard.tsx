import { useState, useCallback, ReactNode } from 'react';
import clsx from 'clsx';
import {
    Activity, BarChart3, Settings2, Wallet, Zap, TrendingUp, TrendingDown,
    Clock, Circle, AlertCircle, ChevronRight,
} from 'lucide-react';
import { RSIStrategy, MovingAverageCrossoverStrategy, BollingerReversionStrategy } from '@/engine/strategies';
import { useTradingStrategy } from '@/engine/core/useTradingStrategy';
import type { ITradingStrategy, StrategyParams } from '@/engine/types/strategy';
import { PositionsDrawer, StrategyParamsDrawer, TelemetryDrawer } from '@/modules/panels';
import type { Position } from '@/modules/panels';


const availableStrategies: ITradingStrategy[] = [
    new RSIStrategy(),
    new MovingAverageCrossoverStrategy(),
    new BollingerReversionStrategy(),
];

function TickSparkline({ ticks }: { ticks: Array<{ quote: number }> }) {
    if (ticks.length < 2) {
        return (
            <div className='h-16 flex items-center justify-center text-xs text-surface-400'>
                Collecting tick data...
            </div>
        );
    }

    const quotes = ticks.slice(-60).map(t => t.quote);
    const min = Math.min(...quotes);
    const max = Math.max(...quotes);
    const range = max - min || 1;
    const width = 100;
    const height = 40;
    const step = width / (quotes.length - 1);

    const points = quotes
        .map((q, i) => `${(i * step).toFixed(2)},${(height - ((q - min) / range) * height).toFixed(2)}`)
        .join(' ');

    const lastQuote = quotes[quotes.length - 1];
    const firstQuote = quotes[0];
    const isUp = lastQuote >= firstQuote;
    const strokeColor = isUp ? 'var(--color-signal-buy, #22c55e)' : 'var(--color-signal-sell, #ef4444)';

    return (
        <div className='relative'>
            <svg viewBox={`0 0 ${width} ${height}`} className='w-full h-16' preserveAspectRatio='none'>
                <polyline
                    fill='none'
                    stroke={strokeColor}
                    strokeWidth='1.5'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    points={points}
                />
            </svg>
            <div className='flex items-center justify-between mt-1 text-xs text-surface-400 font-mono'>
                <span>Low: {min.toFixed(2)}</span>
                <span>High: {max.toFixed(2)}</span>
                <span className={isUp ? 'text-signal-buy' : 'text-signal-sell'}>
                    {isUp ? '↑' : '↓'} {Math.abs(lastQuote - firstQuote).toFixed(2)}
                </span>
            </div>
        </div>
    );
}

function StrategyCard({
    strategy,
    isSelected,
    onSelect,
}: {
    strategy: ITradingStrategy;
    isSelected: boolean;
    onSelect: () => void;
}) {
    return (
        <button
            onClick={onSelect}
            className={clsx(
                'text-left p-4 rounded-xl border transition-all',
                isSelected
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 ring-2 ring-brand-500/30'
                    : 'border-surface-200 dark:border-surface-700 hover:border-brand-300 dark:hover:border-brand-700 bg-surface-0 dark:bg-surface-800'
            )}
        >
            <div className='flex items-start justify-between'>
                <div>
                    <h3 className='text-sm font-semibold text-surface-800 dark:text-surface-100'>{strategy.name}</h3>
                    <p className='text-xs text-surface-500 dark:text-surface-400 mt-1'>{strategy.description}</p>
                </div>
                <span className='text-xs text-surface-400'>v{strategy.version}</span>
            </div>
            <div className='flex items-center gap-1 mt-3'>
                {strategy.paramSchema.map(p => (
                    <span key={p.key} className='text-xs px-2 py-0.5 rounded bg-surface-100 dark:bg-surface-700 text-surface-500 dark:text-surface-300'>
                        {p.label}: {p.default}
                    </span>
                ))}
            </div>
        </button>
    );
}

function StatCard({ icon, label, value, accent }: { icon: ReactNode; label: string; value: string; accent: string }) {
    return (
        <div className='flex items-center gap-3 p-4 rounded-xl bg-surface-0 dark:bg-surface-800 border border-surface-200 dark:border-surface-700'>
            <div className={clsx('p-2 rounded-lg', accent)}>{icon}</div>
            <div>
                <div className='text-xs text-surface-500 dark:text-surface-400'>{label}</div>
                <div className='text-lg font-semibold text-surface-800 dark:text-surface-100'>{value}</div>
            </div>
        </div>
    );
}

function StatusIndicator({ status }: { status: string }) {
    const dotClass = clsx(
        'w-2 h-2 rounded-full',
        status === 'running' && 'bg-signal-buy animate-pulse',
        status === 'paused' && 'bg-yellow-500',
        status === 'error' && 'bg-signal-sell',
        (status === 'idle' || status === 'stopped') && 'bg-surface-400',
    );
    return (
        <div className='flex items-center gap-2'>
            <span className={dotClass} />
            <span className='text-xs font-medium text-surface-600 dark:text-surface-300 uppercase'>{status}</span>
        </div>
    );
}

export function ModularDashboard() {
    const [selectedStrategyIndex, setSelectedStrategyIndex] = useState(0);
    const [strategyParams, setStrategyParams] = useState<StrategyParams>({});
    const [positionsOpen, setPositionsOpen] = useState(false);
    const [paramsOpen, setParamsOpen] = useState(false);
    const [telemetryOpen, setTelemetryOpen] = useState(false);

    const selectedStrategy = availableStrategies[selectedStrategyIndex];

    const { state, params, ticks, start, stop, pause, reset } = useTradingStrategy({
        strategy: selectedStrategy,
        symbol: 'R_100',
        params: strategyParams,
        mockTicks: true,
        mockTickInterval: 800,
        mockTickVolatility: 8,
    });

    const handleParamsChange = useCallback((next: StrategyParams) => {
        setStrategyParams(next);
    }, []);

    return (
        <div className='min-h-screen bg-surface-50 dark:bg-surface-900'>
            <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6'>
                <div className='flex items-center justify-between mb-6'>
                    <div>
                        <h1 className='text-xl font-bold text-surface-800 dark:text-surface-100'>Strategy Dashboard</h1>
                        <p className='text-sm text-surface-500 dark:text-surface-400 mt-0.5'>
                            Select, configure, and monitor algorithmic trading strategies
                        </p>
                    </div>
                    <StatusIndicator status={state.status} />
                </div>

                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6'>
                    <StatCard
                        icon={<Zap size={20} className='text-brand-600' />}
                        label='Strategy'
                        value={selectedStrategy.name}
                        accent='bg-brand-50 dark:bg-brand-900/30'
                    />
                    <StatCard
                        icon={<Activity size={20} className='text-green-600' />}
                        label='Signals'
                        value={String(state.signals.length)}
                        accent='bg-green-50 dark:bg-green-900/30'
                    />
                    <StatCard
                        icon={<TrendingUp size={20} className='text-blue-600' />}
                        label='Live Price'
                        value={ticks.length > 0 ? ticks[ticks.length - 1].quote.toFixed(2) : '—'}
                        accent='bg-blue-50 dark:bg-blue-900/30'
                    />
                    <StatCard
                        icon={<Clock size={20} className='text-purple-600' />}
                        label='Ticks Received'
                        value={String(ticks.length)}
                        accent='bg-purple-50 dark:bg-purple-900/30'
                    />
                </div>

                <div className='rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-0 dark:bg-surface-800 p-5 mb-6'>
                    <div className='flex items-center justify-between mb-3'>
                        <h2 className='text-sm font-semibold text-surface-700 dark:text-surface-200'>Mock Tick Stream · R_100</h2>
                        <span className='text-xs text-surface-400 font-mono'>
                            {ticks.length > 0 ? `Latest: ${ticks[ticks.length - 1].quote.toFixed(2)}` : 'Waiting...'}
                        </span>
                    </div>
                    <TickSparkline ticks={ticks} />
                </div>

                <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
                    <div className='lg:col-span-2 space-y-6'>
                        <div>
                            <h2 className='text-sm font-semibold text-surface-700 dark:text-surface-200 mb-3'>
                                Available Strategies
                            </h2>
                            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                                {availableStrategies.map((s, i) => (
                                    <StrategyCard
                                        key={s.name}
                                        strategy={s}
                                        isSelected={i === selectedStrategyIndex}
                                        onSelect={() => {
                                            setSelectedStrategyIndex(i);
                                            setStrategyParams({});
                                        }}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className='rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-0 dark:bg-surface-800 p-5'>
                            <div className='flex items-center justify-between mb-4'>
                                <h2 className='text-sm font-semibold text-surface-700 dark:text-surface-200'>
                                    Live Indicators
                                </h2>
                                <BarChart3 size={18} className='text-surface-400' />
                            </div>
                            {Object.keys(state.indicators).length === 0 ? (
                                <div className='flex flex-col items-center justify-center py-12 text-surface-400'>
                                    <Circle size={32} className='mb-2 opacity-40' />
                                    <p className='text-sm'>Start a strategy to see live indicators</p>
                                </div>
                            ) : (
                                <div className='grid grid-cols-2 sm:grid-cols-3 gap-3'>
                                    {Object.entries(state.indicators).map(([key, value]: [string, number]) => (
                                        <div key={key} className='p-3 rounded-lg bg-surface-50 dark:bg-surface-900/50'>
                                            <div className='text-xs text-surface-500 dark:text-surface-400'>{key}</div>
                                            <div className='text-lg font-mono font-semibold text-surface-800 dark:text-surface-100 mt-1'>
                                                {value.toFixed(2)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {state.logs.length > 0 && (
                            <div className='rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-0 dark:bg-surface-800 p-5'>
                                <div className='flex items-center justify-between mb-3'>
                                    <h2 className='text-sm font-semibold text-surface-700 dark:text-surface-200'>Recent Activity</h2>
                                    <button
                                        onClick={() => setTelemetryOpen(true)}
                                        className='flex items-center gap-1 text-xs text-brand-600 hover:text-brand-700'
                                    >
                                        View all <ChevronRight size={14} />
                                    </button>
                                </div>
                                <div className='space-y-1.5 max-h-[180px] overflow-y-auto'>
                                    {state.logs.slice(-5).reverse().map((log, i) => (
                                        <div key={i} className='flex items-center gap-2 text-xs'>
                                            <span className='text-surface-300 dark:text-surface-600 font-mono'>
                                                {new Date(log.timestamp).toLocaleTimeString()}
                                            </span>
                                            <span className={clsx(
                                                'font-medium',
                                                log.level === 'error' ? 'text-signal-sell' :
                                                log.level === 'warn' ? 'text-yellow-600 dark:text-yellow-400' :
                                                log.level === 'signal' ? 'text-brand-600 dark:text-brand-400' :
                                                'text-surface-500'
                                            )}>
                                                {log.message}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className='space-y-4'>
                        <div className='rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-0 dark:bg-surface-800 p-5'>
                            <h2 className='text-sm font-semibold text-surface-700 dark:text-surface-200 mb-3'>
                                Quick Actions
                            </h2>
                            <div className='space-y-2'>
                                <button
                                    onClick={() => setParamsOpen(true)}
                                    className='w-full flex items-center justify-between p-3 rounded-lg bg-surface-50 dark:bg-surface-900/50 hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors'
                                >
                                    <span className='flex items-center gap-2 text-sm text-surface-700 dark:text-surface-200'>
                                        <Settings2 size={18} /> Configure Strategy
                                    </span>
                                    <ChevronRight size={16} className='text-surface-400' />
                                </button>
                                <button
                                    onClick={() => setPositionsOpen(true)}
                                    className='w-full flex items-center justify-between p-3 rounded-lg bg-surface-50 dark:bg-surface-900/50 hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors'
                                >
                                    <span className='flex items-center gap-2 text-sm text-surface-700 dark:text-surface-200'>
                                        <Wallet size={18} /> Positions
                                    </span>
                                    <ChevronRight size={16} className='text-surface-400' />
                                </button>
                                <button
                                    onClick={() => setTelemetryOpen(true)}
                                    className='w-full flex items-center justify-between p-3 rounded-lg bg-surface-50 dark:bg-surface-900/50 hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors'
                                >
                                    <span className='flex items-center gap-2 text-sm text-surface-700 dark:text-surface-200'>
                                        <Activity size={18} /> Telemetry
                                    </span>
                                    <ChevronRight size={16} className='text-surface-400' />
                                </button>
                            </div>
                        </div>

                        {state.status === 'error' && (
                            <div className='flex items-start gap-2 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'>
                                <AlertCircle size={18} className='text-signal-sell shrink-0 mt-0.5' />
                                <div>
                                    <p className='text-sm font-medium text-red-700 dark:text-red-300'>Strategy Error</p>
                                    <p className='text-xs text-red-600 dark:text-red-400 mt-1'>
                                        Check telemetry logs for details.
                                    </p>
                                </div>
                            </div>
                        )}

                        {state.signals.length > 0 && (
                            <div className='rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-0 dark:bg-surface-800 p-5'>
                                <h2 className='text-sm font-semibold text-surface-700 dark:text-surface-200 mb-3'>
                                    Latest Signal
                                </h2>
                                {(() => {
                                    const last = state.signals[state.signals.length - 1];
                                    const isCall = last.direction === 'CALL';
                                    return (
                                        <div className='flex items-center gap-3'>
                                            {isCall ? (
                                                <TrendingUp size={28} className='text-signal-buy' />
                                            ) : (
                                                <TrendingDown size={28} className='text-signal-sell' />
                                            )}
                                            <div>
                                                <div className='text-sm font-semibold text-surface-800 dark:text-surface-100'>
                                                    {last.direction} {last.symbol}
                                                </div>
                                                <div className='text-xs text-surface-500 dark:text-surface-400'>
                                                    @ {last.price.toFixed(2)} · {(last.confidence * 100).toFixed(0)}% confidence
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })()}
                            </div>
                        )}
                    </div>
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

export default ModularDashboard;
