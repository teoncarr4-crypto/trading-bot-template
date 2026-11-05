import { useCallback, useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { generateOAuthURL } from '@/components/shared';
import { useApiBase } from '@/hooks/useApiBase';
import { useLogout } from '@/hooks/useLogout';
import { useStore } from '@/hooks/useStore';
import { navigateToTransfer } from '@/utils/transfer-utils';
import { Activity, BarChart3, BookOpen } from 'lucide-react';
import HeaderView from './Header';
import type { NavLink } from './types';

const defaultNavLinks: NavLink[] = [
    { label: 'Bot Builder', href: '/#bot-builder', icon: <Activity size={18} />, isActive: true },
    { label: 'Charts', href: '/#chart', icon: <BarChart3 size={18} /> },
    { label: 'Tutorials', href: '/#tutorials', icon: <BookOpen size={18} /> },
];

export const ModularHeader = observer(() => {
    const { isAuthorizing, activeLoginid, setIsAuthorizing, authData } = useApiBase();
    const store = useStore();
    const { client } = store ?? {};
    const [authTimeout, setAuthTimeout] = useState(false);
    const isAccountRegenerating = client?.is_account_regenerating || false;

    const [isOAuthPending, setIsOAuthPending] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        return Boolean(params.get('code') && params.get('state'));
    });

    useEffect(() => {
        if (!isOAuthPending) return;
        if (activeLoginid) {
            setIsOAuthPending(false);
            return;
        }
        const timer = setTimeout(() => setIsOAuthPending(false), 30_000);
        return () => clearTimeout(timer);
    }, [isOAuthPending, activeLoginid]);

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('account_id')) {
            setIsAuthorizing(true);
        }
    }, [setIsAuthorizing]);

    useEffect(() => {
        if (isOAuthPending) return;
        const timer = setTimeout(() => {
            if (isAuthorizing && !activeLoginid) {
                setAuthTimeout(true);
                setIsAuthorizing(false);
            }
        }, 5000);
        if (activeLoginid || !isAuthorizing) {
            if (authTimeout) setAuthTimeout(false);
            clearTimeout(timer);
        }
        return () => clearTimeout(timer);
    }, [isAuthorizing, activeLoginid, setIsAuthorizing, authTimeout, isOAuthPending]);

    const handleSignup = useCallback(async () => {
        try {
            setIsAuthorizing(true);
            const oauthUrl = await generateOAuthURL('registration');
            if (oauthUrl) window.location.replace(oauthUrl);
            else setIsAuthorizing(false);
        } catch {
            setIsAuthorizing(false);
        }
    }, [setIsAuthorizing]);

    const handleLogin = useCallback(async () => {
        try {
            setIsAuthorizing(true);
            const oauthUrl = await generateOAuthURL();
            if (oauthUrl) window.location.replace(oauthUrl);
            else setIsAuthorizing(false);
        } catch {
            setIsAuthorizing(false);
        }
    }, [setIsAuthorizing]);

    const handleTransfer = useCallback(() => {
        const c = authData?.currency;
        if (!c) return;
        navigateToTransfer(c);
    }, [authData?.currency]);

    const handleLogout = useLogout();

    return (
        <HeaderView
            isAuthenticating={isAuthorizing && !authTimeout && !isOAuthPending}
            isLoggedIn={Boolean(activeLoginid)}
            isAccountRegenerating={isAccountRegenerating}
            shouldHideHeader={client?.should_hide_header ?? false}
            onLogin={handleLogin}
            onSignup={handleSignup}
            onLogout={handleLogout}
            onTransfer={handleTransfer}
            isLoggingOut={client?.is_logging_out ?? false}
            currency={authData?.currency}
            navLinks={defaultNavLinks}
        />
    );
});

export default ModularHeader;
