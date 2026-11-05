import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
    ITradingStrategy,
    StrategyContext,
    StrategyExecutionLog,
    StrategyParams,
    StrategyRuntimeState,
    StrategyResult,
    Tick,
    TradingSignal,
} from '../types/strategy';
import { SignalProcessor } from '../core/signal-processor';

interface UseTradingStrategyOptions {
    strategy: ITradingStrategy;
    symbol: string;
    params?: StrategyParams;
    ticks?: Tick[];
    balance?: number;
    openPositions?: number;
    autoStart?: boolean;
    mockTicks?: boolean;
    mockTickInterval?: number;
    mockTickVolatility?: number;
}

const initialState: StrategyRuntimeState = {
    status: 'idle',
    signals: [],
    logs: [],
    indicators: {},
    lastUpdate: 0,
};

const MOCK_SYMBOLS: Record<string, number> = {
    R_100: 6500,
    R_50: 3200,
    R_75: 4800,
    R_10: 850,
    BOOM: 12000,
    CRASH: 9000,
};

function useMockTickGenerator(
    symbol: string,
    enabled: boolean,
    intervalMs: number,
    volatility: number
): Tick[] {
    const [ticks, setTicks] = useState<Tick[]>([]);
    const basePrice = MOCK_SYMBOLS[symbol] ?? 1000;
    const priceRef = useRef(basePrice);
    const symbolRef = useRef(symbol);

    useEffect(() => {
        priceRef.current = MOCK_SYMBOLS[symbol] ?? 1000;
        symbolRef.current = symbol;
        setTicks([]);
    }, [symbol]);

    useEffect(() => {
        if (!enabled) return;

        const id = setInterval(() => {
            const drift = (Math.random() - 0.48) * volatility;
            priceRef.current = Math.max(0.01, priceRef.current + drift);
            const tick: Tick = {
                epoch: Math.floor(Date.now() / 1000),
                quote: Math.round(priceRef.current * 100) / 100,
                symbol: symbolRef.current,
            };
            setTicks(prev => [...prev, tick].slice(-200));
        }, intervalMs);

        return () => clearInterval(id);
    }, [enabled, intervalMs, volatility]);

    return ticks;
}

export function useTradingStrategy({
    strategy,
    symbol,
    params,
    ticks: externalTicks,
    balance = 10000,
    openPositions = 0,
    autoStart = false,
    mockTicks = true,
    mockTickInterval = 1000,
    mockTickVolatility = 5,
}: UseTradingStrategyOptions) {
    const [state, setState] = useState<StrategyRuntimeState>(initialState);
    const processorRef = useRef<SignalProcessor>(new SignalProcessor());
    const statusRef = useRef<StrategyRuntimeState['status']>('idle');
    const paramsRef = useRef<StrategyParams>(params ?? strategy.defaultParams);

    const mockTicksData = useMockTickGenerator(symbol, mockTicks, mockTickInterval, mockTickVolatility);
    const ticks = externalTicks && externalTicks.length > 0 ? externalTicks : mockTicksData;

    const mergedParams = useMemo<StrategyParams>(
        () => ({ ...strategy.defaultParams, ...params }),
        [strategy, params]
    );

    paramsRef.current = mergedParams;

    const updateStatus = useCallback((status: StrategyRuntimeState['status']) => {
        statusRef.current = status;
        setState(prev => ({ ...prev, status }));
    }, []);

    const evaluate = useCallback((): StrategyResult | null => {
        if (statusRef.current !== 'running') return null;
        if (ticks.length === 0) return null;

        const ctx: StrategyContext = {
            symbol,
            ticks,
            candles: [],
            balance,
            openPositions,
            params: paramsRef.current,
        };

        try {
            const result = strategy.evaluate(ctx);
            const now = Date.now();

            setState(prev => ({
                ...prev,
                indicators: result.indicators,
                lastUpdate: now,
                signals: result.signal ? [...prev.signals, result.signal].slice(-200) : prev.signals,
            }));

            if (result.signal) {
                processorRef.current.emitSignal(result.signal);
            }

            return result;
        } catch (err) {
            const errorMsg = err instanceof Error ? err.message : String(err);
            processorRef.current.log('error', `Strategy evaluation error: ${errorMsg}`);
            updateStatus('error');
            return null;
        }
    }, [strategy, symbol, ticks, balance, openPositions, updateStatus]);

    const start = useCallback(() => {
        processorRef.current.log('info', `Strategy "${strategy.name}" started on ${symbol}`);
        updateStatus('running');
    }, [strategy.name, symbol, updateStatus]);

    const stop = useCallback(() => {
        processorRef.current.log('info', `Strategy "${strategy.name}" stopped`);
        updateStatus('stopped');
    }, [strategy.name, updateStatus]);

    const pause = useCallback(() => {
        processorRef.current.log('info', `Strategy "${strategy.name}" paused`);
        updateStatus('paused');
    }, [strategy.name, updateStatus]);

    const reset = useCallback(() => {
        processorRef.current.clear();
        setState(initialState);
        updateStatus('idle');
    }, [updateStatus]);

    useEffect(() => {
        const unsubSignals = processorRef.current.onSignal((signal: TradingSignal) => {
            setState(prev => ({ ...prev, signals: [...prev.signals, signal].slice(-200) }));
        });
        const unsubLogs = processorRef.current.onLog((log: StrategyExecutionLog) => {
            setState(prev => ({ ...prev, logs: [...prev.logs, log].slice(-200) }));
        });
        return () => {
            unsubSignals();
            unsubLogs();
        };
    }, []);

    useEffect(() => {
        if (autoStart && statusRef.current === 'idle') {
            start();
        }
    }, [autoStart, start]);

    useEffect(() => {
        if (statusRef.current === 'running' && ticks.length > 0) {
            evaluate();
        }
    }, [ticks, evaluate]);

    useEffect(() => {
        return () => {
            stop();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return {
        state,
        params: mergedParams,
        ticks,
        start,
        stop,
        pause,
        reset,
        evaluate,
        processor: processorRef.current,
    };
}
