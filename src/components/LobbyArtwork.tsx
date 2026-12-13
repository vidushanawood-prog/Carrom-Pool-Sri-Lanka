import React from 'react';

/** Faceted glowing blue diamond gem matching reference top bar */
export const GemIcon: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="gemTop" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#E0F7FF" />
        <stop offset="45%" stopColor="#4BC8FF" />
        <stop offset="100%" stopColor="#0E63E5" />
      </linearGradient>
      <linearGradient id="gemBot" x1="0" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stopColor="#2EA0FF" />
        <stop offset="100%" stopColor="#08328E" />
      </linearGradient>
    </defs>
    <polygon points="10,7 30,7 37,16 20,36 3,16" fill="url(#gemBot)" stroke="#09307A" strokeWidth="1.6" strokeLinejoin="round" />
    <polygon points="10,7 30,7 37,16 3,16" fill="url(#gemTop)" />
    <polygon points="14,7 26,7 29,16 11,16" fill="#A9EAFF" opacity="0.85" />
    <polygon points="11,16 29,16 20,36" fill="#2391F5" opacity="0.72" />
    <polygon points="20,16 29,16 20,36" fill="#0A45AE" opacity="0.65" />
    <path d="M12 10 L18 10 L15 15 Z" fill="#FFFFFF" opacity="0.9" />
    {/* Star glint */}
    <path d="M31 11 L32.2 13.8 L35 15 L32.2 16.2 L31 19 L29.8 16.2 L27 15 L29.8 13.8 Z" fill="#FFFFFF" opacity="0.95" />
  </svg>
);

/** Glossy gold crown coin matching reference top bar */
export const CrownCoinIcon: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="coinGrad" cx="35%" cy="28%" r="72%">
        <stop offset="0%" stopColor="#FFF7B3" />
        <stop offset="45%" stopColor="#FFD24A" />
        <stop offset="85%" stopColor="#DF9216" />
        <stop offset="100%" stopColor="#A55E08" />
      </radialGradient>
    </defs>
    <circle cx="20" cy="20" r="17.5" fill="url(#coinGrad)" stroke="#8B4806" strokeWidth="1.8" />
    <circle cx="20" cy="20" r="13.2" fill="none" stroke="#FFF4AA" strokeWidth="1.5" opacity="0.85" />
    <path
      d="M11.5 24.5 L12.5 16 L16.8 19.5 L20 13.8 L23.2 19.5 L27.5 16 L28.5 24.5 Z"
      fill="#FFF5BA"
      stroke="#B2680B"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <rect x="12" y="25" width="16" height="2.4" rx="1.2" fill="#FFF3B0" />
  </svg>
);

/** Gold 5-point star level badge */
export const LevelStarBadge: React.FC<{ level: number; className?: string }> = ({
  level,
  className = 'w-7 h-7',
}) => (
  <div className={`relative inline-flex items-center justify-center ${className}`}>
    <svg viewBox="0 0 40 40" className="w-full h-full drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)]" aria-hidden="true">
      <defs>
        <linearGradient id="starBadgeG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF5A8" />
          <stop offset="48%" stopColor="#F5BD38" />
          <stop offset="100%" stopColor="#B66B12" />
        </linearGradient>
      </defs>
      <polygon
        points="20,2.5 25.1,13.1 36.8,14.6 28.2,22.7 30.4,34.4 20,28.7 9.6,34.4 11.8,22.7 3.2,14.6 14.9,13.1"
        fill="url(#starBadgeG)"
        stroke="#6B3706"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
    <span className="absolute inset-0 flex items-center justify-center text-[11px] font-black text-[#492004] pt-[1px] font-mono-tabular">
      {level}
    </span>
  </div>
);

