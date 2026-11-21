
export default function Logo({ size = 34 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="10" fill="#1f1b3a" />
            <circle cx="12.5" cy="16" r="7" fill="#d9d2f5" />
            <circle cx="19.5" cy="16" r="7" fill="#cfebdd" style={{ mixBlendMode: 'screen' }} />
        </svg>
    );
}