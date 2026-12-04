type TBrandLogoProps = {
    width?: number;
    height?: number;
    fill?: string;
    className?: string;
};

/**
 * TapEx brand logo: a "T" tick mark inside a rounded square + wordmark.
 */
export const BrandLogo = ({
    width = 120,
    height = 32,
    fill = 'currentColor',
    className = ''
}: TBrandLogoProps) => {
    return (
        <svg
            width={width}
            height={height}
            viewBox="0 0 120 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
            aria-label="TapEx"
        >
            <rect x="1" y="4" width="24" height="24" rx="6" fill="#0aa116" />
            <path
                d="M7 10h12M13 10v11"
                stroke="#ffffff"
                strokeWidth="2.6"
                strokeLinecap="round"
            />
            <text
                x="32"
                y="21"
                fontFamily="system-ui, -apple-system, sans-serif"
                fontSize="15"
                fontWeight="700"
                fill={fill}
                letterSpacing="0.3"
            >
                TapEx
            </text>
        </svg>
    );
};