/** Player portrait silhouette inside classic light-blue tile */
export const PlayerAvatarArt: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="avBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#C4E2FF" />
        <stop offset="100%" stopColor="#8CC0F7" />
      </linearGradient>
      <linearGradient id="avBody" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4F96EE" />
        <stop offset="100%" stopColor="#2F72CF" />
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx="6" fill="url(#avBg)" />
    <circle cx="24" cy="18.5" r="8.5" fill="url(#avBody)" />
    <path d="M8 45 C8 34.5 15 29 24 29 C33 29 40 34.5 40 45 Z" fill="url(#avBody)" />
  </svg>
);

/** Paired coin + blue gem for Free Rewards card */
export const FreeRewardsArt: React.FC<{ className?: string }> = ({ className = 'w-11 h-7' }) => (
  <div className={`relative inline-flex items-center justify-center ${className}`} aria-hidden="true">
    <CrownCoinIcon className="w-6 h-6 -mr-1.5 relative z-10 drop-shadow-[0_2px_3px_rgba(0,0,0,0.5)]" />
    <GemIcon className="w-6 h-6 -ml-1 mt-0.5 drop-shadow-[0_2px_3px_rgba(0,0,0,0.5)]" />
  </div>
);

/** Golden bullseye target for Lucky Shot card */
export const LuckyShotArt: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="lsGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFF4A6" />
        <stop offset="55%" stopColor="#F5BD38" />
        <stop offset="100%" stopColor="#B86B0F" />
      </linearGradient>
    </defs>
    <circle cx="20" cy="20" r="13.5" fill="none" stroke="url(#lsGold)" strokeWidth="3.2" />
    <circle cx="20" cy="20" r="7.5" fill="none" stroke="url(#lsGold)" strokeWidth="2.4" />
    <circle cx="20" cy="20" r="3" fill="#FFF7BD" />
    <path d="M20 2.5 V9 M20 31 V37.5 M2.5 20 H9 M31 20 H37.5" stroke="#FFE989" strokeWidth="2.8" strokeLinecap="round" />
  </svg>
);

/** Golden 3-bar podium for Leaderboards card */
export const LeaderboardPodiumArt: React.FC<{ className?: string }> = ({ className = 'w-9 h-7' }) => (
  <svg viewBox="0 0 48 36" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="podGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFF7B3" />
        <stop offset="55%" stopColor="#F8C646" />
        <stop offset="100%" stopColor="#C47910" />
      </linearGradient>
    </defs>
    <rect x="4" y="16" width="11.5" height="17" rx="2.2" fill="url(#podGold)" stroke="#753C08" strokeWidth="1.5" />
    <rect x="18" y="6" width="12" height="27" rx="2.2" fill="url(#podGold)" stroke="#753C08" strokeWidth="1.5" />
    <rect x="32.5" y="20" width="11.5" height="13" rx="2.2" fill="url(#podGold)" stroke="#753C08" strokeWidth="1.5" />
  </svg>
);

/** Silver-rimmed purple star shield for Collect Rewards banner */
export const RoyalShieldBadge: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 44 46" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="shOuter" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#C7D2FE" />
      </linearGradient>
      <linearGradient id="shInner" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7C5CE6" />
        <stop offset="100%" stopColor="#3B258A" />
      </linearGradient>
    </defs>
    <path
      d="M22 3 L38 9 V23 C38 33 30.5 39.5 22 43 C13.5 39.5 6 33 6 23 V9 Z"
      fill="url(#shOuter)"
      stroke="#5A429E"
      strokeWidth="1.8"
    />
    <path
      d="M22 6.8 L34.2 11.4 V22.5 C34.2 30.5 28.4 35.8 22 38.8 C15.6 35.8 9.8 30.5 9.8 22.5 V11.4 Z"
      fill="url(#shInner)"
    />
    <circle cx="22" cy="22" r="8.4" fill="none" stroke="#EDE9FE" strokeWidth="1.8" />
    <polygon
      points="22,15.5 23.9,19.6 28.4,20.1 25,23.2 25.9,27.6 22,25.4 18.1,27.6 19,23.2 15.6,20.1 20.1,19.6"
      fill="#FFFFFF"
    />
  </svg>
);

