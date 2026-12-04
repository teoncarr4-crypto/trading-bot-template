import React from 'react';
import { DigitAnalyzerStore } from '../store/digit-analyzer-store';

interface IDigitHeatmapProps {
    store: DigitAnalyzerStore;
}

const heatColor = (pct: number): string => {
    // 0% -> cool, 10% -> neutral, 20%+ -> hot. Clamp to [0, 20].
    const clamped = Math.max(0, Math.min(20, pct));
    if (clamped <= 10) {
        const t = clamped / 10;
        const r = Math.round(226 - t * 26);
        const g = Math.round(236 - t * 16);
        const b = Math.round(245 - t * 25);
        return `rgb(${r}, ${g}, ${b})`;
    }
    const t = (clamped - 10) / 10;
    const r = Math.round(253 - t * 16);
    const g = Math.round(224 - t * 124);
    const b = Math.round(220 - t * 160);
    return `rgb(${r}, ${g}, ${b})`;
};

export const DigitHeatmap: React.FC<IDigitHeatmapProps> = ({ store }) => {
    const analysis = store.last_analysis;

    if (!analysis) {
        return (
            <div className='da-heatmap da-heatmap--empty'>
                <p>No data yet. Start the analysis to see digit distribution.</p>
            </div>
        );
    }

    return (
        <div className='da-heatmap'>
            <div className='da-heatmap__grid'>
                {analysis.frequencies.map(f => {
                    const is_hot = f.digit === analysis.hottest_digit && f.count > 0;
                    const is_cold = f.digit === analysis.coldest_digit && f.count > 0;
                    return (
                        <div
                            key={f.digit}
                            className={`da-heatmap__cell${is_hot ? ' da-heatmap__cell--hot' : ''}${
                                is_cold ? ' da-heatmap__cell--cold' : ''
                            }`}
                            style={{ background: heatColor(f.percentage) }}
                        >
                            <span className='da-heatmap__digit'>{f.digit}</span>
                            <span className='da-heatmap__count'>{f.count}</span>
                            <span className='da-heatmap__pct'>{f.percentage.toFixed(1)}%</span>
                            {is_hot && <span className='da-heatmap__badge da-heatmap__badge--hot'>HOT</span>}
                            {is_cold && <span className='da-heatmap__badge da-heatmap__badge--cold'>COLD</span>}
                        </div>
                    );
                })}
            </div>
            <div className='da-heatmap__legend'>
                <span>Cold</span>
                <div className='da-heatmap__legend-bar' />
                <span>Hot</span>
            </div>
        </div>
    );
};
