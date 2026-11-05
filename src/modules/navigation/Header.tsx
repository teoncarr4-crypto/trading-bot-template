import clsx from 'clsx';
import { Localize } from '@deriv-com/translations';
import { Header as HeaderShell, useDevice, Wrapper } from '@deriv-com/ui';
import { Menu, LogOut, LogIn, UserPlus, ArrowLeftRight, Loader2 } from 'lucide-react';
import type { HeaderProps, NavLink } from './types';

function NavItem({ link }: { link: NavLink }) {
    return (
        <a
            href={link.href}
            className={clsx(
                'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                'hover:bg-surface-100 dark:hover:bg-surface-800',
                link.isActive ? 'text-brand-600 bg-brand-50 dark:bg-brand-900/20' : 'text-surface-600 dark:text-surface-300'
            )}
        >
            {link.icon}
            <span>{link.label}</span>
        </a>
    );
}

function AuthActions({
    isLoggedIn,
    isAuthenticating,
    isAccountRegenerating,
    isLoggingOut,
    currency,
    onLogin,
    onSignup,
    onLogout,
    onTransfer,
}: Pick<HeaderProps,
    'isLoggedIn' | 'isAuthenticating' | 'isAccountRegenerating' | 'isLoggingOut' | 'currency' |
    'onLogin' | 'onSignup' | 'onLogout' | 'onTransfer'
>) {
    if (isLoggedIn && !isAccountRegenerating) {
        return (
            <div className='flex items-center gap-2'>
                {currency && (
                    <button
                        onClick={onTransfer}
                        disabled={isLoggingOut || !currency}
                        className='flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors disabled:opacity-50'
                    >
                        <ArrowLeftRight size={16} />
                        <Localize i18n_default_text='Transfer' />
                    </button>
                )}
                <button
                    onClick={onLogout}
                    className='flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-surface-600 dark:text-surface-300 text-sm font-medium hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors'
                >
                    <LogOut size={16} />
                    <Localize i18n_default_text='Log out' />
                </button>
            </div>
        );
    }

    if (isAuthenticating || isAccountRegenerating) {
        return (
            <div className='flex items-center gap-2 text-surface-400'>
                <Loader2 size={18} className='animate-spin' />
            </div>
        );
    }

    return (
        <div className='flex items-center gap-2'>
            <button
                onClick={onLogin}
                className='flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-surface-600 dark:text-surface-300 text-sm font-medium hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors'
            >
                <LogIn size={16} />
                <Localize i18n_default_text='Log in' />
            </button>
            <button
                onClick={onSignup}
                className='flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors'
            >
                <UserPlus size={16} />
                <Localize i18n_default_text='Sign up' />
            </button>
        </div>
    );
}

function MobileNavToggle({ onClick }: { onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className='p-2 rounded-lg text-surface-600 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors'
            aria-label='Toggle menu'
        >
            <Menu size={22} />
        </button>
    );
}

export function HeaderView({
    isAuthenticating,
    isLoggedIn,
    isAccountRegenerating,
    shouldHideHeader,
    onLogin,
    onSignup,
    onLogout,
    onTransfer,
    isLoggingOut,
    currency,
    navLinks,
    rightSlot,
    leftSlot,
}: HeaderProps) {
    const { isDesktop } = useDevice();

    if (shouldHideHeader) return null;

    return (
        <header
            className={clsx(
                'sticky top-0 z-50 w-full border-b border-surface-200 dark:border-surface-700',
                'bg-surface-0/95 dark:bg-surface-900/95 backdrop-blur-sm'
            )}
        >
            <HeaderShell
                className={clsx('app-header-modular', {
                    'app-header-modular--desktop': isDesktop,
                    'app-header-modular--mobile': !isDesktop,
                })}
            >
                <Wrapper variant='left'>
                    <div className='flex items-center gap-3'>
                        {!isDesktop && <MobileNavToggle onClick={() => {}} />}
                        {leftSlot}
                        {isDesktop && (
                            <nav className='flex items-center gap-1'>
                                {navLinks.map(link => (
                                    <NavItem key={link.href} link={link} />
                                ))}
                            </nav>
                        )}
                    </div>
                </Wrapper>
                <Wrapper variant='right'>
                    <div className='flex items-center gap-3'>
                        {rightSlot}
                        <AuthActions
                            isLoggedIn={isLoggedIn}
                            isAuthenticating={isAuthenticating}
                            isAccountRegenerating={isAccountRegenerating}
                            isLoggingOut={isLoggingOut}
                            currency={currency}
                            onLogin={onLogin}
                            onSignup={onSignup}
                            onLogout={onLogout}
                            onTransfer={onTransfer}
                        />
                    </div>
                </Wrapper>
            </HeaderShell>
        </header>
    );
}

export default HeaderView;