/** Reusable 3D tilted mini wooden Carrom board base used on Mode Cards */
const MiniCarromBoardBase: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <g>
    {/* Board soft drop shadow */}
    <polygon points="20,56 79,34 119,61 60,88" fill="rgba(0,0,0,0.42)" />
    {/* 3D Side thickness */}
    <polygon points="18,46 60,78 60,85 18,53" fill="#4E2610" />
    <polygon points="60,78 118,52 118,59 60,85" fill="#3B1A0A" />
    {/* Outer Rosewood Frame */}
    <polygon points="18,46 77,24 118,52 60,78" fill="#824621" stroke="#3D1C0B" strokeWidth="1.6" strokeLinejoin="round" />
    {/* Inner Maple Surface */}
    <polygon points="26,46 76,28 110,51 60,72" fill="#E8C796" stroke="#6E3B1A" strokeWidth="1.1" />
    {/* Subtle diagonal arrows & center ring */}
    <ellipse cx="68" cy="49" rx="14" ry="8.5" fill="none" stroke="#9B3022" strokeWidth="1" opacity="0.65" />
    <line x1="34" y1="46" x2="54" y2="49" stroke="#5E351A" strokeWidth="0.9" opacity="0.6" />
    <line x1="101" y1="51" x2="82" y2="50" stroke="#5E351A" strokeWidth="0.9" opacity="0.6" />
    {/* 4 Recessed corner pockets */}
    <ellipse cx="30" cy="46" rx="3.4" ry="2.2" fill="#1C0E08" />
    <ellipse cx="76" cy="30" rx="3.4" ry="2.2" fill="#1C0E08" />
    <ellipse cx="106" cy="51" rx="3.4" ry="2.2" fill="#1C0E08" />
    <ellipse cx="60" cy="69" rx="3.4" ry="2.2" fill="#1C0E08" />
    {children}
  </g>
);

/** Mode 1: Play Disc Pool — 3D board with red & green glossy 3D pucks/pawns */
export const DiscPoolCardArt: React.FC<{ className?: string }> = ({ className = 'w-28 h-20' }) => (
  <svg viewBox="0 0 128 92" className={className} aria-hidden="true">
    <MiniCarromBoardBase>
      {/* Flat pucks */}
      <ellipse cx="64" cy="44" rx="6" ry="3.8" fill="#1F242D" stroke="#090B0E" strokeWidth="1" />
      <ellipse cx="58" cy="54" rx="6" ry="3.8" fill="#FAF2E1" stroke="#B69D74" strokeWidth="1" />
      {/* Sculpted Red Piece (top) */}
      <ellipse cx="56" cy="35" rx="12" ry="7.2" fill="#9E111B" />
      <ellipse cx="56" cy="32" rx="11.5" ry="6.6" fill="#EE2B3A" stroke="#7A0B14" strokeWidth="1" />
      <circle cx="56" cy="24" r="6.5" fill="#FF4B59" stroke="#9B101B" strokeWidth="1" />
      <circle cx="54" cy="22" r="2.2" fill="#FFB3B8" opacity="0.85" />
      {/* Sculpted Emerald Green Piece (front) */}
      <ellipse cx="78" cy="61" rx="14" ry="8.4" fill="#0B5F2B" />
      <ellipse cx="78" cy="57.5" rx="13.5" ry="7.8" fill="#21C05A" stroke="#0B5F2B" strokeWidth="1" />
      <circle cx="78" cy="48.5" r="7.4" fill="#32DE6E" stroke="#0B6D2F" strokeWidth="1" />
      <circle cx="75.5" cy="46" r="2.6" fill="#C4FFD8" opacity="0.85" />
    </MiniCarromBoardBase>
  </svg>
);

