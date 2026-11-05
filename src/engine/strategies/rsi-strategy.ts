import type { ITradingStrategy, StrategyContext, StrategyResult, TradingSignal } from '../types/strategy';
import { rsi } from '../core/indicators';

function makeSignal(
    symbol: string,
    direction: TradingSignal['direction'],
    type: TradingSignal['type'],
    price: number,
    confidence: number,
    reason: string
): TradingSignal {
    return {
        id: `${symbol}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        timestamp: Date.now(),
        symbol,
        direction,
        type,
        price,
        confidence,
        reason,
    };
}

export class RSIStrategy implements ITradingStrategy {
    readonly name = 'RSI Reversal';
    readonly version = '1.0.0';
    readonly description = 'Buys when RSI is oversold (<30) and sells when overbought (>70).';
    readonly defaultParams = { rsiPeriod: 14, oversold: 30, overbought: 70 };
    readonly paramSchema = [
        { key: 'rsiPeriod', label: 'RSI Period', type: 'number' as const, default: 14, min: 2, max: 50, step: 1 },
        { key: 'oversold', label: 'Oversold Level', type: 'number' as const, default: 30, min: 10, max: 50, step: 1 },
        { key: 'overbought', label: 'Overbought Level', type: 'number' as const, default: 70, min: 50, max: 90, step: 1 },
    ];

    evaluate(ctx: StrategyContext): StrategyResult {
        const { ticks, symbol, params } = ctx;
        const period = Number(params.rsiPeriod ?? this.defaultParams.rsiPeriod);
        const oversold = Number(params.oversold ?? this.defaultParams.oversold);
        const overbought = Number(params.overbought ?? this.defaultParams.overbought);

        const closes = ticks.map(t => t.quote);
        const rsiValue = rsi(closes, period);
        const lastPrice = closes[closes.length - 1] ?? 0;

        const indicators: Record<string, number> = {};
        if (rsiValue !== null) indicators.rsi = rsiValue;

        let signal: TradingSignal | null = null;

        if (rsiValue !== null) {
            if (rsiValue < oversold) {
                signal = makeSignal(
                    symbol, 'CALL', 'entry', lastPrice,
                    Math.min(1, (oversold - rsiValue) / oversold),
                    `RSI ${rsiValue.toFixed(1)} below oversold ${oversold}`
                );
            } else if (rsiValue > overbought) {
                signal = makeSignal(
                    symbol, 'PUT', 'entry', lastPrice,
                    Math.min(1, (rsiValue - overbought) / (100 - overbought)),
                    `RSI ${rsiValue.toFixed(1)} above overbought ${overbought}`
                );
            }
        }

        return {
            signal,
            shouldEnterTrade: signal !== null && signal.type === 'entry',
            shouldExitTrade: false,
            indicators,
        };
    }
}
