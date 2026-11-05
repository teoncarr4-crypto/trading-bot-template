import { useEffect, useRef } from 'react';
import clsx from 'clsx';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';

export interface DrawerProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    icon?: ReactNode;
    side?: 'right' | 'left';
    width?: string;
    children: ReactNode;
    footer?: ReactNode;
}

export function Drawer({ isOpen, onClose, title, icon, side = 'right', width = 'w-[366px]', children, footer }: DrawerProps) {
    const panelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <>
            <div
                className='fixed inset-0 z-40 bg-black/40 animate-fade-in'
                onClick={onClose}
                aria-hidden='true'
            />
            <div
                ref={panelRef}
                className={clsx(
                    'fixed top-0 bottom-0 z-50 flex flex-col bg-surface-0 dark:bg-surface-900 shadow-xl',
                    side === 'right' ? 'right-0 animate-slide-in-right' : 'left-0 animate-slide-in-left',
                    width
                )}
                role='dialog'
                aria-modal='true'
            >
                {title && (
                    <div className='flex items-center justify-between px-5 py-4 border-b border-surface-200 dark:border-surface-700'>
                        <div className='flex items-center gap-2'>
                            {icon}
                            <h2 className='text-base font-semibold text-surface-800 dark:text-surface-100'>{title}</h2>
                        </div>
                        <button
                            onClick={onClose}
                            className='p-1.5 rounded-lg text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors'
                            aria-label='Close panel'
                        >
                            <X size={20} />
                        </button>
                    </div>
                )}
                <div className='flex-1 overflow-y-auto'>
                    {children}
                </div>
                {footer && (
                    <div className='px-5 py-3 border-t border-surface-200 dark:border-surface-700'>
                        {footer}
                    </div>
                )}
            </div>
        </>
    );
}

export default Drawer;
