/**
 * TapEx Digit Analyzer Engine
 *
 * Independent analysis module: consumes real market ticks from the shared
 * Deriv WebSocket (via api_base) and computes last-digit statistics.
 * No UI concerns here — presentation lives in the React layer.
 */

export interface ITickRecord {
    epoch: number;
    quote: number;
    pip_size: number;
    last_digit: number;
}

export interface IDigitFrequency {
    digit: number;
    count: number;
    percentage: number;
}

export interface IDigitAnalysis {
    frequencies: IDigitFrequency[];
    total_ticks: number;
    even_count: number;
    odd_count: number;
    even_percentage: number;
    odd_percentage: number;
    over_count: number; // digits 5-9
    under_count: number; // digits 0-4
    over_percentage: number;
    under_percentage: number;
    matches_count: number; // same as previous digit
    differs_count: number;
    matches_percentage: number;
    differs_percentage: number;
    hottest_digit: number;
    coldest_digit: number;
    max_deviation: number; // max |pct - expected| across digits
    imbalance: number; // even vs odd spread in percentage points
    sequence: number[]; // most recent last-digits, newest last
    sample_size: number;
    std_deviation: number;
    confidence: number; // 0-100, statistical confidence indicator
    signal_strength: 'none' | 'weak' | 'moderate' | 'strong';
    unusual_distribution: boolean;
}

export const DIGIT_WINDOW_OPTIONS = [50, 100, 250, 500, 1000] as const;
export type TDigitWindow = (typeof DIGIT_WINDOW_OPTIONS)[number];

const EXPECTED_PCT = 10; // uniform distribution expectation for digits 0-9

export class DigitAnalyzerEngine {
    private window_size: TDigitWindow = 100;
    private tick_buffer: ITickRecord[] = [];
    private digit_counts: number[] = new Array(10).fill(0);
    private paused = false;

    setWindowSize(size: TDigitWindow): void {
        this.window_size = size;
        this.recompute();
    }

    getWindowSize(): TDigitWindow {
        return this.window_size;
    }

    setPaused(paused: boolean): void {
        this.paused = paused;
    }

    isPaused(): boolean {
        return this.paused;
    }

    reset(): void {
        this.tick_buffer = [];
        this.digit_counts = new Array(10).fill(0);
    }

    /**
     * Extract the last digit of a quote using the instrument's pip size.
     * e.g. quote=631.24, pip_size=2 -> "631.24" -> last char "4" -> 4
     */
    extractLastDigit(quote: number, pip_size: number): number {
        const decimals = Math.max(0, Math.round(pip_size));
        const fixed = quote.toFixed(decimals);
        const last_char = fixed.charAt(fixed.length - 1);
        const digit = parseInt(last_char, 10);
        return Number.isFinite(digit) ? digit : 0;
    }

    /**
     * Ingest a real tick. Returns true if it was recorded (not paused).
     */
    ingest(quote: number, pip_size: number, epoch: number): boolean {
        if (this.paused) return false;

        const last_digit = this.extractLastDigit(quote, pip_size);
        const record: ITickRecord = { epoch, quote, pip_size, last_digit };

        this.tick_buffer.push(record);
        this.digit_counts[last_digit]++;

        // Trim buffer to window size
        while (this.tick_buffer.length > this.window_size) {
            const removed = this.tick_buffer.shift();
            if (removed) this.digit_counts[removed.last_digit]--;
        }

        return true;
    }

    /**
     * Seed history from a ticks_history response (real past ticks).
     */
    ingestHistory(history: { prices?: number[]; times?: number[] }, pip_size: number): void {
        if (!history?.prices?.length) return;
        this.reset();
        const times = history.times ?? [];
        history.prices.forEach((price, i) => {
            const epoch = times[i] ?? Math.floor(Date.now() / 1000);
            this.ingest(+price, pip_size, +epoch);
        });
    }

    getRecentTicks(count: number): ITickRecord[] {
        return this.tick_buffer.slice(-count);
    }

