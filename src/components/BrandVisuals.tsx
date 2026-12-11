import React from 'react';
import { CountryCode, PaymentMethod } from '../data/dingData';

export const CountryFlag: React.FC<{ code: CountryCode; className?: string }> = ({
  code,
  className = 'w-7 h-5 rounded-sm shrink-0 border border-black/10',
}) => {
  switch (code) {
    case 'ET':
      return (
        <svg className={className} viewBox="0 0 28 20" fill="none" aria-hidden="true">
          <rect width="28" height="6.67" fill="#078930" />
          <rect y="6.67" width="28" height="6.66" fill="#FCDD09" />
          <rect y="13.33" width="28" height="6.67" fill="#DA121A" />
          <circle cx="14" cy="10" r="4.2" fill="#0F47AF" />
          <polygon
            points="14,6.6 14.9,9.2 17.6,9.2 15.4,10.8 16.2,13.4 14,11.8 11.8,13.4 12.6,10.8 10.4,9.2 13.1,9.2"
            fill="#FCDD09"
          />
        </svg>
      );
    case 'MX':
      return (
        <svg className={className} viewBox="0 0 28 20" fill="none" aria-hidden="true">
          <rect width="9.33" height="20" fill="#006847" />
          <rect x="9.33" width="9.34" height="20" fill="#FFFFFF" />
          <rect x="18.67" width="9.33" height="20" fill="#CE1126" />
          <circle cx="14" cy="10" r="2.2" fill="#8C6239" />
        </svg>
      );
    case 'IN':
      return (
        <svg className={className} viewBox="0 0 28 20" fill="none" aria-hidden="true">
          <rect width="28" height="6.67" fill="#FF9933" />
          <rect y="6.67" width="28" height="6.66" fill="#FFFFFF" />
          <rect y="13.33" width="28" height="6.67" fill="#138808" />
          <circle cx="14" cy="10" r="2.4" stroke="#000080" strokeWidth="1" />
        </svg>
      );
    case 'PH':
      return (
        <svg className={className} viewBox="0 0 28 20" fill="none" aria-hidden="true">
          <rect width="28" height="10" fill="#0038A8" />
          <rect y="10" width="28" height="10" fill="#CE1126" />
          <polygon points="0,0 13,10 0,20" fill="#FFFFFF" />
          <circle cx="4.8" cy="10" r="2.1" fill="#FCD116" />
        </svg>
      );
    case 'SD':
      return (
        <svg className={className} viewBox="0 0 28 20" fill="none" aria-hidden="true">
          <rect width="28" height="6.67" fill="#D21034" />
          <rect y="6.67" width="28" height="6.66" fill="#FFFFFF" />
          <rect y="13.33" width="28" height="6.67" fill="#000000" />
          <polygon points="0,0 11,10 0,20" fill="#007229" />
        </svg>
      );
    case 'EG':
      return (
        <svg className={className} viewBox="0 0 28 20" fill="none" aria-hidden="true">
          <rect width="28" height="6.67" fill="#CE1126" />
          <rect y="6.67" width="28" height="6.66" fill="#FFFFFF" />
          <rect y="13.33" width="28" height="6.67" fill="#000000" />
          <circle cx="14" cy="10" r="1.8" fill="#C09300" />
        </svg>
      );
    case 'NG':
      return (
        <svg className={className} viewBox="0 0 28 20" fill="none" aria-hidden="true">
          <rect width="9.33" height="20" fill="#008751" />
          <rect x="9.33" width="9.34" height="20" fill="#FFFFFF" />
          <rect x="18.67" width="9.33" height="20" fill="#008751" />
        </svg>
      );
    case 'US':
      return (
        <svg className={className} viewBox="0 0 28 20" fill="none" aria-hidden="true">
          <rect width="28" height="20" fill="#FFFFFF" />
          <rect width="28" height="2.8" fill="#B22234" />
          <rect y="5.6" width="28" height="2.8" fill="#B22234" />
          <rect y="11.2" width="28" height="2.8" fill="#B22234" />
          <rect y="16.8" width="28" height="3.2" fill="#B22234" />
          <rect width="12.5" height="11.2" fill="#3C3B6E" />
          <circle cx="3.5" cy="3" r="0.8" fill="#FFFFFF" />
          <circle cx="6.5" cy="3" r="0.8" fill="#FFFFFF" />
          <circle cx="9.5" cy="3" r="0.8" fill="#FFFFFF" />
          <circle cx="5" cy="5.6" r="0.8" fill="#FFFFFF" />
          <circle cx="8" cy="5.6" r="0.8" fill="#FFFFFF" />
          <circle cx="3.5" cy="8.2" r="0.8" fill="#FFFFFF" />
          <circle cx="6.5" cy="8.2" r="0.8" fill="#FFFFFF" />
          <circle cx="9.5" cy="8.2" r="0.8" fill="#FFFFFF" />
        </svg>
      );
    case 'GB':
      return (
        <svg className={className} viewBox="0 0 28 20" fill="none" aria-hidden="true">
          <rect width="28" height="20" fill="#012169" />
          <path d="M0 0L28 20M28 0L0 20" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M0 0L28 20M28 0L0 20" stroke="#C8102E" strokeWidth="1.4" />
          <path d="M14 0V20M0 10H28" stroke="#FFFFFF" strokeWidth="5" />
          <path d="M14 0V20M0 10H28" stroke="#C8102E" strokeWidth="2.8" />
        </svg>
      );
  }
};

