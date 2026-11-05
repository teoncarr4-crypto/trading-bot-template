import { useState } from 'react';
import { Settings2, Play, Pause, Square, RotateCcw } from 'lucide-react';
import clsx from 'clsx';
import { Drawer } from './Drawer';
import type { ITradingStrategy, ParamDefinition, StrategyParams } from '@/engine/types/strategy';

export interface StrategyParamsDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    strategy: ITradingStrategy | null;
    params: StrategyParams;
    onParamsChange: (params: StrategyParams) => void;
    status: 'idle' | 'running' | 'paused' | 'stopped' | 'error';
    onStart: () => void;
    onStop: () => void;
    onPause: () => void;
    onReset: () => void;
}

function ParamInput({
    def,
    value,
    onChange,
}: {
    def: ParamDefinition;
    value: string | number | boolean;
    onChange: (val: string | number | boolean) => void;
}) {
    const inputClass = clsx(
        'w-full px-3 py-2 rounded-lg border border-surface-200 dark:border-surface-700',
        'bg-surface-0 dark:bg-surface-800 text-surface-800 dark:text-surface-100',
        'text-sm focus:outline-none focus:ring-2 focus:ring-brand-500'
    );

    if (def.type === 'boolean') {
        return (
            <button
                onClick={() => onChange(!value)}
                className={clsx(
                    'relative w-12 h-6 rounded-full transition-colors',
                    value ? 'bg-brand-600' : 'bg-surface-300 dark:bg-surface-600'
                )}
            >
                <span
                    className={clsx(
                        'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform',
                        value && 'translate-x-6'
                    )}
                />
            </button>
        );
    }

    if (def.type === 'select') {
        return (
            <select
                value={String(value)}
                onChange={e => onChange(e.target.value)}
                className={inputClass}
            >
                {def.options?.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
            </select>
        );
    }

    return (
        <input
            type='number'
            value={Number(value)}
            min={def.min}
            max={def.max}
            step={def.step}
            onChange={e => onChange(Number(e.target.value))}
            className={inputClass}
        />
    );
}

export function StrategyParamsDrawer({
    isOpen,
    onClose,
    strategy,
    params,
    onParamsChange,
    status,
    onStart,
    onStop,
    onPause,
    onReset,
}: StrategyParamsDrawerProps) {
    const [localParams, setLocalParams] = useState<StrategyParams>(params);

    const handleParamChange = (key: string, value: string | number | boolean) => {
        const next = { ...localParams, [key]: value };
        setLocalParams(next);
        onParamsChange(next);
    };

    const isRunning = status === 'running';
    const isPaused = status === 'paused';
    const isIdle = status === 'idle' || status === 'stopped';

    return (
        <Drawer
            isOpen={isOpen}
            onClose={onClose}
            title='Strategy Parameters'
            icon={<Settings2 size={18} className='text-brand-600' />}
            width='w-[360px]'
            footer={
                <div className='flex items-center gap-2'>
                    {isRunning && (
                        <button
                            onClick={onPause}
                            className='flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-200 text-sm font-medium hover:bg-surface-200 dark:hover:bg-surface-700 transition-colors'
                        >
                            <Pause size={16} /> Pause
                        </button>
                    )}
                    {(isIdle || isPaused) && (
                        <button
                            onClick={onStart}
                            className='flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-signal-buy text-white text-sm font-medium hover:bg-green-600 transition-colors'
                        >
                            <Play size={16} /> {isPaused ? 'Resume' : 'Start'}
                        </button>
                    )}
                    {!isIdle && (
                        <button
                            onClick={onStop}
                            className='flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-signal-sell text-white text-sm font-medium hover:bg-red-600 transition-colors'
                        >
                            <Square size={16} /> Stop
                        </button>
                    )}
                    <button
                        onClick={onReset}
                        className='flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-surface-600 dark:text-surface-300 text-sm font-medium hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors'
                        aria-label='Reset'
                    >
                        <RotateCcw size={16} />
                    </button>
                </div>
            }
        >
            {!strategy ? (
                <div className='flex flex-col items-center justify-center py-20 text-surface-400'>
                    <Settings2 size={40} className='mb-3 opacity-40' />
                    <p className='text-sm'>No strategy selected</p>
                </div>
            ) : (
                <div className='p-5'>
                    <div className='mb-5 pb-4 border-b border-surface-100 dark:border-surface-800'>
                        <h3 className='text-sm font-semibold text-surface-800 dark:text-surface-100'>{strategy.name}</h3>
                        <p className='text-xs text-surface-500 dark:text-surface-400 mt-1'>{strategy.description}</p>
                        <p className='text-xs text-surface-400 mt-1'>v{strategy.version}</p>
                    </div>
                    <div className='space-y-4'>
                        {strategy.paramSchema.map(def => (
                            <div key={def.key}>
                                <label className='block text-xs font-medium text-surface-600 dark:text-surface-300 mb-1.5'>
                                    {def.label}
                                </label>
                                <ParamInput
                                    def={def}
                                    value={localParams[def.key] ?? def.default}
                                    onChange={val => handleParamChange(def.key, val)}
                                />
                            </div>
                        ))}
                    </div>
                    <div className='mt-5 pt-4 border-t border-surface-100 dark:border-surface-800'>
                        <div className='flex items-center justify-between'>
                            <span className='text-xs text-surface-500'>Status</span>
                            <span className={clsx(
                                'text-xs font-medium px-2 py-0.5 rounded',
                                isRunning && 'bg-signal-buy/10 text-signal-buy',
                                isPaused && 'bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
                                status === 'error' && 'bg-signal-sell/10 text-signal-sell',
                                isIdle && 'bg-surface-100 text-surface-600 dark:bg-surface-800 dark:text-surface-300',
                            )}>
                                {status.toUpperCase()}
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </Drawer>
    );
}

export default StrategyParamsDrawer;
