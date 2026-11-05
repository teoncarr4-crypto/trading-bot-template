import type { Tick, Candle } from '../types/strategy';

export function sma(values: number[], period: number): number | null {
    if (values.length < period) return null;
    const slice = values.slice(-period);
    return slice.reduce((sum, v) => sum + v, 0) / period;
}

export function ema(values: number[], period: number): number | null {
    if (values.length < period) return null;
    const k = 2 / (period + 1);
    let emaValue = values.slice(0, period).reduce((sum, v) => sum + v, 0) / period;
    for (let i = period; i < values.length; i++) {
        emaValue = values[i] * k + emaValue * (1 - k);
    }
    return emaValue;
}

export function rsi(values: number[], period: number): number | null {
    if (values.length < period + 1) return null;
    let gains = 0;
    let losses = 0;
    for (let i = values.length - period; i < values.length; i++) {
        const change = values[i] - values[i - 1];
        if (change >= 0) gains += change;
        else losses -= change;
    }
    const avgGain = gains / period;
    const avgLoss = losses / period;
    if (avgLoss === 0) return 100;
    const rs = avgGain / avgLoss;
    return 100 - 100 / (1 + rs);
}

export function bollingerBands(values: number[], period: number, stdDev: number = 2): {
    upper: number | null;
    middle: number | null;
    lower: number | null;
} {
    const middle = sma(values, period);
    if (middle === null) return { upper: null, middle: null, lower: null };
    const slice = values.slice(-period);
    const variance = slice.reduce((sum, v) => sum + Math.pow(v - middle, 2), 0) / period;
    const sd = Math.sqrt(variance);
    return {
        upper: middle + stdDev * sd,
        middle,
        lower: middle - stdDev * sd,
    };
}

export function macd(values: number[], fast: number = 12, slow: number = 26, signal: number = 9): {
    macd: number | null;
    signal: number | null;
    histogram: number | null;
} {
    const fastEma = ema(values, fast);
    const slowEma = ema(values, slow);
    if (fastEma === null || slowEma === null) return { macd: null, signal: null, histogram: null };
    const macdValue = fastEma - slowEma;
    const macdSeries: number[] = [];
    for (let i = slow; i <= values.length; i++) {
        const f = ema(values.slice(0, i), fast);
        const s = ema(values.slice(0, i), slow);
        if (f !== null && s !== null) macdSeries.push(f - s);
    }
    const signalValue = macdSeries.length >= signal ? ema(macdSeries, signal) : null;
    return {
        macd: macdValue,
        signal: signalValue,
        histogram: signalValue !== null ? macdValue - signalValue : null,
    };
}

export function ticksToCloses(ticks: Tick[]): number[] {
    return ticks.map(t => t.quote);
}

export function candlesToCloses(candles: Candle[]): number[] {
    return candles.map(c => c.close);
}
