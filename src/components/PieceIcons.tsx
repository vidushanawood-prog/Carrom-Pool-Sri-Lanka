import React from 'react';
import type { AvatarId, StrikerSkinId } from '../game/types';

export const CarromTitleEmblem: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 340 84"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="Carrom Royal"
    role="img"
  >
    <g transform="translate(40, 42)">
      <circle cx="0" cy="0" r="33" fill="#2A140B" stroke="#F5C95B" strokeWidth="2.4" />
      <circle cx="0" cy="0" r="26" stroke="#E11D48" strokeWidth="1.3" strokeDasharray="3 3" />
      <path
        d="M0 -24 L5.5 -5.5 L24 0 L5.5 5.5 L0 24 L-5.5 5.5 L-24 0 L-5.5 -5.5 Z"
        fill="#E11D48"
        stroke="#FDE68A"
        strokeWidth="0.9"
      />
      <path
        d="M-16 -16 L-3 -5 L0 -12 L3 -5 L16 -16 L5 -3 L12 0 L5 3 L16 16 L3 5 L0 12 L-3 5 L-16 16 L-5 3 L-12 0 L-5 -3 Z"
        fill="#F5C95B"
      />
      <circle cx="0" cy="0" r="7" fill="#FFFDF7" stroke="#2A140B" strokeWidth="1.8" />
      <circle cx="0" cy="0" r="2.8" fill="#E11D48" />
    </g>

    <text
      x="88"
      y="41"
      fill="#FFF8E7"
      fontFamily="Fraunces, Georgia, serif"
      fontWeight="700"
      fontSize="31"
      letterSpacing="0.02em"
    >
      Carrom Royal
    </text>
    <line x1="89" y1="51" x2="318" y2="51" stroke="#F5C95B" strokeWidth="1.3" opacity="0.65" />
    <text
      x="89"
      y="67"
      fill="#E6C27A"
      fontFamily="Plus Jakarta Sans, sans-serif"
      fontWeight="600"
      fontSize="12"
      letterSpacing="0.16em"
    >
      PRO TOURNAMENT POOL
    </text>
  </svg>
);

export const WhiteCoinIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="10.2" fill="#F5E9CE" stroke="#6E5232" strokeWidth="1.5" />
    <circle cx="12" cy="12" r="6.8" fill="none" stroke="#9B7A4E" strokeWidth="1.1" />
    <circle cx="12" cy="12" r="3.4" fill="none" stroke="#9B7A4E" strokeWidth="1" />
    <ellipse cx="9.2" cy="8.6" rx="3.5" ry="1.8" fill="#FFFFFF" opacity="0.82" transform="rotate(-25 9.2 8.6)" />
  </svg>
);

export const BlackCoinIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="10.2" fill="#232020" stroke="#080707" strokeWidth="1.5" />
    <circle cx="12" cy="12" r="6.8" fill="none" stroke="#F8FAFC" strokeOpacity="0.28" strokeWidth="1.1" />
    <circle cx="12" cy="12" r="3.4" fill="none" stroke="#F8FAFC" strokeOpacity="0.2" strokeWidth="1" />
    <ellipse cx="9.2" cy="8.6" rx="3.4" ry="1.7" fill="#FFFFFF" opacity="0.34" transform="rotate(-25 9.2 8.6)" />
  </svg>
);

export const QueenCoinIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="10.2" fill="#E11D48" stroke="#5B0A11" strokeWidth="1.5" />
    <circle cx="12" cy="12" r="6.8" fill="none" stroke="#FDE072" strokeOpacity="0.88" strokeWidth="1.2" />
    <path
      d="M12 7.2 L13.4 10.2 L16.6 10.6 L14.2 12.7 L14.8 15.9 L12 14.2 L9.2 15.9 L9.8 12.7 L7.4 10.6 L10.6 10.2 Z"
      fill="#FDE072"
    />
    <ellipse cx="9" cy="8.2" rx="3" ry="1.4" fill="#FFFFFF" opacity="0.4" transform="rotate(-25 9 8.2)" />
  </svg>
);

export const GoldCoinIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#F59E0B" stroke="#92400E" strokeWidth="1.6" />
    <circle cx="12" cy="12" r="7.2" fill="#FDE047" stroke="#D97706" strokeWidth="1" />
    <path d="M12 7.5 L14.8 12 L12 16.5 L9.2 12 Z" fill="#B45309" />
    <ellipse cx="9.2" cy="8.5" rx="2.6" ry="1.2" fill="#FFFFFF" opacity="0.7" transform="rotate(-25 9.2 8.5)" />
  </svg>
);

