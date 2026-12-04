import { makeAutoObservable } from 'mobx';
import { DigitAnalyzerEngine, IDigitAnalysis, ITickRecord, TDigitWindow } from '../engine/digit-analyzer-engine';
import { DigitAnalyzerFeed, TConnectionState } from '../engine/digit-analyzer-feed';

export class DigitAnalyzerStore {
    engine: DigitAnalyzerEngine;
    feed: DigitAnalyzerFeed;

    is_analyzing = false;
    is_paused = false;
    selected_symbol = 'R_100';
    window_size: TDigitWindow = 100;
    connection_state: TConnectionState = 'disconnected';
    error_message = '';
    last_analysis: IDigitAnalysis | null = null;
    recent_ticks: ITickRecord[] = [];
    tick_count = 0;

    private notify_ui: () => void;

    constructor(notify_ui: () => void) {
        this.notify_ui = notify_ui;
        makeAutoObservable(this);
        this.engine = new DigitAnalyzerEngine();
        this.feed = new DigitAnalyzerFeed(this.engine, {
            onTick: () => this.handleTick(),
            onHistory: () => this.handleHistory(),
            onStateChange: state => {
                this.connection_state = state;
                this.notify_ui();
            },
            onError: message => {
                this.error_message = message;
                this.notify_ui();
            },
        });
    }

    private handleTick(): void {
        this.tick_count = this.engine.getTickCount();
        this.recent_ticks = this.engine.getRecentTicks(30);
        this.last_analysis = this.engine.analyze();
        this.notify_ui();
    }

    private handleHistory(): void {
        this.tick_count = this.engine.getTickCount();
        this.recent_ticks = this.engine.getRecentTicks(30);
        this.last_analysis = this.engine.analyze();
        this.notify_ui();
    }

    async startAnalysis(symbol?: string): Promise<void> {
        const target = symbol ?? this.selected_symbol;
        this.selected_symbol = target;
        this.error_message = '';
        this.is_paused = false;
        this.engine.setPaused(false);
        this.is_analyzing = true;
        await this.feed.start(target);
        this.notify_ui();
    }

    async stopAnalysis(): Promise<void> {
        await this.feed.stop();
        this.is_analyzing = false;
        this.is_paused = false;
        this.notify_ui();
    }

    pauseAnalysis(): void {
        this.feed.pause();
        this.is_paused = true;
        this.notify_ui();
    }

    resumeAnalysis(): void {
        this.feed.resume();
        this.is_paused = false;
        this.notify_ui();
    }

    resetAnalysis(): void {
        this.engine.reset();
        this.last_analysis = this.engine.analyze();
        this.tick_count = 0;
        this.recent_ticks = [];
        this.notify_ui();
    }

    setSymbol(symbol: string): void {
        this.selected_symbol = symbol;
        if (this.is_analyzing) {
            this.startAnalysis(symbol);
        }
        this.notify_ui();
    }

    setWindowSize(size: TDigitWindow): void {
        this.window_size = size;
        this.engine.setWindowSize(size);
        this.last_analysis = this.engine.analyze();
        this.recent_ticks = this.engine.getRecentTicks(30);
        this.tick_count = this.engine.getTickCount();
        this.notify_ui();
    }

    clearError(): void {
        this.error_message = '';
        this.notify_ui();
    }

    get markets() {
        return DigitAnalyzerFeed.getMarkets();
    }
}
