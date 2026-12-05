import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import classNames from 'classnames';
import { observer } from 'mobx-react-lite';
import { useNavigate } from 'react-router-dom';
import { generateOAuthURL } from '@/components/shared';
import { useApiBase } from '@/hooks/useApiBase';
import { useLogout } from '@/hooks/useLogout';
import { useStore } from '@/hooks/useStore';
import { isDemoAccount } from '@/utils/account-helpers';
import { BrandLogo } from '../app-logo/BrandLogo';
import './tapex-topbar.scss';

type TAccountEntry = {
    loginid: string;
    currency: string;
    balance: number;
    is_virtual: boolean;
    is_active: boolean;
};

/**
 * Upper utility row: TapEx logo, Reports control, account controls.
 * The account control is a dropdown trigger (currency + chevron); the full
 * account panel only appears while open. Renders without authorization.
 */
export const TapExTopBar: React.FC = observer(() => {
    const { activeLoginid, authData, accountList, isAuthorizing } = useApiBase();
    const { client } = useStore() ?? {};
    const handleLogout = useLogout();
    const navigate = useNavigate();

    const [is_open, setIsOpen] = useState(false);
    const [active_tab, setActiveTab] = useState<'real' | 'demo'>('real');
    const wrapper_ref = useRef<HTMLDivElement>(null);

    const is_logged_in = Boolean(activeLoginid);
    const currency = authData?.currency ?? '';

    useEffect(() => {
        if (!is_open) return;
        const handleClickOutside = (e: MouseEvent) => {
            if (wrapper_ref.current && !wrapper_ref.current.contains(e.target as Node)) setIsOpen(false);
        };
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setIsOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [is_open]);

    const accounts: TAccountEntry[] = useMemo(() => {
        if (!accountList) return [];
        return accountList.map(account => ({
            loginid: account.loginid,
            currency: account.currency ?? '',
            balance: Number(account.balance ?? 0),
            is_virtual: isDemoAccount(account.loginid),
            is_active: account.loginid === activeLoginid,
        }));
    }, [accountList, activeLoginid]);

    const real_accounts = accounts.filter(a => !a.is_virtual);
    const demo_accounts = accounts.filter(a => a.is_virtual);
    const tab_accounts = active_tab === 'real' ? real_accounts : demo_accounts;

    const handleAccountSelect = useCallback(
        (loginid: string) => {
            localStorage.setItem('active_loginid', loginid);
            client?.checkAndRegenerateWebSocket();
            setIsOpen(false);
        },
        [client]
    );

    const handleConnect = async () => {
        const oauthUrl = await generateOAuthURL();
        if (oauthUrl) {
            window.location.replace(oauthUrl);
        }
    };

    const toggleDropdown = () => setIsOpen(prev => !prev);

    return (
        <div className='tapex-topbar'>
            <button className='tapex-topbar__logo' onClick={() => navigate('/')} aria-label='TapEx home'>
                <BrandLogo width={104} height={28} />
            </button>

            <div className='tapex-topbar__spacer' />

            <button className='tapex-topbar__reports' onClick={() => navigate('/dbot')} disabled={!is_logged_in}>
                Reports
            </button>

            <div className='tapex-topbar__account' ref={wrapper_ref}>
                {is_logged_in ? (
                    <>
                        <button
                            className={classNames('tapex-topbar__trigger', { 'tapex-topbar__trigger--open': is_open })}
                            onClick={toggleDropdown}
                            aria-expanded={is_open}
                            aria-haspopup='true'
                        >
                            <span className='tapex-topbar__trigger-currency'>{currency || 'Account'}</span>
                            <svg
                                className='tapex-topbar__chevron'
                                width='12'
                                height='12'
                                viewBox='0 0 12 12'
                                fill='none'
                            >
                                <path
                                    d='M2 4L6 8L10 4'
                                    stroke='currentColor'
                                    strokeWidth='1.5'
                                    strokeLinecap='round'
                                    strokeLinejoin='round'
                                />
                            </svg>
                        </button>

                        {is_open && (
                            <div className='tapex-acc-dropdown' role='menu'>
                                <div className='tapex-acc-dropdown__tabs'>
                                    <button
                                        className={classNames('tapex-acc-dropdown__tab', {
                                            'tapex-acc-dropdown__tab--active': active_tab === 'real',
                                        })}
                                        onClick={() => setActiveTab('real')}
                                    >
                                        Real
                                    </button>
                                    <button
                                        className={classNames('tapex-acc-dropdown__tab', {
                                            'tapex-acc-dropdown__tab--active': active_tab === 'demo',
                                        })}
                                        onClick={() => setActiveTab('demo')}
                                    >
                                        Demo
                                    </button>
                                </div>

                                <div className='tapex-acc-dropdown__list'>
                                    {tab_accounts.length === 0 && (
                                        <p className='tapex-acc-dropdown__empty'>
                                            No {active_tab} accounts available.
                                        </p>
                                    )}
                                    {tab_accounts.map(account => (
                                        <button
                                            key={account.loginid}
                                            role='menuitem'
                                            className={classNames('tapex-acc-dropdown__account', {
                                                'tapex-acc-dropdown__account--active': account.is_active,
                                            })}
                                            onClick={() =>
                                                !account.is_active && handleAccountSelect(account.loginid)
                                            }
                                        >
                                            <span className='tapex-acc-dropdown__loginid'>{account.loginid}</span>
                                            <span className='tapex-acc-dropdown__balance'>
                                                {account.currency
                                                    ? `${account.balance} ${account.currency}`
                                                    : 'No currency assigned'}
                                            </span>
                                        </button>
                                    ))}
                                </div>

                                <div className='tapex-acc-dropdown__footer'>
                                    <button className='tapex-acc-dropdown__logout' onClick={handleLogout}>
                                        Log out
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                ) : (
                    <button
                        className='tapex-topbar__connect'
                        onClick={handleConnect}
                        disabled={isAuthorizing}
                    >
                        {isAuthorizing ? 'Connecting…' : 'Connect Deriv Account'}
                    </button>
                )}
            </div>
        </div>
    );
});