/** Mode 2: Play Carrom — 3D board with purple & gold 3D pucks + crimson queen */
export const ClassicCarromCardArt: React.FC<{ className?: string }> = ({ className = 'w-28 h-20' }) => (
  <svg viewBox="0 0 128 92" className={className} aria-hidden="true">
    <MiniCarromBoardBase>
      {/* Black & Red Queen pucks */}
      <ellipse cx="70" cy="44" rx="6" ry="3.8" fill="#1F242D" stroke="#090B0E" strokeWidth="1" />
      <ellipse cx="57" cy="55" rx="6.5" ry="4" fill="#E11D48" stroke="#881337" strokeWidth="1" />
      {/* Purple Piece (top) */}
      <ellipse cx="56" cy="34" rx="12" ry="7.2" fill="#4C1D95" />
      <ellipse cx="56" cy="31" rx="11.5" ry="6.6" fill="#8B5CF6" stroke="#4C1D95" strokeWidth="1" />
      <circle cx="56" cy="23" r="6.5" fill="#A78BFA" stroke="#5B21B6" strokeWidth="1" />
      <circle cx="54" cy="21" r="2.2" fill="#EDE9FE" opacity="0.85" />
      {/* Amber/Gold Piece (front) */}
      <ellipse cx="78" cy="60" rx="14" ry="8.4" fill="#9A4D06" />
      <ellipse cx="78" cy="56.5" rx="13.5" ry="7.8" fill="#F59E0B" stroke="#9A4D06" strokeWidth="1" />
      <circle cx="78" cy="47.5" r="7.4" fill="#FBBF24" stroke="#B45309" strokeWidth="1" />
      <circle cx="75.5" cy="45" r="2.6" fill="#FEF3C7" opacity="0.9" />
    </MiniCarromBoardBase>
  </svg>
);

/** Mode 3: Play Freestyle — 3D board with glossy 8 & 2 point blocks + pucks */
export const FreestyleCardArt: React.FC<{ className?: string }> = ({ className = 'w-28 h-20' }) => (
  <svg viewBox="0 0 128 92" className={className} aria-hidden="true">
    <MiniCarromBoardBase>
      {/* White, Red, Black pucks */}
      <ellipse cx="69" cy="52" rx="6.2" ry="3.9" fill="#FFF7E6" stroke="#BBA47A" strokeWidth="1" />
      <ellipse cx="86" cy="53" rx="6" ry="3.8" fill="#1F242D" stroke="#080A0E" strokeWidth="1" />
      <ellipse cx="62" cy="63" rx="7.2" ry="4.5" fill="#EA4335" stroke="#8C1810" strokeWidth="1" />
      {/* Green "8" Tile */}
      <g transform="translate(36,24) rotate(-14)">
        <rect x="0" y="0" width="22" height="22" rx="4.5" fill="#18A957" stroke="#0C5D2F" strokeWidth="1.8" />
        <text x="11" y="16.5" textAnchor="middle" fontSize="15" fontWeight="900" fill="#FFFFFF">8</text>
      </g>
      {/* Red "2" Tile */}
      <g transform="translate(65,18) rotate(-10)">
        <rect x="0" y="0" width="22" height="22" rx="4.5" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.8" />
        <text x="11" y="16.5" textAnchor="middle" fontSize="15" fontWeight="900" fill="#FFFFFF">2</text>
      </g>
    </MiniCarromBoardBase>
  </svg>
);

