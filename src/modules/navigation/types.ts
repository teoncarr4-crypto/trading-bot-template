import { ReactNode } from 'react';

export interface NavLink {
    label: string;
    href: string;
    icon?: ReactNode;
    isActive?: boolean;
}

export interface HeaderProps {
    isAuthenticating: boolean;
    isLoggedIn: boolean;
    loginId?: string;
    currency?: string;
    balance?: string;
    isVirtual?: boolean;
    isAccountRegenerating: boolean;
    shouldHideHeader: boolean;
    onLogin: () => void;
    onSignup: () => void;
    onLogout: () => void;
    onTransfer: () => void;
    isLoggingOut: boolean;
    navLinks: NavLink[];
    rightSlot?: ReactNode;
    leftSlot?: ReactNode;
}
