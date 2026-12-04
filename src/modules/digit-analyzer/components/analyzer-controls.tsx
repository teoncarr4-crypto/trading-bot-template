import React from 'react';
import { DIGIT_WINDOW_OPTIONS, TDigitWindow } from '../engine/digit-analyzer-engine';
import { DigitAnalyzerStore } from '../store/digit-analyzer-store';

interface IAnalyzerControlsProps {
    store: DigitAnalyzerStore;
}

export const AnalyzerControls: React.FC<IAnalyzerControlsProps> = ({ store }) => {
    const connection_label: Record<string, string> = {
        disconnected: 'Disconnected',
        connecting: 'Connecting...',
        connected: 'Live',
        error: 'Connection error',
    };

    return (
        <div className='da-controls'>
            <div className='da-controls__market'>
                <label className='da-controls__label' htmlFor='da-market-select'>
                    Market
                </label>
                <select
                    id='da-market-select'
                    className='da-controls__select'
                    value={store.selected_symbol}
                    onChange={e => store.setSymbol(e.target.value)}
                >
                    {store.markets.map(m => (
                        <option key={m.symbol} value={m.symbol}>
                            {m.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className='da-controls__window'>
                <label className='da-controls__label' htmlFor='da-window-select'>
                    Analysis window
                </label>
                <select
                    id='da-window-select'
                    className='da-controls__select'
                    value={store.window_size}
                    onChange={e => store.setWindowSize(Number(e.target.value) as TDigitWindow)}
                >
                    {DIGIT_WINDOW_OPTIONS.map(w => (
                        <option key={w} value={w}>
                            Last {w} ticks
                        </option>
                    ))}
                </select>
            </div>

            <div className='da-controls__actions'>
                {!store.is_analyzing ? (
                    <button
                        className='da-controls__btn da-controls__btn--start'
                        onClick={() => store.startAnalysis()}
                        disabled={store.connection_state === 'connecting'}
                    >
                        Start Analysis
                    </button>
                ) : (
                    <button className='da-controls__btn da-controls__btn--stop' onClick={() => store.stopAnalysis()}>
                        Stop Analysis
                    </button>
                )}

                {store.is_analyzing && !store.is_paused && (
                    <button className='da-controls__btn' onClick={() => store.pauseAnalysis()}>
                        Pause
                    </button>
                )}
                {store.is_analyzing && store.is_paused && (
                    <button className='da-controls__btn' onClick={() => store.resumeAnalysis()}>
                        Resume
                    </button>
                )}

                <button className='da-controls__btn' onClick={() => store.resetAnalysis()}>
                    Reset
                </button>
            </div>

            <div className={`da-controls__status da-controls__status--${store.connection_state}`}>
                <span className='da-controls__dot' />
                {connection_label[store.connection_state]}
            </div>
        </div>
    );
};
