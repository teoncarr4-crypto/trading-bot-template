import React from 'react';
import { IDigitAnalysis } from '../engine/digit-analyzer-engine';

interface IDigitSequenceProps {
    analysis: IDigitAnalysis | null;
}

export const DigitSequence: React.FC<IDigitSequenceProps> = ({ analysis }) => {
    if (!analysis || analysis.sequence.length === 0) {
        return (
            <div className='da-sequence da-sequence--empty'>
                <p>Sequence appears as ticks arrive.</p>
            </div>
        );
    }

    return (
        <div className='da-sequence'>
            {analysis.sequence.map((d, i) => (
                <span key={`${i}-${d}`} className='da-sequence__digit'>
                    {d}
                </span>
            ))}
        </div>
    );
};
