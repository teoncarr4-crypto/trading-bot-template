import type { ITradingStrategy, StrategyContext, StrategyResult, TradingSignal } from '../types/strategy';
import { sma } from '../core/indicators';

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

export class MovingAverageCrossoverStrategy implements ITradingStrategy {
    readonly name = 'MA Crossover';
    readonly version = '1.0.0';
    readonly description = 'Golden/death cross: CALL when fast MA crosses above slow MA, PUT when it crosses below.';
    readonly defaultParams = { fastPeriod: 10, slowPeriod: 30 };
    readonly paramSchema = [
        { key: 'fastPeriod', label: 'Fast MA Period', type: 'number' as const, default: 10, min: 2, max: 100, step: 1 },
        { key: 'slowPeriod', label: 'Slow MA Period', type: 'number' as const, default: 30, min: 5, max: 200, step: 1 },
    ];

    private prevFast: number | null = null;
    private prevSlow: number | null = null;

    evaluate(ctx: StrategyContext): StrategyResult {
        const { ticks, symbol, params } = ctx;
        const fastPeriod = Number(params.fastPeriod ?? this.defaultParams.fastPeriod);
        const slowPeriod = Number(params.slowPeriod ?? this.defaultParams.slowPeriod);

        const closes = ticks.map(t => t.quote);
        const fastMA = sma(closes, fastPeriod);
        const slowMA = sma(closes, slowPeriod);
        const lastPrice = closes[closes.length - 1] ?? 0;

        const indicators: Record<string, number> = {};
        if (fastMA !== null) indicators.fastMA = fastMA;
        if (slowMA !== null) indicators.slowMA = slowMA;

        let signal: TradingSignal | null = null;

        if (fastMA !== null && slowMA !== null) {
            const wasBullish = this.prevFast !== null && this.prevSlow !== null && this.prevFast > this.prevSlow;
            const wasBearish = this.prevFast !== null && this.prevSlow !== null && this.prevFast < this.prevSlow;
            const isBullish = fastMA > slowMA;
            const isBearish = fastMA < slowMA;

            if (isBullish && wasBearish) {
                signal = makeSignal(symbol, 'CALL', 'entry', lastPrice, 0.7,
                    `Fast MA ${fastMA.toFixed(2)} crossed above slow MA ${slowMA.toFixed(2)}`);
            } else if (isBearish && wasBullish) {
                signal = makeSignal(symbol, 'PUT', 'entry', lastPrice, 0.7,
                    `Fast MA ${fastMA.toFixed(2)} crossed below slow MA ${slowMA.toFixed(2)}`);
            }

            this.prevFast = fastMA;
            this.prevSlow = slowMA;
        }

        return {
            signal,
            shouldEnterTrade: signal !== null && signal.type === 'entry',
            shouldExitTrade: false,
            indicators,
        };
    }
}
