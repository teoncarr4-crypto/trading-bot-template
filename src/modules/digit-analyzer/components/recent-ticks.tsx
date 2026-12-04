import React from 'react';
import { ITickRecord } from '../engine/digit-analyzer-engine';

interface IRecentTicksProps {
    ticks: ITickRecord[];
}

export const RecentTicks: React.FC<IRecentTicksProps> = ({ ticks }) => {
    if (ticks.length === 0) {
        return (
            <div className='da-recent da-recent--empty'>
                <p>No ticks recorded yet.</p>
            </div>
        );
    }

    const newest_first = [...ticks].reverse();

    return (
        <div className='da-recent'>
            <div className='da-recent__header'>
                <span>Tick</span>
                <span>Quote</span>
                <span>Last digit</span>
            </div>
            <div className='da-recent__list'>
                {newest_first.map((t, i) => (
                    <div className='da-recent__row' key={`${t.epoch}-${i}`}>
                        <span className='da-recent__epoch'>{new Date(t.epoch * 1000).toLocaleTimeString()}</span>
                        <span className='da-recent__quote'>{t.quote}</span>
                        <span className='da-recent__digit'>{t.last_digit}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};
