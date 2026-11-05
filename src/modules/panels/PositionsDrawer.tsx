import { TrendingUp, TrendingDown, Clock, DollarSign } from 'lucide-react';
import clsx from 'clsx';
import { Drawer } from './Drawer';

export interface Position {
    id: string;
    symbol: string;
    direction: 'CALL' | 'PUT';
    entryPrice: number;
    currentPrice: number;
    stake: number;
    payout: number;
    status: 'open' | 'won' | 'lost' | 'sold';
    openTime: number;
    closeTime?: number;
    profit?: number;
}

export interface PositionsDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    positions: Position[];
    onSellPosition?: (id: string) => void;
}

function StatusBadge({ status }: { status: Position['status'] }) {
    const styles: Record<Position['status'], string> = {
        open: 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300',
        won: 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300',
        lost: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300',
        sold: 'bg-surface-100 text-surface-600 dark:bg-surface-800 dark:text-surface-300',
    };
    return (
        <span className={clsx('px-2 py-0.5 rounded text-xs font-medium', styles[status])}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
    );
}

function PositionRow({ position, onSell }: { position: Position; onSell?: (id: string) => void }) {
    const isCall = position.direction === 'CALL';
    const profit = position.profit ?? (position.status === 'won' ? position.payout - position.stake : position.status === 'lost' ? -position.stake : 0);
    const time = new Date(position.openTime).toLocaleTimeString();

    return (
        <div className='px-5 py-3 border-b border-surface-100 dark:border-surface-800 hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors'>
            <div className='flex items-center justify-between mb-1.5'>
                <div className='flex items-center gap-2'>
                    {isCall ? (
                        <TrendingUp size={16} className='text-signal-buy' />
                    ) : (
                        <TrendingDown size={16} className='text-signal-sell' />
                    )}
                    <span className='text-sm font-medium text-surface-800 dark:text-surface-100'>{position.symbol}</span>
                    <span className={clsx(
                        'text-xs font-mono px-1.5 py-0.5 rounded',
                        isCall ? 'text-signal-buy bg-signal-buy/10' : 'text-signal-sell bg-signal-sell/10'
                    )}>
                        {position.direction}
                    </span>
                </div>
                <StatusBadge status={position.status} />
            </div>
            <div className='grid grid-cols-3 gap-2 text-xs text-surface-500 dark:text-surface-400'>
                <div className='flex items-center gap-1'>
                    <DollarSign size={12} />
                    <span>Stake: {position.stake.toFixed(2)}</span>
                </div>
                <div className='flex items-center gap-1'>
                    <Clock size={12} />
                    <span>{time}</span>
                </div>
                <div className={clsx(
                    'flex items-center gap-1 font-medium',
                    profit >= 0 ? 'text-signal-buy' : 'text-signal-sell'
                )}>
                    P/L: {profit >= 0 ? '+' : ''}{profit.toFixed(2)}
                </div>
            </div>
            {position.status === 'open' && onSell && (
                <button
                    onClick={() => onSell(position.id)}
                    className='mt-2 w-full py-1.5 rounded-lg bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 text-xs font-medium hover:bg-surface-200 dark:hover:bg-surface-700 transition-colors'
                >
                    Sell Position
                </button>
            )}
        </div>
    );
}

export function PositionsDrawer({ isOpen, onClose, positions, onSellPosition }: PositionsDrawerProps) {
    const openCount = positions.filter(p => p.status === 'open').length;
    const totalPnl = positions.reduce((sum, p) => sum + (p.profit ?? 0), 0);

    return (
        <Drawer
            isOpen={isOpen}
            onClose={onClose}
            title={`Positions (${openCount} open)`}
            width='w-[400px]'
            footer={
                <div className='flex items-center justify-between text-sm'>
                    <span className='text-surface-500 dark:text-surface-400'>Total P/L</span>
                    <span className={clsx('font-semibold', totalPnl >= 0 ? 'text-signal-buy' : 'text-signal-sell')}>
                        {totalPnl >= 0 ? '+' : ''}{totalPnl.toFixed(2)}
                    </span>
                </div>
            }
        >
            {positions.length === 0 ? (
                <div className='flex flex-col items-center justify-center py-20 text-surface-400'>
                    <Clock size={40} className='mb-3 opacity-40' />
                    <p className='text-sm'>No positions yet</p>
                </div>
            ) : (
                <div>
                    {positions.map(pos => (
                        <PositionRow key={pos.id} position={pos} onSell={onSellPosition} />
                    ))}
                </div>
            )}
        </Drawer>
    );
}

export default PositionsDrawer;