/** Mode 4: Play Event — CARROM CRICKET emblem with bats, ball, pucks */
export const CarromCricketCardArt: React.FC<{ className?: string }> = ({ className = 'w-28 h-20' }) => (
  <svg viewBox="0 0 132 86" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="ccBadge" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#9333EA" />
        <stop offset="100%" stopColor="#4C1D95" />
      </linearGradient>
    </defs>
    {/* Crossed Cricket Bats */}
    <g transform="translate(40,14) rotate(-30)">
      <rect x="0" y="12" width="12" height="36" rx="3" fill="#F3C16B" stroke="#7C4312" strokeWidth="1.6" />
      <rect x="3.5" y="0" width="5" height="14" rx="2" fill="#2563EB" stroke="#1E3A8A" strokeWidth="1.2" />
    </g>
    <g transform="translate(88,12) rotate(30)">
      <rect x="0" y="12" width="12" height="36" rx="3" fill="#F3C16B" stroke="#7C4312" strokeWidth="1.6" />
      <rect x="3.5" y="0" width="5" height="14" rx="2" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.2" />
    </g>
    {/* Black & White Pucks + Red Ball above ribbon */}
    <circle cx="56" cy="26" r="8.5" fill="#1E293B" stroke="#F8FAFC" strokeWidth="1.4" />
    <circle cx="77" cy="24" r="8.5" fill="#F8FAFC" stroke="#B91C1C" strokeWidth="1.8" />
    <circle cx="67" cy="14" r="5.2" fill="#DC2626" stroke="#FEE2E2" strokeWidth="1.1" />
    {/* Golden framed CARROM CRICKET crest */}
    <rect x="14" y="33" width="104" height="40" rx="10" fill="url(#ccBadge)" stroke="#FACC15" strokeWidth="2.8" />
    <text x="66" y="51" textAnchor="middle" fontSize="14.5" fontWeight="900" fill="#FDE047" stroke="#581C87" strokeWidth="0.6">
      CARROM
    </text>
    <text x="66" y="66.5" textAnchor="middle" fontSize="14" fontWeight="900" fill="#FFFFFF" stroke="#581C87" strokeWidth="0.6">
      CRICKET
    </text>
  </svg>
);

/** Left Rail 1: Teal & Gold Gift Box */
export const GiftBoxArt: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 44 44" className={className} aria-hidden="true">
    <rect x="7" y="18" width="30" height="20" rx="3" fill="#0E8899" stroke="#074B58" strokeWidth="1.8" />
    <rect x="5" y="12" width="34" height="8" rx="2.5" fill="#15B4C6" stroke="#074B58" strokeWidth="1.8" />
    <rect x="19" y="12" width="6" height="26" fill="#FACC15" stroke="#9A5B06" strokeWidth="1" />
    <path d="M22 12 C16 4 10 8 15 12 Z M22 12 C28 4 34 8 29 12 Z" fill="#FDE047" stroke="#9A5B06" strokeWidth="1.3" />
  </svg>
);

/** Left Rail 2: PRIZE SHOP emblem */
export const PrizeShopArt: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <polygon points="24,3 43,14 43,34 24,45 5,34 5,14" fill="#3B1670" stroke="#F59E0B" strokeWidth="2.4" />
    <polygon points="24,7 39,16 39,32 24,41 9,32 9,16" fill="#6D28D9" opacity="0.65" />
    <text x="24" y="23" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#FEF08A">PRIZE</text>
    <text x="24" y="34" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#FDE047">SHOP</text>
  </svg>
);

/** Left Rail 3: Golden Dragon Medallion */
export const DragonCoinArt: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 42 42" className={className} aria-hidden="true">
    <circle cx="14" cy="21" r="11" fill="#0F766E" stroke="#FBBF24" strokeWidth="1.8" />
    <circle cx="14" cy="21" r="6" fill="none" stroke="#FDE68A" strokeWidth="1.2" strokeDasharray="2 2" />
    <circle cx="26" cy="21" r="12.5" fill="#F59E0B" stroke="#78350F" strokeWidth="1.8" />
    <circle cx="26" cy="21" r="9" fill="#FEF08A" />
    <path d="M21 25 C21 17 31 15 31 20 C31 23 26 23 27 26 C24 27 21 26 21 25 Z" fill="#451A03" />
  </svg>
);

/** Left Rail 4: 3 Booster Card Packs */
export const BoosterPacksArt: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 44 42" className={className} aria-hidden="true">
    <rect x="4" y="10" width="13" height="24" rx="2.5" fill="#2563EB" stroke="#1E3A8A" strokeWidth="1.5" transform="rotate(-10 10 22)" />
    <rect x="27" y="10" width="13" height="24" rx="2.5" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.5" transform="rotate(10 33 22)" />
    <rect x="15" y="7" width="14" height="27" rx="2.5" fill="#7C3AED" stroke="#3B0764" strokeWidth="1.6" />
    <polygon points="22,14 23.6,18 28,18.4 24.7,21.2 25.6,25.5 22,23.3 18.4,25.5 19.3,21.2 16,18.4 20.4,18" fill="#FDE047" />
  </svg>
);

