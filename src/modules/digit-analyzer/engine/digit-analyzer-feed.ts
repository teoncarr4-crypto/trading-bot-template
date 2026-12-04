import { api_base } from '@/external/bot-skeleton';
import { DigitAnalyzerEngine, ITickRecord } from './digit-analyzer-engine';

/**
 * Bridges the shared Deriv WebSocket (api_base) to the DigitAnalyzerEngine.
 * Uses the existing singleton connection — no duplicate WebSockets.
 */

export type TConnectionState = 'disconnected' | 'connecting' | 'connected' | 'error';

interface IAnalyzerFeedCallbacks {
    onTick: (record: ITickRecord) => void;
    onHistory: (records: ITickRecord[]) => void;
    onStateChange: (state: TConnectionState) => void;
    onError: (message: string) => void;
}

const VOLATILITY_SYMBOLS = [
    { symbol: 'R_10', name: 'Volatility 10 Index' },
    { symbol: 'R_25', name: 'Volatility 25 Index' },
    { symbol: 'R_50', name: 'Volatility 50 Index' },
    { symbol: 'R_75', name: 'Volatility 75 Index' },
    { symbol: 'R_100', name: 'Volatility 100 Index' },
    { symbol: '1HZ10V', name: 'Volatility 10 (1s) Index' },
    { symbol: '1HZ25V', name: 'Volatility 25 (1s) Index' },
    { symbol: '1HZ50V', name: 'Volatility 50 (1s) Index' },
    { symbol: '1HZ75V', name: 'Volatility 75 (1s) Index' },
    { symbol: '1HZ100V', name: 'Volatility 100 (1s) Index' },
];

export class DigitAnalyzerFeed {
    private engine: DigitAnalyzerEngine;
    private callbacks: IAnalyzerFeedCallbacks;
    private current_symbol: string | null = null;
    private subscription_id: string | null = null;
    private pip_sizes: Map<string, number> = new Map();
    private message_subscription: { unsubscribe: () => void } | null = null;
    private state: TConnectionState = 'disconnected';

    constructor(engine: DigitAnalyzerEngine, callbacks: IAnalyzerFeedCallbacks) {
        this.engine = engine;
        this.callbacks = callbacks;
    }

    static getMarkets() {
        return VOLATILITY_SYMBOLS;
    }

    getState(): TConnectionState {
        return this.state;
    }

    private setState(state: TConnectionState): void {
        this.state = state;
        this.callbacks.onStateChange(state);
    }

    private getPipSize(symbol: string): number {
        return this.pip_sizes.get(symbol) ?? 2;
    }

    /**
     * Fetch pip sizes from active_symbols (once) via the shared socket.
     */
    private async fetchPipSizes(): Promise<void> {
        if (this.pip_sizes.size > 0 || !api_base.api) return;

        try {
            const response = await api_base.api.send({ active_symbols: 'brief', product_type: 'basic' });
            if (response?.active_symbols) {
                response.active_symbols.forEach((s: { symbol: string; pip: number }) => {
                    this.pip_sizes.set(s.symbol, s.pip);
                });
            }
        } catch (error) {
            console.warn('[DigitAnalyzer] Failed to fetch pip sizes, using fallback of 2:', error);
            VOLATILITY_SYMBOLS.forEach(m => this.pip_sizes.set(m.symbol, 2));
        }
    }

    /**
     * Start subscribing to real ticks for a symbol on the shared socket.
     * If the shared socket has not been initialized yet (e.g. user landed
     * directly on /tapex), initialize it here — same singleton, same config.
     */
    async start(symbol: string): Promise<void> {
        if (this.current_symbol === symbol && this.state === 'connected') return;

        await this.stop();

        if (!api_base.api) {
            try {
                await api_base.init();
            } catch (e) {
                console.warn('[DigitAnalyzer] api_base.init() failed:', e);
            }
        }

        if (!api_base.api) {
            this.callbacks.onError('Could not connect to the Deriv API. Please try again.');
            this.setState('error');
            return;
        }

        this.setState('connecting');
        this.current_symbol = symbol;
        this.engine.reset();

        try {
            await this.fetchPipSizes();

            this.attachMessageObserver();

            const response = await api_base.api.send({
                ticks_history: symbol,
                subscribe: 1,
                end: 'latest',
                count: 500,
                style: 'ticks',
            });

            if (response?.history?.prices) {
                const records: ITickRecord[] = [];
                const pip_size = this.getPipSize(symbol);
                const times = response.history.times ?? [];
                response.history.prices.forEach((price: number, i: number) => {
                    records.push({
                        epoch: +times[i] || 0,
                        quote: +price,
                        pip_size,
                        last_digit: this.engine.extractLastDigit(+price, pip_size),
                    });
                });
                this.engine.ingestHistory(
                    { prices: records.map(r => r.quote), times: records.map(r => r.epoch) },
                    pip_size
                );
                this.callbacks.onHistory(records);
            }

            this.subscription_id = response?.subscription?.id ?? null;
            this.setState('connected');
        } catch (error: unknown) {
            const err = error as { error?: { message?: string }; message?: string };
            const message = err?.error?.message || err?.message || 'Failed to subscribe to market ticks';
            this.callbacks.onError(message);
            this.setState('error');
        }
    }

    private attachMessageObserver(): void {
        if (this.message_subscription || !api_base.api) return;

        this.message_subscription = api_base.api.onMessage().subscribe(({ data }: { data: any }) => {
            if (data.msg_type !== 'tick' || !this.current_symbol) return;

            const { tick } = data;
            if (tick.symbol !== this.current_symbol) return;

            const pip_size = this.getPipSize(this.current_symbol);
            const record: ITickRecord = {
                epoch: +tick.epoch,
                quote: +tick.quote,
                pip_size,
                last_digit: this.engine.extractLastDigit(+tick.quote, pip_size),
            };

            this.engine.ingest(record.quote, record.pip_size, record.epoch);
            this.callbacks.onTick(record);
        });
    }

    /**
     * Stop and clean up the current subscription.
     */
    async stop(): Promise<void> {
        if (this.message_subscription) {
            this.message_subscription.unsubscribe();
            this.message_subscription = null;
        }

        if (this.subscription_id && api_base.api) {
            try {
                await api_base.api.send({ forget: this.subscription_id });
            } catch (e) {
                console.warn('[DigitAnalyzer] forget failed:', e);
            }
        }

        this.subscription_id = null;
        this.current_symbol = null;
        this.setState('disconnected');
    }

    pause(): void {
        this.engine.setPaused(true);
    }

    resume(): void {
        this.engine.setPaused(false);
    }
}
