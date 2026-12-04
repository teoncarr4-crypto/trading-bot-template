import React from 'react';
import { observer } from 'mobx-react-lite';
import { useNavigate } from 'react-router-dom';
import { generateOAuthURL } from '@/components/shared';
import { useApiBase } from '@/hooks/useApiBase';
import { useLogout } from '@/hooks/useLogout';
import { useStore } from '@/hooks/useStore';
import { BrandLogo } from '../app-logo/BrandLogo';
import './tapex-topbar.scss';

/**
 * Upper utility row: TapEx logo, Reports control, account controls.
 * Renders fully without authorization or WebSocket connection.
 */
export const TapExTopBar: React.FC = observer(() => {
    const { activeLoginid, authData, isAuthorizing } = useApiBase();
    const { client } = useStore() ?? {};
    const handleLogout = useLogout();
    const navigate = useNavigate();

    const is_logged_in = Boolean(activeLoginid);
    const currency = authData?.currency ?? '';

    const handleConnect = async () => {
        const oauthUrl = await generateOAuthURL();
        if (oauthUrl) {
            window.location.replace(oauthUrl);
        }
    };

    return (
        <div className='tapex-topbar'>
            <button className='tapex-topbar__logo' onClick={() => navigate('/')} aria-label='TapEx home'>
                <BrandLogo width={104} height={28} />
            </button>

            <div className='tapex-topbar__spacer' />

            <button className='tapex-topbar__reports' onClick={() => navigate('/dbot')} disabled={!is_logged_in}>
                Reports
            </button>

            <div className='tapex-topbar__account'>
                {is_logged_in ? (
                    <>
                        <span className='tapex-topbar__account-id'>{activeLoginid}</span>
                        {currency && <span className='tapex-topbar__balance'>{currency}</span>}
                        <button className='tapex-topbar__logout' onClick={handleLogout}>
                            Log out
                        </button>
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