/** Left Rail 5: Silver Film Reel */
export const FilmReelArt: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 42 42" className={className} aria-hidden="true">
    <circle cx="21" cy="21" r="16" fill="#E2E8F0" stroke="#475569" strokeWidth="2.2" />
    <circle cx="21" cy="21" r="4" fill="#334155" />
    <circle cx="21" cy="11" r="3.4" fill="#334155" />
    <circle cx="21" cy="31" r="3.4" fill="#334155" />
    <circle cx="11" cy="21" r="3.4" fill="#334155" />
    <circle cx="31" cy="21" r="3.4" fill="#334155" />
  </svg>
);

/** Right Rail 1: SPIN Fortune Wheel */
export const SpinWheelArt: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <circle cx="24" cy="24" r="20" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
    <circle cx="24" cy="24" r="16.5" fill="#FFFFFF" />
    {/* 4 blue wedges */}
    <path d="M24,24 L24,7.5 A16.5,16.5 0 0,1 35.7,12.3 Z" fill="#1D6BE8" />
    <path d="M24,24 L40.5,24 A16.5,16.5 0 0,1 35.7,35.7 Z" fill="#1D6BE8" />
    <path d="M24,24 L24,40.5 A16.5,16.5 0 0,1 12.3,35.7 Z" fill="#1D6BE8" />
    <path d="M24,24 L7.5,24 A16.5,16.5 0 0,1 12.3,12.3 Z" fill="#1D6BE8" />
    <circle cx="24" cy="24" r="4.5" fill="#FACC15" stroke="#78350F" strokeWidth="1.5" />
    <polygon points="24,2 20,10 28,10" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.2" />
  </svg>
);

/** Right Rail 2: Golden Treasure Chest */
export const TreasureChestArt: React.FC<{ className?: string }> = ({ className = 'w-10 h-9' }) => (
  <svg viewBox="0 0 46 38" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="chGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFF08A" />
        <stop offset="55%" stopColor="#F5B427" />
        <stop offset="100%" stopColor="#A96009" />
      </linearGradient>
    </defs>
    <rect x="5" y="13" width="36" height="21" rx="3" fill="url(#chGold)" stroke="#633207" strokeWidth="1.8" />
    <path d="M5 14 C5 6 41 6 41 14 Z" fill="#FFE675" stroke="#633207" strokeWidth="1.8" />
    <rect x="4" y="13" width="38" height="4" fill="#D97706" stroke="#633207" strokeWidth="1" />
    <rect x="19" y="13" width="8" height="10" rx="2" fill="#FEF08A" stroke="#633207" strokeWidth="1.5" />
    <circle cx="23" cy="17.5" r="1.8" fill="#451A03" />
  </svg>
);

/** Header Mail / Inbox crisp envelope icon with distinct V-flap */
export const MailEnvelopeIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 32 24" className={className} aria-hidden="true">
    <rect x="2" y="2.5" width="28" height="19" rx="3" fill="#FFF3DC" stroke="#4D240E" strokeWidth="2.2" />
    <path d="M3.5 4.2 L16 14 L28.5 4.2" fill="none" stroke="#4D240E" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3.5 19.8 L11.5 12.2 M28.5 19.8 L20.5 12.2" stroke="#9B6138" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

