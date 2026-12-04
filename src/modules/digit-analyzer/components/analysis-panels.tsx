import React from 'react';
import { IDigitAnalysis } from '../engine/digit-analyzer-engine';

interface IAnalysisPanelsProps {
    analysis: IDigitAnalysis | null;
}

const Panel: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className='da-panel'>
        <h3 className='da-panel__title'>{title}</h3>
        <div className='da-panel__body'>{children}</div>
    </div>
);

const StatRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
    <div className='da-panel__stat'>
        <span className='da-panel__stat-label'>{label}</span>
        <span className='da-panel__stat-value'>{value}</span>
    </div>
);

export const AnalysisPanels: React.FC<IAnalysisPanelsProps> = ({ analysis }) => {
    if (!analysis) {
        return (
            <div className='da-panels da-panels--empty'>
                <p>Statistics will appear once analysis starts.</p>
            </div>
        );
    }

    return (
        <div className='da-panels'>
            <Panel title='Over / Under'>
                <StatRow
                    label='Over 4 (5-9)'
                    value={`${analysis.over_count} (${analysis.over_percentage.toFixed(1)}%)`}
                />
                <StatRow
                    label='Under 5 (0-4)'
                    value={`${analysis.under_count} (${analysis.under_percentage.toFixed(1)}%)`}
                />
            </Panel>

            <Panel title='Even / Odd'>
                <StatRow label='Even' value={`${analysis.even_count} (${analysis.even_percentage.toFixed(1)}%)`} />
                <StatRow label='Odd' value={`${analysis.odd_count} (${analysis.odd_percentage.toFixed(1)}%)`} />
                <StatRow label='Imbalance' value={`${analysis.imbalance.toFixed(1)} pts`} />
            </Panel>

            <Panel title='Matches / Differs'>
                <StatRow
                    label='Matches'
                    value={`${analysis.matches_count} (${analysis.matches_percentage.toFixed(1)}%)`}
                />
                <StatRow
                    label='Differs'
                    value={`${analysis.differs_count} (${analysis.differs_percentage.toFixed(1)}%)`}
                />
            </Panel>

            <Panel title='Frequency Statistics'>
                <StatRow label='Sample size' value={String(analysis.sample_size)} />
                <StatRow label='Std deviation' value={`${analysis.std_deviation.toFixed(2)} pp`} />
                <StatRow label='Max deviation' value={`${analysis.max_deviation.toFixed(1)}%`} />
                <StatRow label='Hottest digit' value={String(analysis.hottest_digit)} />
                <StatRow label='Coldest digit' value={String(analysis.coldest_digit)} />
            </Panel>

            <Panel title='Confidence (statistical only)'>
                <StatRow label='Confidence' value={`${analysis.confidence}%`} />
                <StatRow label='Signal strength' value={analysis.signal_strength} />
                <StatRow label='Unusual distribution' value={analysis.unusual_distribution ? 'Yes' : 'No'} />
                <p className='da-panel__disclaimer'>
                    These are statistical observations of past ticks. They are not predictions and do not guarantee
                    future results.
                </p>
            </Panel>
        </div>
    );
};
