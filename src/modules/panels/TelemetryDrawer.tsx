import { Activity, ArrowUpCircle, ArrowDownCircle, MinusCircle } from 'lucide-react';
import clsx from 'clsx';
import { Drawer } from './Drawer';
import type { TradingSignal, StrategyExecutionLog } from '@/engine/types/strategy';

export interface TelemetryDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    signals: TradingSignal[];
    logs: StrategyExecutionLog[];
    indicators: Record<string, number>;
}

function SignalEntry({ signal }: { signal: TradingSignal }) {
    const time = new Date(signal.timestamp).toLocaleTimeString();
    const isCall = signal.direction === 'CALL';
    const isPut = signal.direction === 'PUT';
    const Icon = isCall ? ArrowUpCircle : isPut ? ArrowDownCircle : MinusCircle;
    const color = isCall ? 'text-signal-buy' : isPut ? 'text-signal-sell' : 'text-signal-neutral';

    return (
        <div className='flex items-start gap-2 px-5 py-2.5 border-b border-surface-100 dark:border-surface-800'>
            <Icon size={16} className={clsx('mt-0.5 shrink-0', color)} />
            <div className='flex-1 min-w-0'>
                <div className='flex items-center justify-between'>
                    <span className='text-xs font-medium text-surface-700 dark:text-surface-200'>
                        {signal.symbol} · {signal.direction}
                    </span>
                    <span className='text-xs text-surface-400'>{time}</span>
                </div>
                <p className='text-xs text-surface-500 dark:text-surface-400 mt-0.5 truncate'>{signal.reason}</p>
                <div className='flex items-center gap-3 mt-1 text-xs text-surface-400'>
                    <span>@ {signal.price.toFixed(2)}</span>
                    <span>conf: {(signal.confidence * 100).toFixed(0)}%</span>
                </div>
            </div>
        </div>
    );
}

function LogEntry({ log }: { log: StrategyExecutionLog }) {
    const time = new Date(log.timestamp).toLocaleTimeString();
    const colors: Record<string, string> = {
        info: 'text-surface-400',
        warn: 'text-yellow-600 dark:text-yellow-400',
        error: 'text-red-600 dark:text-red-400',
        signal: 'text-brand-600 dark:text-brand-400',
    };
    return (
        <div className='flex gap-2 px-5 py-1.5 text-xs font-mono'>
            <span className='text-surface-300 dark:text-surface-600 shrink-0'>{time}</span>
            <span className={clsx('shrink-0 uppercase', colors[log.level])}>[{log.level}]</span>
            <span className='text-surface-600 dark:text-surface-300'>{log.message}</span>
        </div>
    );
}

export function TelemetryDrawer({ isOpen, onClose, signals, logs, indicators }: TelemetryDrawerProps) {
    return (
        <Drawer
            isOpen={isOpen}
            onClose={onClose}
            title='Strategy Telemetry'
            icon={<Activity size={18} className='text-brand-600' />}
            width='w-[400px]'
        >
            {Object.keys(indicators).length > 0 && (
                <div className='px-5 py-3 border-b border-surface-200 dark:border-surface-700'>
                    <h4 className='text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase mb-2'>Indicators</h4>
                    <div className='grid grid-cols-2 gap-2'>
                        {Object.entries(indicators).map(([key, value]) => (
                            <div key={key} className='flex items-center justify-between bg-surface-50 dark:bg-surface-800 rounded-lg px-3 py-1.5'>
                                <span className='text-xs text-surface-500 dark:text-surface-400'>{key}</span>
                                <span className='text-xs font-mono font-medium text-surface-800 dark:text-surface-100'>
                                    {value.toFixed(2)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className='px-5 py-2 border-b border-surface-200 dark:border-surface-700'>
                <h4 className='text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase'>Signals ({signals.length})</h4>
            </div>
            {signals.length === 0 ? (
                <div className='px-5 py-8 text-center text-sm text-surface-400'>
                    No signals generated yet
                </div>
            ) : (
                <div className='max-h-[200px] overflow-y-auto'>
                    {signals.slice(-20).reverse().map(s => (
                        <SignalEntry key={s.id} signal={s} />
                    ))}
                </div>
            )}

            <div className='px-5 py-2 border-b border-t border-surface-200 dark:border-surface-700 mt-2'>
                <h4 className='text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase'>Execution Log</h4>
            </div>
            <div className='max-h-[200px] overflow-y-auto'>
                {logs.length === 0 ? (
                    <div className='px-5 py-4 text-center text-xs text-surface-400'>No logs yet</div>
                ) : (
                    logs.slice(-30).reverse().map((log, i) => (
                        <LogEntry key={i} log={log} />
                    ))
                )}
            </div>
        </Drawer>
    );
}

export default TelemetryDrawer;