/** Right Rail 3: NO ADS! Badge */
export const NoAdsArt: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 46 46" className={className} aria-hidden="true">
    <circle cx="23" cy="23" r="19" fill="#581C87" stroke="#F59E0B" strokeWidth="2.4" />
    <g transform="rotate(-8 23 23)">
      <rect x="10.5" y="15" width="25" height="16" rx="3" fill="#FDE047" stroke="#92400E" strokeWidth="1.5" />
      <text x="23" y="27" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#78350F">AD</text>
    </g>
    <circle cx="23" cy="23" r="15.2" fill="none" stroke="#FF2B3A" strokeWidth="4" />
    <line x1="12" y1="12" x2="34" y2="34" stroke="#FF2B3A" strokeWidth="4.2" strokeLinecap="round" />
  </svg>
);

/** Right Rail 4: CINEMA Party */
export const CinemaPartyArt: React.FC<{ className?: string }> = ({ className = 'w-11 h-10' }) => (
  <svg viewBox="0 0 48 44" className={className} aria-hidden="true">
    {/* Film reel back-left */}
    <circle cx="15" cy="22" r="10" fill="#94A3B8" stroke="#1E293B" strokeWidth="1.6" />
    <circle cx="15" cy="22" r="3" fill="#1E293B" />
    {/* Popcorn bucket center */}
    <polygon points="20,16 36,16 33,35 23,35" fill="#FFFFFF" stroke="#B91C1C" strokeWidth="1.6" />
    <rect x="24" y="16" width="3" height="19" fill="#DC2626" />
    <rect x="30" y="16" width="2.8" height="19" fill="#DC2626" />
    <circle cx="24" cy="13" r="3.5" fill="#FEF08A" />
    <circle cx="29" cy="11.5" r="4" fill="#FDE047" />
    <circle cx="33.5" cy="14" r="3" fill="#FEF08A" />
  </svg>
);

/** Right Rail 5: CLUB Golden Eagle Shield */
export const ClubEagleArt: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 46 46" className={className} aria-hidden="true">
    <path
      d="M23 4 L39 11 V24 C39 33 32 39 23 43 C14 39 7 33 7 24 V11 Z"
      fill="#FACC15"
      stroke="#78350F"
      strokeWidth="2.2"
    />
    <path
      d="M23 8 L35 13.5 V23.5 C35 30.5 29.8 35.4 23 38.5 C16.2 35.4 11 30.5 11 23.5 V13.5 Z"
      fill="#FDE047"
    />
    {/* Crisp Eagle Silhouette */}
    <path
      d="M15 21 C18 17 22 16 26 17 L31 19 L27 21 C29 24 28 29 23 31 C19 29 17 25 15 21 Z"
      fill="#1C1917"
    />
  </svg>
);

/** Right Rail 6: ALBUM Purple Star Cards */
export const StickerAlbumArt: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 46 44" className={className} aria-hidden="true">
    <rect x="5" y="10" width="16" height="24" rx="3" fill="#6D28D9" stroke="#F8FAFC" strokeWidth="1.4" transform="rotate(-12 13 22)" />
    <rect x="25" y="10" width="16" height="24" rx="3" fill="#6D28D9" stroke="#F8FAFC" strokeWidth="1.4" transform="rotate(12 33 22)" />
    <rect x="14" y="6" width="18" height="28" rx="3.5" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="1.8" />
    <polygon
      points="23,12.5 25.2,17.4 30.5,18 26.5,21.5 27.6,26.8 23,24.1 18.4,26.8 19.5,21.5 15.5,18 20.8,17.4"
      fill="#FDE047"
    />
  </svg>
);