export const PaymentMethodIcon: React.FC<{ method: PaymentMethod }> = ({ method }) => {
  if (method === 'Visa / Card') {
    return (
      <svg className="w-6 h-4 shrink-0" viewBox="0 0 36 24" fill="none" aria-hidden="true">
        <rect width="36" height="24" rx="4" fill="#1A1F71" />
        <circle cx="22" cy="12" r="5" fill="#EB001B" fillOpacity="0.9" />
        <circle cx="27" cy="12" r="5" fill="#F79E1B" fillOpacity="0.9" />
        <path
          d="M7 15.5L8.6 8.5H10.5L8.9 15.5H7ZM13.5 8.5L11.8 15.5H10.1L11.8 8.5H13.5Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }
  if (method === 'PayPal') {
    return (
      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M7.5 20H4.5L6.8 5H13.2C16.2 5 18 6.5 17.5 9.5C17 12.6 14.8 14 11.8 14H9.4L8.5 20H7.5Z"
          fill="#003087"
        />
        <path
          d="M10.5 21H8.2L10 9H15.2C17.6 9 19 10.2 18.6 12.6C18.2 15 16.4 16.2 14 16.2H11.8L11 21H10.5Z"
          fill="#0079C1"
        />
      </svg>
    );
  }
  if (method === 'Apple Pay') {
    return (
      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M16.4 12.7c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.7-1.3-.1-2.5.8-3.1.8-.6 0-1.6-.7-2.7-.7-1.4 0-2.7.8-3.4 2.1-1.5 2.6-.4 6.4 1 8.5.7 1 1.5 2.1 2.6 2.1 1 0 1.4-.7 2.7-.7 1.2 0 1.6.7 2.7.7 1.1 0 1.8-1 2.5-2 .8-1.2 1.1-2.3 1.1-2.4-.1 0-2.2-.9-2.2-3.5zM14.3 6.3c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 2-.5 2.5-1.2z" />
      </svg>
    );
  }
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4c-.2 1.2-.9 2.3-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"
        fill="#4285F4"
      />
      <path
        d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6C4.8 19.9 8.1 22 12 22z"
        fill="#34A853"
      />
      <path
        d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1C2.4 8.8 2 10.4 2 12s.4 3.2 1.1 4.6L6.4 14z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9C17 2.9 14.7 2 12 2 8.1 2 4.8 4.1 3.1 7.4L6.4 10c.8-2.3 3-4.1 5.6-4.1z"
        fill="#EA4335"
      />
    </svg>
  );
};

export const CardBrandLogo: React.FC<{ brand: 'VISA' | 'MASTERCARD' | 'AMEX' | 'DEFAULT' }> = ({
  brand,
}) => {
  if (brand === 'MASTERCARD') {
    return (
      <svg className="h-6 w-auto" viewBox="0 0 40 24" fill="none" aria-hidden="true">
        <circle cx="14" cy="12" r="9" fill="#EB001B" fillOpacity="0.92" />
        <circle cx="26" cy="12" r="9" fill="#F79E1B" fillOpacity="0.92" />
      </svg>
    );
  }
  if (brand === 'AMEX') {
    return (
      <svg className="h-6 w-auto" viewBox="0 0 64 24" fill="none" aria-hidden="true">
        <rect width="64" height="24" rx="4" fill="#2E77BC" />
        <text
          x="8"
          y="16.5"
          fill="#FFFFFF"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="800"
          fontSize="12"
          letterSpacing="1"
        >
          AMEX
        </text>
      </svg>
    );
  }
  return (
    <svg className="h-6 w-auto" viewBox="0 0 64 24" fill="none" aria-hidden="true">
      <text
        x="0"
        y="18"
        fill="#FFFFFF"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontWeight="800"
        fontSize="18"
        letterSpacing="1"
      >
        VISA
      </text>
    </svg>
  );
};

export const EmvChipIcon: React.FC = () => (
  <svg className="w-9 h-7" viewBox="0 0 36 28" fill="none" aria-hidden="true">
    <rect width="36" height="28" rx="4" fill="#D4AF37" />
    <path
      d="M12 0V28M24 0V28M0 10H12M24 10H36M0 18H12M24 18H36"
      stroke="#8C6D1F"
      strokeWidth="1.2"
    />
  </svg>
);
