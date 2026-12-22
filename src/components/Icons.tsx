import type { TariffId } from '../utils/routing';

export function CarClassIcon({
  tariffId,
  className = 'w-12 h-7',
}: {
  tariffId: TariffId;
  className?: string;
}) {
  if (tariffId === 'business') {
    return (
      <svg viewBox="0 0 64 32" className={className} fill="none" aria-hidden="true">
        <path
          d="M7 22h50l-2-6.5-8.5-2.8L39 7.5H20L12.5 13 6 15.5 7 22Z"
          fill="#1C1C1E"
          className="dark:fill-[#2C2F36]"
        />
        <path d="M21 9.8h16.5l5.8 4H15.2l5.8-4Z" fill="#4B5563" />
        <rect x="46" y="16.2" width="6" height="2" rx="1" fill="#FCE000" />
        <rect x="8" y="16.2" width="4.5" height="2" rx="1" fill="#EF4444" />
        <circle cx="18" cy="22.5" r="5" fill="#111214" />
        <circle cx="18" cy="22.5" r="2.2" fill="#D1D5DB" />
        <circle cx="46" cy="22.5" r="5" fill="#111214" />
        <circle cx="46" cy="22.5" r="2.2" fill="#D1D5DB" />
      </svg>
    );
  }

  if (tariffId === 'minivan') {
    return (
      <svg viewBox="0 0 64 32" className={className} fill="none" aria-hidden="true">
        <path
          d="M6 22.5h52l-1.2-7.8-4.5-6.2C51.5 7.5 50 7 48.5 7H14.5C12.5 7 10.8 8.3 10 10.2L6.5 16 6 22.5Z"
          fill="#334155"
          className="dark:fill-[#64748B]"
        />
        <path d="M13 10h12v4.8H10.5L13 10Z" fill="#CBD5E1" />
        <rect x="27" y="10" width="12" height="4.8" rx="1" fill="#CBD5E1" />
        <path d="M41 10h8.5l2.8 4.8H41V10Z" fill="#CBD5E1" />
        <rect x="52" y="16.5" width="4" height="2" rx="1" fill="#FCE000" />
        <circle cx="17.5" cy="23" r="4.8" fill="#111214" />
        <circle cx="17.5" cy="23" r="2.1" fill="#E5E7EB" />
        <circle cx="46.5" cy="23" r="4.8" fill="#111214" />
        <circle cx="46.5" cy="23" r="2.1" fill="#E5E7EB" />
      </svg>
    );
  }

  const bodyFill =
    tariffId === 'start'
      ? '#FFFFFF'
      : tariffId === 'comfort'
      ? '#FCE000'
      : '#E5E7EB';
  const bodyStroke =
    tariffId === 'start'
      ? '#9CA3AF'
      : tariffId === 'comfort'
      ? '#D9B800'
      : '#6B7280';

  return (
    <svg viewBox="0 0 64 32" className={className} fill="none" aria-hidden="true">
      <path
        d="M8 22h48l-1.5-6-7.5-2.6L39.5 8H22L14 13.4 7.5 16 8 22Z"
        fill={bodyFill}
        stroke={bodyStroke}
        strokeWidth="1.2"
      />
      <path d="M23 10h15l5.5 3.8H17.5L23 10Z" fill="#374151" />
      {tariffId === 'comfort_plus' && (
        <rect x="14" y="17.5" width="32" height="2.4" rx="1.2" fill="#1C1C1E" />
      )}
      {tariffId === 'start' && (
        <rect x="27" y="5.5" width="9" height="2.6" rx="1" fill="#FCE000" stroke="#1C1C1E" strokeWidth="0.6" />
      )}
      <circle cx="18.5" cy="22.5" r="4.8" fill="#1C1C1E" />
      <circle cx="18.5" cy="22.5" r="2" fill="#F3F4F6" />
      <circle cx="45.5" cy="22.5" r="4.8" fill="#1C1C1E" />
      <circle cx="45.5" cy="22.5" r="2" fill="#F3F4F6" />
    </svg>
  );
}

export function YandexGoLogo({ className = 'h-6' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`}>
      <svg viewBox="0 0 28 28" className="w-7 h-7 shrink-0" aria-hidden="true">
        <rect width="28" height="28" rx="8" fill="#FCE000" />
        <path
          d="M15.4 6.5h-2.1c-2.6 0-4.4 1.8-4.4 4.4 0 2 1 3.4 2.8 4.2l-3.4 6.4h2.8l3.1-5.9h1.2v5.9h2.5V6.5h-2.5Zm0 6.8h-1.2c-1.5 0-2.6-.9-2.6-2.4s1-2.2 2.5-2.2h1.3v4.6Z"
          fill="#1C1C1E"
        />
      </svg>
      <span className="font-extrabold tracking-tight text-[19px] leading-none whitespace-nowrap">
        Yandex Go
      </span>
    </span>
  );
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  return (
    <div className={`relative overflow-hidden bg-neutral-200 dark:bg-neutral-800 ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={(e) => {
          const img = e.currentTarget;
          img.style.display = 'none';
          const fallback = img.nextElementSibling as HTMLElement | null;
          if (fallback) fallback.style.display = 'flex';
        }}
        className="w-full h-full object-cover"
      />
      <div
        style={{ display: 'none' }}
        className="absolute inset-0 items-center justify-center bg-gradient-to-br from-neutral-200 to-neutral-300 dark:from-neutral-800 dark:to-neutral-900 p-3 text-center"
      >
        <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
          {fallbackTitle ?? alt}
        </span>
      </div>
    </div>
  );
}
