import type { ITradingStrategy, StrategyContext, StrategyResult, TradingSignal } from '../types/strategy';
import { bollingerBands } from '../core/indicators';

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

export class BollingerReversionStrategy implements ITradingStrategy {
    readonly name = 'Bollinger Reversion';
    readonly version = '1.0.0';
    readonly description = 'Mean-reversion: CALL when price breaks below lower band, PUT when above upper band.';
    readonly defaultParams = { period: 20, stdDev: 2 };
    readonly paramSchema = [
        { key: 'period', label: 'BB Period', type: 'number' as const, default: 20, min: 5, max: 100, step: 1 },
        { key: 'stdDev', label: 'Std Dev Multiplier', type: 'number' as const, default: 2, min: 0.5, max: 4, step: 0.5 },
    ];

    evaluate(ctx: StrategyContext): StrategyResult {
        const { ticks, symbol, params } = ctx;
        const period = Number(params.period ?? this.defaultParams.period);
        const stdDev = Number(params.stdDev ?? this.defaultParams.stdDev);

        const closes = ticks.map(t => t.quote);
        const bb = bollingerBands(closes, period, stdDev);
        const lastPrice = closes[closes.length - 1] ?? 0;

        const indicators: Record<string, number> = {};
        if (bb.upper !== null) indicators.bbUpper = bb.upper;
        if (bb.middle !== null) indicators.bbMiddle = bb.middle;
        if (bb.lower !== null) indicators.bbLower = bb.lower;

        let signal: TradingSignal | null = null;

        if (bb.lower !== null && bb.upper !== null) {
            if (lastPrice < bb.lower) {
                signal = makeSignal(symbol, 'CALL', 'entry', lastPrice, 0.65,
                    `Price ${lastPrice.toFixed(2)} below lower BB ${bb.lower.toFixed(2)}`);
            } else if (lastPrice > bb.upper) {
                signal = makeSignal(symbol, 'PUT', 'entry', lastPrice, 0.65,
                    `Price ${lastPrice.toFixed(2)} above upper BB ${bb.upper.toFixed(2)}`);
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