    getTickCount(): number {
        return this.tick_buffer.length;
    }

    /**
     * Compute full statistical analysis over the current window.
     */
    analyze(): IDigitAnalysis {
        const total = this.tick_buffer.length;

        // Counts are recomputed from the buffer defensively (window-size
        // changes re-trim the buffer, so this stays consistent).
        const counts = new Array(10).fill(0);
        this.tick_buffer.forEach(t => counts[t.last_digit]++);

        const frequencies: IDigitFrequency[] = counts.map((count, digit) => ({
            digit,
            count,
            percentage: total > 0 ? (count / total) * 100 : 0,
        }));

        const even_count = frequencies.filter(f => f.digit % 2 === 0).reduce((s, f) => s + f.count, 0);
        const odd_count = total - even_count;

        const over_count = frequencies.filter(f => f.digit >= 5).reduce((s, f) => s + f.count, 0);
        const under_count = total - over_count;

        let matches_count = 0;
        for (let i = 1; i < this.tick_buffer.length; i++) {
            if (this.tick_buffer[i].last_digit === this.tick_buffer[i - 1].last_digit) matches_count++;
        }
        const differs_count = Math.max(0, total - 1 - matches_count);

        const hottest = frequencies.reduce((a, b) => (b.count > a.count ? b : a), frequencies[0]);
        const coldest = frequencies.reduce((a, b) => (b.count < a.count ? b : a), frequencies[0]);

        // Standard deviation of digit percentages from the 10% expectation
        const variance =
            frequencies.reduce((s, f) => s + Math.pow(f.percentage - EXPECTED_PCT, 2), 0) / frequencies.length;
        const std_dev = Math.sqrt(variance);

        // Confidence: larger sample + distribution near uniform = higher
        // confidence. This is a statistical-observation indicator, NOT a
        // trade signal and NOT a prediction.
        const sample_factor = Math.min(1, total / 100);
        const uniformity_factor = Math.max(0, 1 - std_dev / 10);
        const confidence = Math.round(sample_factor * uniformity_factor * 100);

        let signal_strength: IDigitAnalysis['signal_strength'] = 'none';
        if (total >= 30 && std_dev > 6) signal_strength = 'strong';
        else if (total >= 30 && std_dev > 4) signal_strength = 'moderate';
        else if (total >= 30 && std_dev > 2.5) signal_strength = 'weak';

        const max_deviation = frequencies.reduce((m, f) => Math.max(m, Math.abs(f.percentage - EXPECTED_PCT)), 0);

        return {
            frequencies,
            total_ticks: total,
            even_count,
            odd_count,
            even_percentage: total > 0 ? (even_count / total) * 100 : 0,
            odd_percentage: total > 0 ? (odd_count / total) * 100 : 0,
            over_count,
            under_count,
            over_percentage: total > 0 ? (over_count / total) * 100 : 0,
            under_percentage: total > 0 ? (under_count / total) * 100 : 0,
            matches_count,
            differs_count,
            matches_percentage: total > 1 ? (matches_count / (total - 1)) * 100 : 0,
            differs_percentage: total > 1 ? (differs_count / (total - 1)) * 100 : 0,
            hottest_digit: hottest?.digit ?? 0,
            coldest_digit: coldest?.digit ?? 0,
            max_deviation,
            imbalance: total > 0 ? Math.abs((even_count / total) * 100 - 50) * 2 : 0,
            sequence: this.tick_buffer.slice(-20).map(t => t.last_digit),
            sample_size: total,
            std_deviation: std_dev,
            confidence,
            signal_strength,
            unusual_distribution: total >= 30 && std_dev > 4,
        };
    }

    /**
     * Full recompute (used after window-size change to re-trim buffer).
     */
    private recompute(): void {
        while (this.tick_buffer.length > this.window_size) {
            this.tick_buffer.shift();
        }
        this.digit_counts = new Array(10).fill(0);
        this.tick_buffer.forEach(t => this.digit_counts[t.last_digit]++);
    }
}
