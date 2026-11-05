export type TradeDirection = 'CALL' | 'PUT' | 'HOLD';

export type SignalType = 'entry' | 'exit' | 'stop_loss' | 'take_profit';

export interface Tick {
    epoch: number;
    quote: number;
    symbol: string;
}

export interface Candle {
    epoch: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume?: number;
}

export interface TradingSignal {
    id: string;
    timestamp: number;
    symbol: string;
    direction: TradeDirection;
    type: SignalType;
    price: number;
    confidence: number;
    reason: string;
    metadata?: Record<string, unknown>;
}

export interface StrategyParams {
    [key: string]: string | number | boolean;
}

export interface StrategyContext {
    symbol: string;
    ticks: Tick[];
    candles: Candle[];
    balance: number;
    openPositions: number;
    params: StrategyParams;
}

export interface StrategyResult {
    signal: TradingSignal | null;
    shouldEnterTrade: boolean;
    shouldExitTrade: boolean;
    indicators: Record<string, number>;
}

export interface ITradingStrategy {
    readonly name: string;
    readonly version: string;
    readonly description: string;
    readonly defaultParams: StrategyParams;
    readonly paramSchema: ParamDefinition[];
    evaluate(ctx: StrategyContext): StrategyResult;
    onTradeOpen?(signal: TradingSignal): void;
    onTradeClose?(signal: TradingSignal, pnl: number): void;
}

export interface ParamDefinition {
    key: string;
    label: string;
    type: 'number' | 'select' | 'boolean';
    default: string | number | boolean;
    min?: number;
    max?: number;
    step?: number;
    options?: Array<{ label: string; value: string | number }>;
}

export interface StrategyExecutionLog {
    timestamp: number;
    level: 'info' | 'warn' | 'error' | 'signal';
    message: string;
    data?: Record<string, unknown>;
}

export interface StrategyRuntimeState {
    status: 'idle' | 'running' | 'paused' | 'stopped' | 'error';
    signals: TradingSignal[];
    logs: StrategyExecutionLog[];
    indicators: Record<string, number>;
    lastUpdate: number;
}