/** Bottom Nav Icons matching reference silhouettes */
export const NavHomeIcon: React.FC<{ active?: boolean; className?: string }> = ({ active, className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <path
      d="M4 17 L18 5 L32 17 H27.5 V31 H21 V22.5 H15 V31 H8.5 V17 Z"
      fill={active ? '#FFF7DF' : '#E7BE96'}
      stroke="#5C2D12"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
);

export const NavFriendsIcon: React.FC<{ active?: boolean; className?: string }> = ({ active, className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <circle cx="11" cy="14" r="4.2" fill={active ? '#FFF7DF' : '#D9AA82'} stroke="#5C2D12" strokeWidth="1.5" />
    <path d="M4.5 28 C4.5 22.8 7.5 20.5 11 20.5 C14.5 20.5 17 22.8 17 28 Z" fill={active ? '#FFF7DF' : '#D9AA82'} stroke="#5C2D12" strokeWidth="1.5" />
    <circle cx="25" cy="14" r="4.2" fill={active ? '#FFF7DF' : '#D9AA82'} stroke="#5C2D12" strokeWidth="1.5" />
    <path d="M19 28 C19 22.8 21.5 20.5 25 20.5 C28.5 20.5 31.5 22.8 31.5 28 Z" fill={active ? '#FFF7DF' : '#D9AA82'} stroke="#5C2D12" strokeWidth="1.5" />
    <circle cx="18" cy="12" r="5" fill={active ? '#FFFFFF' : '#EBC39D'} stroke="#5C2D12" strokeWidth="1.6" />
    <path d="M10.5 30 C10.5 23.8 13.8 21 18 21 C22.2 21 25.5 23.8 25.5 30 Z" fill={active ? '#FFFFFF' : '#EBC39D'} stroke="#5C2D12" strokeWidth="1.6" />
  </svg>
);

export const NavEquipmentIcon: React.FC<{ active?: boolean; className?: string }> = ({ active, className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <circle cx="22" cy="17" r="10" fill={active ? '#FFF7DF' : '#EBC39D'} stroke="#5C2D12" strokeWidth="1.8" />
    <circle cx="22" cy="17" r="6" fill="none" stroke="#854822" strokeWidth="1.8" />
    <circle cx="12" cy="23.5" r="7.2" fill={active ? '#FFFFFF' : '#DFB288'} stroke="#5C2D12" strokeWidth="1.8" />
    <circle cx="12" cy="23.5" r="3.4" fill="none" stroke="#854822" strokeWidth="1.5" />
  </svg>
);

export const NavEventsIcon: React.FC<{ active?: boolean; className?: string }> = ({ active, className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <path
      d="M11 7 H25 V14 C25 19 22 22.5 18 22.5 C14 22.5 11 19 11 14 Z"
      fill={active ? '#FFF7DF' : '#EBC39D'}
      stroke="#5C2D12"
      strokeWidth="1.8"
    />
    <path d="M11 10 H7 C7 15.5 9 18 12.2 18 M25 10 H29 C29 15.5 27 18 23.8 18" fill="none" stroke="#5C2D12" strokeWidth="2.2" strokeLinecap="round" />
    <rect x="16" y="22.5" width="4" height="5.5" fill={active ? '#FFF7DF' : '#EBC39D'} stroke="#5C2D12" strokeWidth="1.4" />
    <rect x="11.5" y="27.5" width="13" height="3.8" rx="1.5" fill={active ? '#FFF7DF' : '#EBC39D'} stroke="#5C2D12" strokeWidth="1.5" />
    <polygon points="18,10.5 19.2,13.1 22,13.4 19.9,15.3 20.5,18 18,16.6 15.5,18 16.1,15.3 14,13.4 16.8,13.1" fill="#8C481A" />
  </svg>
);

export const NavShopIcon: React.FC<{ active?: boolean; className?: string }> = ({ active, className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <path
      d="M4.5 9 H9 L12.5 23 H27.5 L31 12.5 H11"
      fill={active ? '#FFF7DF' : '#EBC39D'}
      stroke="#5C2D12"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line x1="13" y1="16" x2="29" y2="16" stroke="#854822" strokeWidth="1.4" />
    <line x1="14" y1="19.5" x2="28" y2="19.5" stroke="#854822" strokeWidth="1.4" />
    <circle cx="15" cy="28" r="2.7" fill={active ? '#FFF7DF' : '#EBC39D'} stroke="#5C2D12" strokeWidth="1.6" />
    <circle cx="25.5" cy="28" r="2.7" fill={active ? '#FFF7DF' : '#EBC39D'} stroke="#5C2D12" strokeWidth="1.6" />
  </svg>
);
