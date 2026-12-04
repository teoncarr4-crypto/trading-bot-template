import React from 'react';
import { observer } from 'mobx-react-lite';
import { AnalysisPanels } from './components/analysis-panels';
import { AnalyzerControls } from './components/analyzer-controls';
import { DigitHeatmap } from './components/digit-heatmap';
import { DigitSequence } from './components/digit-sequence';
import { RecentTicks } from './components/recent-ticks';
import { DigitAnalyzerStore } from './store/digit-analyzer-store';
import './digit-analyzer.scss';

interface IDigitAnalyzerPageProps {
    store: DigitAnalyzerStore;
}

/**
 * TapEx Digit Analyzer workspace.
 * Real-time last-digit statistics for Deriv volatility indices.
 */
export const DigitAnalyzerPage: React.FC<IDigitAnalyzerPageProps> = observer(({ store }) => {
    const analysis = store.last_analysis;

    return (
        <div className='da-workspace'>
            <header className='da-workspace__header'>
                <div>
                    <h1 className='da-workspace__title'>Digit Analyzer</h1>
                    <p className='da-workspace__subtitle'>
                        Live last-digit statistics for Deriv volatility indices. Statistical observations only — not
                        trade signals.
                    </p>
                </div>
                {analysis && (
                    <div className='da-workspace__meta'>
                        <span className='da-workspace__ticks'>{analysis.sample_size} ticks</span>
                        <span className={`da-workspace__signal da-workspace__signal--${analysis.signal_strength}`}>
                            {analysis.signal_strength}
                        </span>
                    </div>
                )}
            </header>

            {store.error_message && (
                <div className='da-workspace__error' role='alert'>
                    {store.error_message}
                    <button className='da-workspace__error-close' onClick={() => store.clearError()}>
                        ×
                    </button>
                </div>
            )}

            <AnalyzerControls store={store} />

            <div className='da-workspace__content'>
                <section className='da-workspace__heatmap'>
                    <h2 className='da-workspace__section-title'>Digit Heatmap</h2>
                    <DigitHeatmap store={store} />
                    <h2 className='da-workspace__section-title'>Last Digit Sequence (newest last)</h2>
                    <DigitSequence analysis={analysis} />
                </section>

                <section className='da-workspace__panels'>
                    <h2 className='da-workspace__section-title'>Analysis</h2>
                    <AnalysisPanels analysis={analysis} />
                    <h2 className='da-workspace__section-title'>Recent Ticks</h2>
                    <RecentTicks ticks={store.recent_ticks} />
                </section>
            </div>
        </div>
    );
});

export default DigitAnalyzerPage;
