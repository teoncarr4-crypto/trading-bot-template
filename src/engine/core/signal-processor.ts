import type { TradingSignal, StrategyExecutionLog } from '../types/strategy';

type SignalListener = (signal: TradingSignal) => void;
type LogListener = (log: StrategyExecutionLog) => void;

export class SignalProcessor {
    private signalListeners: Set<SignalListener> = new Set();
    private logListeners: Set<LogListener> = new Set();
    private signalHistory: TradingSignal[] = [];
    private logHistory: StrategyExecutionLog[] = [];
    private maxHistory: number;

    constructor(maxHistory: number = 200) {
        this.maxHistory = maxHistory;
    }

    emitSignal(signal: TradingSignal): void {
        this.signalHistory.push(signal);
        if (this.signalHistory.length > this.maxHistory) {
            this.signalHistory.shift();
        }
        this.signalListeners.forEach(fn => fn(signal));
    }

    log(level: StrategyExecutionLog['level'], message: string, data?: Record<string, unknown>): void {
        const entry: StrategyExecutionLog = {
            timestamp: Date.now(),
            level,
            message,
            data,
        };
        this.logHistory.push(entry);
        if (this.logHistory.length > this.maxHistory) {
            this.logHistory.shift();
        }
        this.logListeners.forEach(fn => fn(entry));
    }

    onSignal(fn: SignalListener): () => void {
        this.signalListeners.add(fn);
        return () => this.signalListeners.delete(fn);
    }

    onLog(fn: LogListener): () => void {
        this.logListeners.add(fn);
        return () => this.logListeners.delete(fn);
    }

    getSignals(): TradingSignal[] {
        return [...this.signalHistory];
    }

    getLogs(): StrategyExecutionLog[] {
        return [...this.logHistory];
    }

    clear(): void {
        this.signalHistory = [];
        this.logHistory = [];
    }
}
