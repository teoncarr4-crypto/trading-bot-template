import { observer } from 'mobx-react-lite';
import { Localize } from '@deriv-com/translations';
import { MenuItem, Text } from '@deriv-com/ui';
import { Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const MenuItems = observer(() => {
    const navigate = useNavigate();

    return (
        <MenuItem
            as='button'
            className='app-header__menu'
            onClick={() => navigate('/tapex')}
            leftComponent={<Activity size={16} />}
        >
            <Text>
                <Localize i18n_default_text='Digit Analyzer' />
            </Text>
        </MenuItem>
    );
});

export const TradershubLink = observer(() => {
    return null;
});

type MenuItemsType = typeof MenuItems & {
    TradershubLink: typeof TradershubLink;
};

(MenuItems as MenuItemsType).TradershubLink = TradershubLink;

export default MenuItems as MenuItemsType;