export const StrikerSkinPreview: React.FC<{
  skin: StrikerSkinId;
  className?: string;
}> = ({ skin, className = 'w-10 h-10' }) => {
  if (skin === 'dragon-gold') {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="#EAB308" stroke="#713F12" strokeWidth="2" />
        <circle cx="20" cy="20" r="13.5" fill="#1C1410" stroke="#FEF08A" strokeWidth="1.5" />
        <path
          d="M20 9 L22.8 15.6 L29.5 14 L25 19.6 L30.5 23.5 L23.4 24.4 L22.5 31 L19.5 25 L14 29 L15.5 22 L9.5 20 L15.8 17.5 L14 11.5 L19.2 15 Z"
          fill="#F59E0B"
        />
        <circle cx="20" cy="20" r="3.4" fill="#DC2626" />
        <ellipse cx="14.5" cy="13.5" rx="5.5" ry="2.6" fill="#FFFFFF" opacity="0.42" transform="rotate(-25 14.5 13.5)" />
      </svg>
    );
  }
  if (skin === 'neon-cyber') {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.2" />
        <circle cx="20" cy="20" r="13" fill="none" stroke="#10B981" strokeWidth="2.6" strokeDasharray="14 6" />
        <circle cx="20" cy="20" r="7.5" fill="none" stroke="#22D3EE" strokeWidth="1.6" />
        <line x1="20" y1="8" x2="20" y2="14" stroke="#67E8F9" strokeWidth="2" />
        <line x1="20" y1="26" x2="20" y2="32" stroke="#67E8F9" strokeWidth="2" />
        <line x1="8" y1="20" x2="14" y2="20" stroke="#67E8F9" strokeWidth="2" />
        <line x1="26" y1="20" x2="32" y2="20" stroke="#67E8F9" strokeWidth="2" />
        <circle cx="20" cy="20" r="3.2" fill="#34D399" />
      </svg>
    );
  }
  if (skin === 'royal-ruby') {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="#E11D48" stroke="#F8FAFC" strokeWidth="2" />
        <circle cx="20" cy="20" r="13" fill="none" stroke="#FDE68A" strokeWidth="2" />
        <path
          d="M20 9.5 L22.5 16 L29 14.8 L24.5 20 L29 25.2 L22.5 24 L20 30.5 L17.5 24 L11 25.2 L15.5 20 L11 14.8 L17.5 16 Z"
          fill="#FFFBEB"
        />
        <circle cx="20" cy="20" r="3.5" fill="#BE123C" />
        <ellipse cx="14.5" cy="13.5" rx="5.2" ry="2.5" fill="#FFFFFF" opacity="0.45" transform="rotate(-25 14.5 13.5)" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#F6EDDB" stroke="#4D3722" strokeWidth="2" />
      <circle cx="20" cy="20" r="13" fill="none" stroke="#0F766E" strokeWidth="2.8" />
      <circle cx="20" cy="20" r="8" fill="none" stroke="#D99B29" strokeWidth="1.6" />
      <circle cx="20" cy="20" r="3.2" fill="#C81E2B" />
      <ellipse cx="14.5" cy="13.5" rx="5.5" ry="2.6" fill="#FFFFFF" opacity="0.6" transform="rotate(-25 14.5 13.5)" />
    </svg>
  );
};

export const PlayerAvatarSvg: React.FC<{
  avatarId: AvatarId | 'ai';
  className?: string;
}> = ({ avatarId, className = 'w-9 h-9' }) => {
  if (avatarId === 'ai') {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <circle cx="20" cy="20" r="19" fill="#1E293B" stroke="#64748B" strokeWidth="1.5" />
        <rect x="10" y="13" width="20" height="14" rx="4" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.8" />
        <circle cx="15.5" cy="20" r="2.4" fill="#38BDF8" />
        <circle cx="24.5" cy="20" r="2.4" fill="#38BDF8" />
        <line x1="20" y1="8" x2="20" y2="13" stroke="#38BDF8" strokeWidth="1.8" />
        <circle cx="20" cy="7.5" r="2" fill="#F59E0B" />
      </svg>
    );
  }
  if (avatarId === 'tiger') {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <circle cx="20" cy="20" r="19" fill="#451A03" stroke="#F59E0B" strokeWidth="1.5" />
        <circle cx="12" cy="13" r="4" fill="#F59E0B" />
        <circle cx="28" cy="13" r="4" fill="#F59E0B" />
        <circle cx="20" cy="21" r="10.5" fill="#F59E0B" />
        <path d="M16 14 L18 17 M24 14 L22 17 M20 11 L20 15" stroke="#451A03" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="16" cy="20" r="1.8" fill="#1C1917" />
        <circle cx="24" cy="20" r="1.8" fill="#1C1917" />
        <path d="M18 24 L20 22.5 L22 24 L20 26 Z" fill="#7C2D12" />
      </svg>
    );
  }
  if (avatarId === 'falcon') {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <circle cx="20" cy="20" r="19" fill="#0C2444" stroke="#38BDF8" strokeWidth="1.5" />
        <path d="M9 22 C12 13, 28 13, 31 22 L25 29 L20 25 L15 29 Z" fill="#38BDF8" />
        <path d="M16 21 L20 27 L24 21 Z" fill="#FACC15" />
        <circle cx="15.5" cy="18.5" r="1.7" fill="#0F172A" />
        <circle cx="24.5" cy="18.5" r="1.7" fill="#0F172A" />
      </svg>
    );
  }
  if (avatarId === 'phoenix') {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <circle cx="20" cy="20" r="19" fill="#4C0519" stroke="#FB7185" strokeWidth="1.5" />
        <path d="M20 8 C26 14, 30 20, 26 29 C23 25, 20 26, 20 31 C20 26, 17 25, 14 29 C10 20, 14 14, 20 8 Z" fill="#F43F5E" />
        <path d="M20 14 C23 18, 24 21, 20 26 C16 21, 17 18, 20 14 Z" fill="#FDE047" />
      </svg>
    );
  }
  // Crown Ace
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill="#172554" stroke="#F5C95B" strokeWidth="1.5" />
      <path d="M10 26 L12 15 L17 20 L20 12 L23 20 L28 15 L30 26 Z" fill="#F5C95B" stroke="#FEF08A" strokeWidth="1" strokeLinejoin="round" />
      <rect x="11" y="26" width="18" height="3.2" rx="1.4" fill="#D97706" />
    </svg>
  );
};
