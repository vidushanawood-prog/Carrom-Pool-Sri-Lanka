import React, { useState } from 'react';
import {
  Check,
  Gift,
  Lock,
  Mail,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CarromCricketCardArt,
  CinemaPartyArt,
  ClassicCarromCardArt,
  ClubEagleArt,
  CrownCoinIcon,
  DiscPoolCardArt,
  DragonCoinArt,
  FreestyleCardArt,
  GemIcon,
  GiftBoxArt,
  LeaderboardPodiumArt,
  LevelStarBadge,
  LuckyShotArt,
  NoAdsArt,
  PlayerAvatarArt,
  RoyalShieldBadge,
  SpinWheelArt,
  StickerAlbumArt,
  TreasureChestArt,
} from './LobbyArtwork';
import { PlayerAvatarSvg, StrikerSkinPreview } from './PieceIcons';
import {
  formatCoins,
  formatDhm,
  formatHms,
  LobbyModalId,
  LobbyState,
  SPIN_SEGMENTS,
  SpinReward,
} from '../game/lobby';
import { AVATARS, BOARD_THEMES, STRIKERS } from '../game/progression';
import type {
  AiDifficulty,
  AvatarId,
  BoardThemeId,
  GameMode,
  GameVariant,
  StrikerSkinId,
} from '../game/types';

interface LobbyModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}

const LobbyModalShell: React.FC<LobbyModalShellProps> = ({
  title,
  subtitle,
  onClose,
  children,
}) => (
  <div
    role="dialog"
    aria-modal="true"
    aria-label={title}
    className="fixed inset-0 z-50 flex items-center justify-center bg-[#140704]/80 backdrop-blur-sm p-3 sm:p-4"
    onClick={onClose}
  >
    <div
      className="w-full max-w-[440px] max-h-[84dvh] flex flex-col rounded-2xl border-2 border-[#E6B856]/75 bg-gradient-to-b from-[#451D10] via-[#2D1209] to-[#1D0B06] shadow-[0_24px_60px_rgba(0,0,0,0.85)] overflow-hidden"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="wood-plank-header px-4 py-3 flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-extrabold text-[#FFF9E8] lobby-text-shadow leading-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[11px] font-medium text-[#FCE5B8]/95 truncate">{subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${title}`}
          className="h-9 w-9 rounded-full bg-[#4B210E] border border-[#F2C96B]/60 text-[#FFF5DD] flex items-center justify-center hover:bg-[#662D13] active:scale-95 transition-transform shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-4 overflow-y-auto flex-1 min-h-0 space-y-3 text-[#FFF5E1]">
        {children}
      </div>
    </div>
  </div>
);

export interface LobbyModalsProps {
  activeModal: LobbyModalId;
  selectedPlayVariant: GameVariant;
  isEventMode: boolean;
  lobby: LobbyState;
  muted: boolean;
  onClose: () => void;
  onToggleMute: () => void;
  onResetLobbyDemo: () => void;
  onClaimFreeReward: () => { coinsEarned: number; gemsEarned: number; claimed: boolean };
  onClaimGiftBox: () => { coinsEarned: number; gemsEarned: number; claimed: boolean };
  onClaimInbox: (id: string) => void;
  onClaimPassMilestone: () => void;
  onSpinComplete: (segmentIndex: number) => { reward: SpinReward; spun: boolean };
  onOpenChest: (chestId: number) => void;
  onGrantBundle: (coins: number, gems: number, costGems?: number) => boolean;
  onBuyNoAds: () => boolean;
  onSelectAvatar: (id: AvatarId) => void;
  onLaunchMatch: (variant: GameVariant, mode: GameMode, difficulty: AiDifficulty) => void;
}

export const LobbyModals: React.FC<LobbyModalsProps> = ({
  activeModal,
  selectedPlayVariant,
  isEventMode,
  lobby,
  muted,
  onClose,
  onToggleMute,
  onResetLobbyDemo,
  onClaimFreeReward,
  onClaimGiftBox,
  onClaimInbox,
  onClaimPassMilestone,
  onSpinComplete,
  onOpenChest,
  onGrantBundle,
  onBuyNoAds,
  onSelectAvatar,
  onLaunchMatch,
}) => {
  const [matchMode, setMatchMode] = useState<GameMode>(lobby.lastMode);
  const [matchDiff, setMatchDiff] = useState<AiDifficulty>(lobby.lastDifficulty);
  const [wheelAngle, setWheelAngle] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [lastPrizeMsg, setLastPrizeMsg] = useState<string | null>(null);

  if (!activeModal) return null;

  if (activeModal === 'play_mode') {
    const modeMeta = isEventMode
      ? {
          title: 'Carrom Cricket Event',
          subtitle: 'Limited-time high-score arena · Bonus Trophy Points',
          art: <CarromCricketCardArt className="w-28 h-20" />,
          desc: 'Score runs by pocketing any color pucks in fast-paced Freestyle Cricket rules. First to 100 runs wins double event coins.',
          accent: 'from-[#2250E4] to-[#0E249A]',
        }
      : selectedPlayVariant === 'disc_pool'
        ? {
            title: 'Play Disc Pool',
            subtitle: 'Pocket all 9 of your color pucks · No Queen',
            art: <DiscPoolCardArt className="w-28 h-20" />,
            desc: 'Fast head-to-head pool rules. Clear all 9 White pucks before your opponent clears Black.',
            accent: 'from-[#1F5BB5] to-[#0D3275]',
          }
        : selectedPlayVariant === 'classic'
          ? {
              title: 'Play Classic Carrom',
              subtitle: 'Assigned color + Red Queen cover rules (+3)',
              art: <ClassicCarromCardArt className="w-28 h-20" />,
              desc: 'Authentic tournament Carrom with Red Queen cover validation, striker foul returns, and precision ghost-ball aim.',
              accent: 'from-[#167E4D] to-[#0C4E2E]',
            }
          : {
              title: 'Play Freestyle',
              subtitle: 'White +10 · Black +5 · Queen +50 · First to 100',
              art: <FreestyleCardArt className="w-28 h-20" />,
              desc: 'Pocket any puck on the board to build combos and hit 100 points first.',
              accent: 'from-[#E59D2E] to-[#A65B10]',
            };

    return (
      <LobbyModalShell title={modeMeta.title} subtitle={modeMeta.subtitle} onClose={onClose}>
        <div
          className={`rounded-xl p-3.5 bg-gradient-to-r ${modeMeta.accent} border border-[#F5CA63]/45 flex items-center justify-between gap-3`}
        >
          <p className="text-xs leading-relaxed text-[#FFF9EB]/95">{modeMeta.desc}</p>
          <div className="shrink-0">{modeMeta.art}</div>
        </div>

        <div className="space-y-2">
          <div className="text-[11px] font-bold text-[#E6C899]">Opponent</div>
          <div className="grid grid-cols-2 gap-2">
            {(['1p', '2p'] as GameMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMatchMode(m)}
                className={`py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  matchMode === m
                    ? 'bg-[#6A3519] border-[#F7CA5E] text-[#FFF9E8]'
                    : 'bg-[#241008] border-[#6A3B20] text-[#D8B991]'
                }`}
              >
                {m === '1p' ? '1P vs Smart AI' : '2P Pass & Play'}
              </button>
            ))}
          </div>
        </div>

        {matchMode === '1p' && (
          <div className="space-y-2">
            <div className="text-[11px] font-bold text-[#E6C899]">AI Difficulty</div>
            <div className="grid grid-cols-3 gap-2">
              {(['rookie', 'pro', 'master'] as AiDifficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setMatchDiff(d)}
                  className={`py-2 rounded-xl text-xs font-bold capitalize border transition-colors cursor-pointer ${
                    matchDiff === d
                      ? 'bg-[#6A3519] border-[#F7CA5E] text-[#FFF9E8]'
                      : 'bg-[#241008] border-[#6A3B20] text-[#D8B991]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => onLaunchMatch(selectedPlayVariant, matchMode, matchDiff)}
          className="w-full py-3 rounded-xl font-extrabold text-sm text-[#351806] bg-gradient-to-b from-[#FCE179] via-[#EAB634] to-[#C88816] border-2 border-[#FFF3B0] shadow-[0_6px_18px_rgba(234,182,52,0.35)] hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Play className="w-4 h-4 fill-current" />
          Start Match Now
        </button>
      </LobbyModalShell>
    );
  }

  if (activeModal === 'free_rewards') {
    return (
      <LobbyModalShell
        title="Free Rewards"
        subtitle={`${lobby.freeRewardsLeft} daily rewards ready to collect`}
        onClose={onClose}
      >
        <div className="rounded-xl bg-[#271008] border border-[#E5B34B]/40 p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CrownCoinIcon className="w-10 h-10 shrink-0" />
            <div>
              <div className="text-sm font-bold text-[#FFF7E2]">Daily Treasury Bonus</div>
              <div className="text-xs text-[#E4C28E]">
                {lobby.freeRewardsLeft > 0
                  ? `Next reward: +${200 * (6 - lobby.freeRewardsLeft)} Coins & +${(6 - lobby.freeRewardsLeft) % 2 === 0 ? 2 : 1} Gems`
                  : 'All 5 rewards collected for today!'}
              </div>
            </div>
          </div>
        </div>

        {lastPrizeMsg && (
          <div className="rounded-lg bg-emerald-950/80 border border-emerald-400/50 px-3 py-2 text-xs font-semibold text-emerald-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            {lastPrizeMsg}
          </div>
        )}

        <button
          type="button"
          disabled={lobby.freeRewardsLeft <= 0}
          onClick={() => {
            const res = onClaimFreeReward();
            if (res.claimed) {
              setLastPrizeMsg(`Collected +${formatCoins(res.coinsEarned)} Coins & +${res.gemsEarned} Gems!`);
            }
          }}
          className={`w-full py-3 rounded-xl font-extrabold text-sm transition-all flex items-center justify-center gap-2 ${
            lobby.freeRewardsLeft > 0
              ? 'bg-gradient-to-b from-[#FCE179] to-[#D4911C] text-[#351806] border border-[#FFF2AE] cursor-pointer active:scale-95'
              : 'bg-[#2C150C] text-[#9E7D5E] border border-[#542E18] cursor-not-allowed'
          }`}
        >
          <Gift className="w-4 h-4" />
          {lobby.freeRewardsLeft > 0 ? `Collect Reward (${lobby.freeRewardsLeft} left)` : 'All Collected'}
        </button>
      </LobbyModalShell>
    );
  }

  if (activeModal === 'collect_rewards') {
    const remaining = lobby.passRewardsTotal - lobby.passRewardsClaimed;
    return (
      <LobbyModalShell
        title="Carrom Royal Pass"
        subtitle={`Milestone ${lobby.passRewardsClaimed}/${lobby.passRewardsTotal} unlocked`}
        onClose={onClose}
      >
        <div className="flex items-center gap-3 rounded-xl bg-[#271008] border border-[#F5CA63]/40 p-3">
          <RoyalShieldBadge className="w-12 h-12 shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-bold text-[#FFF8E6]">Season Shield Milestones</div>
            <div className="mt-1.5 h-2 rounded-full bg-[#150804] overflow-hidden border border-[#6E3E1F]">
              <div
                className="h-full bg-gradient-to-r from-[#FACC15] to-[#F59E0B]"
                style={{ width: `${Math.round((lobby.passRewardsClaimed / lobby.passRewardsTotal) * 100)}%` }}
              />
            </div>
          </div>
        </div>
        <button
          type="button"
          disabled={remaining <= 0}
          onClick={() => {
            onClaimPassMilestone();
            setLastPrizeMsg('Milestone reward credited to your balance!');
          }}
          className={`w-full py-3 rounded-xl font-extrabold text-sm ${
            remaining > 0
              ? 'bg-gradient-to-b from-[#FCE179] to-[#D4911C] text-[#351806] border border-[#FFF2AE] cursor-pointer'
              : 'bg-[#2C150C] text-[#9E7D5E] border border-[#542E18] cursor-not-allowed'
          }`}
        >
          {remaining > 0 ? `Claim Tier ${lobby.passRewardsClaimed + 1} (+${300 * (lobby.passRewardsClaimed + 1)} Coins, +2 Gems)` : 'All Season Milestones Claimed'}
        </button>
        {lastPrizeMsg && <p className="text-xs text-emerald-300 text-center font-semibold">{lastPrizeMsg}</p>}
      </LobbyModalShell>
    );
  }

  if (activeModal === 'spin') {
    const handleSpin = () => {
      if (spinning) return;
      if (lobby.freeSpinsLeft <= 0 && lobby.gems < 2) {
        setLastPrizeMsg('Need 2 Gems for an extra spin.');
        return;
      }
      setSpinning(true);
      const targetIndex = Math.floor(Math.random() * SPIN_SEGMENTS.length);
      const sliceDeg = 360 / SPIN_SEGMENTS.length;
      const nextAngle = wheelAngle + 1080 + (360 - targetIndex * sliceDeg);
      setWheelAngle(nextAngle);
      window.setTimeout(() => {
        const res = onSpinComplete(targetIndex);
        setSpinning(false);
        if (res.spun) {
          setLastPrizeMsg(`You won ${res.reward.label} (+${res.reward.prizePoints} Prize Pts)!`);
        }
      }, 900);
    };

    return (
      <LobbyModalShell
        title="Royal Spin Wheel"
        subtitle={lobby.freeSpinsLeft > 0 ? `${lobby.freeSpinsLeft} Free Spins ready` : 'Extra spin costs 2 Gems'}
        onClose={onClose}
      >
        <div className="flex flex-col items-center py-2">
          <div
            className="transition-transform duration-900 ease-out"
            style={{ transform: `rotate(${wheelAngle}deg)` }}
          >
            <SpinWheelArt className="w-32 h-32 drop-shadow-[0_10px_20px_rgba(0,0,0,0.65)]" />
          </div>
          {lastPrizeMsg && (
            <div className="mt-3 rounded-lg bg-emerald-950/80 border border-emerald-400/50 px-3 py-1.5 text-xs font-bold text-emerald-200">
              {lastPrizeMsg}
            </div>
          )}
        </div>
        <button
          type="button"
          disabled={spinning}
          onClick={handleSpin}
          className="w-full py-3 rounded-xl font-extrabold text-sm text-[#351806] bg-gradient-to-b from-[#FCE179] to-[#D4911C] border border-[#FFF2AE] cursor-pointer active:scale-95 disabled:opacity-60"
        >
          {spinning
            ? 'Spinning...'
            : lobby.freeSpinsLeft > 0
              ? `Spin Free (${lobby.freeSpinsLeft} left)`
              : 'Spin Now (2 Gems)'}
        </button>
      </LobbyModalShell>
    );
  }

  if (activeModal === 'chests') {
    return (
      <LobbyModalShell title="Treasure Chests" subtitle="Tap ready chests to claim coins & gems" onClose={onClose}>
        <div className="grid grid-cols-2 gap-2.5">
          {lobby.chests.map((c) => (
            <div
              key={c.id}
              className="rounded-xl p-3 bg-[#261108] border border-[#E5B34B]/35 flex flex-col items-center text-center gap-2"
            >
              <TreasureChestArt className="w-12 h-10" />
              <div className="text-xs font-bold text-[#FFF6E3]">{c.name}</div>
              <div className="text-[11px] text-[#E4C28E] font-mono-tabular">
                +{c.coins} Coins · +{c.gems} Gems
              </div>
              <button
                type="button"
                disabled={c.opened}
                onClick={() => onOpenChest(c.id)}
                className={`w-full py-1.5 rounded-lg text-xs font-bold ${
                  c.opened
                    ? 'bg-[#351B10] text-[#9E7D5E] cursor-not-allowed'
                    : 'bg-gradient-to-b from-[#FCE179] to-[#D4911C] text-[#351806] cursor-pointer'
                }`}
              >
                {c.opened ? 'Opened' : 'Open Now'}
              </button>
            </div>
          ))}
        </div>
      </LobbyModalShell>
    );
  }

  if (activeModal === 'inbox') {
    return (
      <LobbyModalShell title="Royal Inbox" subtitle="Tournament notices & claimable gifts" onClose={onClose}>
        {lobby.inbox.map((msg) => (
          <div
            key={msg.id}
            className="rounded-xl p-3 bg-[#261108] border border-[#7B4523] flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#FFF7E2] flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#F6C85A] shrink-0" />
                {msg.title}
              </div>
              <p className="text-[11px] text-[#D7B992] mt-0.5 leading-snug">{msg.body}</p>
              <div className="text-[11px] font-semibold text-[#F6C85A] mt-1 font-mono-tabular">
                +{msg.coins} Coins · +{msg.gems} Gems
              </div>
            </div>
            <button
              type="button"
              disabled={msg.claimed}
              onClick={() => onClaimInbox(msg.id)}
              className={`px-3 py-2 rounded-lg text-xs font-bold shrink-0 ${
                msg.claimed
                  ? 'bg-[#341A0F] text-[#9E7D5E]'
                  : 'bg-gradient-to-b from-[#FCE179] to-[#D4911C] text-[#351806] cursor-pointer'
              }`}
            >
              {msg.claimed ? 'Claimed' : 'Claim'}
            </button>
          </div>
        ))}
      </LobbyModalShell>
    );
  }

  if (activeModal === 'settings') {
    return (
      <LobbyModalShell title="Settings" subtitle="Audio, controls & local save data" onClose={onClose}>
        <div className="flex items-center justify-between rounded-xl bg-[#261108] border border-[#7B4523] p-3">
          <div className="flex items-center gap-2.5">
            {muted ? <VolumeX className="w-5 h-5 text-[#D8B486]" /> : <Volume2 className="w-5 h-5 text-[#F6C85A]" />}
            <div>
              <div className="text-xs font-bold text-[#FFF7E2]">Table Sound Effects</div>
              <div className="text-[11px] text-[#D7B992]">{muted ? 'Muted' : 'Active wooden clacks & chimes'}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            className="px-3 py-1.5 rounded-lg bg-[#5A2B14] border border-[#F2C96B]/60 text-xs font-bold text-[#FFF6E3] cursor-pointer"
          >
            {muted ? 'Unmute' : 'Mute'}
          </button>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-[#261108] border border-[#7B4523] p-3">
          <div>
            <div className="text-xs font-bold text-[#FFF7E2]">Reset Lobby Demo Balances</div>
            <div className="text-[11px] text-[#D7B992]">Restore Lv. 9, 16 Gems & 10,447 Coins</div>
          </div>
          <button
            type="button"
            onClick={() => {
              onResetLobbyDemo();
              onClose();
            }}
            className="px-3 py-1.5 rounded-lg bg-[#692214] border border-rose-400/50 text-xs font-bold text-rose-100 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </LobbyModalShell>
    );
  }

  if (activeModal === 'profile') {
    return (
      <LobbyModalShell title={`${lobby.playerName} · Lv. ${lobby.level}`} subtitle="Carrom Royal Career Profile" onClose={onClose}>
        <div className="flex items-center gap-3 rounded-xl bg-[#261108] border border-[#E5B34B]/40 p-3">
          <div className="relative w-14 h-14 rounded-lg overflow-hidden border-2 border-[#E5B34B] shrink-0">
            <PlayerAvatarArt />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold text-[#FFF7E2]">{lobby.playerName}</span>
              <LevelStarBadge level={lobby.level} className="w-6 h-6" />
            </div>
            <div className="text-xs text-[#E4C28E] mt-1 font-mono-tabular">
              {formatCoins(lobby.coins)} Coins · {lobby.gems} Gems · {lobby.prizePoints} Prize Pts
            </div>
          </div>
        </div>
        <div className="text-[11px] font-bold text-[#E6C899]">Select Crest Avatar</div>
        <div className="grid grid-cols-4 gap-2">
          {AVATARS.map((av) => (
            <button
              key={av.id}
              type="button"
              onClick={() => onSelectAvatar(av.id)}
              className={`rounded-xl p-2 border flex flex-col items-center gap-1 cursor-pointer ${
                lobby.avatarId === av.id
                  ? 'bg-[#5A2B14] border-[#F6C85A]'
                  : 'bg-[#241008] border-[#6A3B20]'
              }`}
            >
              <PlayerAvatarSvg avatarId={av.id} className="w-9 h-9" />
              <span className="text-[10px] font-semibold text-[#FFF4DC]">{av.name.split(' ')[0]}</span>
            </button>
          ))}
        </div>
      </LobbyModalShell>
    );
  }

  if (activeModal === 'lucky_shot') {
    return (
      <LobbyModalShell title="Lucky Shot" subtitle={`Next free bullseye in ${formatHms(lobby.luckyShotSec)}`} onClose={onClose}>
        <div className="flex items-center gap-3 rounded-xl bg-[#261108] border border-[#E5B34B]/40 p-3">
          <LuckyShotArt className="w-12 h-12 shrink-0" />
          <p className="text-xs text-[#E6C899] leading-relaxed">
            Land the striker inside the golden bullseye ring in one precision shot to win up to 15 Gems or a Golden Chest!
          </p>
        </div>
        <button
          type="button"
          onClick={() => onLaunchMatch('freestyle', '1p', 'pro')}
          className="w-full py-3 rounded-xl font-extrabold text-sm text-[#351806] bg-gradient-to-b from-[#FCE179] to-[#D4911C] border border-[#FFF2AE] cursor-pointer"
        >
          Warm Up on Practice Board
        </button>
      </LobbyModalShell>
    );
  }

  if (activeModal === 'leaderboards') {
    const leaders = [
      { rank: 1, name: 'Aarav Pro', pts: '48,920' },
      { rank: 2, name: 'Nadia Queen', pts: '41,450' },
      { rank: 3, name: 'Vikram Strike', pts: '38,110' },
      { rank: 4, name: `${lobby.playerName} (You)`, pts: formatCoins(lobby.coins * 2 + 1250) },
    ];
    return (
      <LobbyModalShell title="Weekly Leaderboards" subtitle={`Ends in: ${formatDhm(lobby.leaderboardSec)}`} onClose={onClose}>
        <div className="flex items-center gap-3 rounded-xl bg-[#261108] border border-[#E5B34B]/40 p-3">
          <LeaderboardPodiumArt className="w-12 h-9 shrink-0" />
          <div className="text-xs text-[#E6C899]">Top 3 players in Mahogany League earn 50 Gems & Royal Chests.</div>
        </div>
        <div className="space-y-1.5">
          {leaders.map((row) => (
            <div
              key={row.rank}
              className={`rounded-xl px-3 py-2 flex items-center justify-between text-xs border ${
                row.rank === 4
                  ? 'bg-[#5A2A14] border-[#F6C85A] font-bold text-[#FFF9E8]'
                  : 'bg-[#241008] border-[#6A3B20] text-[#E6C899]'
              }`}
            >
              <span>#{row.rank} · {row.name}</span>
              <span className="font-mono-tabular text-[#FCE179]">{row.pts}</span>
            </div>
          ))}
        </div>
      </LobbyModalShell>
    );
  }

  if (activeModal === 'gift_box') {
    return (
      <LobbyModalShell title="Free Gift Box" subtitle="Daily arena surprise" onClose={onClose}>
        <div className="flex flex-col items-center text-center gap-2 py-2">
          <GiftBoxArt className="w-16 h-16" />
          <p className="text-xs text-[#E6C899]">
            {lobby.freeGiftAvailable
              ? 'Open your complimentary Gift Box for +350 Coins, +2 Gems, and +25 Prize Points!'
              : 'You already opened today’s Free Gift Box!'}
          </p>
        </div>
        <button
          type="button"
          disabled={!lobby.freeGiftAvailable}
          onClick={() => {
            const res = onClaimGiftBox();
            if (res.claimed) setLastPrizeMsg(`Opened +${res.coinsEarned} Coins & +${res.gemsEarned} Gems!`);
          }}
          className={`w-full py-3 rounded-xl font-extrabold text-sm ${
            lobby.freeGiftAvailable
              ? 'bg-gradient-to-b from-[#FCE179] to-[#D4911C] text-[#351806] border border-[#FFF2AE] cursor-pointer'
              : 'bg-[#2C150C] text-[#9E7D5E] border border-[#542E18] cursor-not-allowed'
          }`}
        >
          {lobby.freeGiftAvailable ? 'Open Free Gift Box' : 'Already Claimed'}
        </button>
        {lastPrizeMsg && <p className="text-xs text-emerald-300 text-center font-semibold">{lastPrizeMsg}</p>}
      </LobbyModalShell>
    );
  }

  if (activeModal === 'no_ads') {
    return (
      <LobbyModalShell title="NO ADS! Royal Pass" subtitle="Uninterrupted tabletop tournament play" onClose={onClose}>
        <div className="flex items-center gap-3 rounded-xl bg-[#261108] border border-[#E5B34B]/40 p-3">
          <NoAdsArt className="w-14 h-14 shrink-0" />
          <div className="text-xs text-[#E6C899] leading-relaxed">
            Remove all breaks permanently and receive +1,500 Bonus Coins immediately.
          </div>
        </div>
        <button
          type="button"
          disabled={lobby.noAdsOwned}
          onClick={() => {
            if (onBuyNoAds()) setLastPrizeMsg('NO ADS! VIP activated + 1,500 Coins added!');
            else setLastPrizeMsg('Requires 10 Gems to activate.');
          }}
          className={`w-full py-3 rounded-xl font-extrabold text-sm ${
            lobby.noAdsOwned
              ? 'bg-emerald-900/60 text-emerald-200 border border-emerald-400/50'
              : 'bg-gradient-to-b from-[#FCE179] to-[#D4911C] text-[#351806] border border-[#FFF2AE] cursor-pointer'
          }`}
        >
          {lobby.noAdsOwned ? 'NO ADS! VIP Active' : 'Activate VIP (10 Gems)'}
        </button>
        {lastPrizeMsg && <p className="text-xs text-amber-200 text-center font-semibold">{lastPrizeMsg}</p>}
      </LobbyModalShell>
    );
  }

  // Generic rich modal for Prize Shop, Dragon Deal, Booster Packs, Cinema Party, Club, Album
  const detailMap: Record<string, { title: string; subtitle: string; body: string; art: React.ReactNode; coins: number; gems: number; costGems: number }> = {
    prize_shop: {
      title: 'Prize Shop',
      subtitle: `Your Prize Points: ${lobby.prizePoints}`,
      body: 'Earn Prize Points from Free Rewards, Spin Wheel, and Chests to redeem exclusive strikers and coins.',
      art: <CrownCoinIcon className="w-12 h-12" />,
      coins: 500,
      gems: 0,
      costGems: 2,
    },
    offer_dragon: {
      title: 'Dragon Gold Bundle',
      subtitle: 'Limited Time Special Offer',
      body: 'Unlock the Dragon Gold Striker bonus pack with 2,500 Tournament Coins.',
      art: <DragonCoinArt className="w-12 h-12" />,
      coins: 2500,
      gems: 0,
      costGems: 5,
    },
    offer_packs: {
      title: 'Royal Card Packs',
      subtitle: '3 Collectible Foil Booster Packs',
      body: 'Collect rare striker upgrade cards & coins inside each foil pack.',
      art: <StickerAlbumArt className="w-12 h-12" />,
      coins: 1200,
      gems: 1,
      costGems: 4,
    },
    offer_cinema_pass: {
      title: 'Cinema Reel Pass',
      subtitle: 'Exclusive Golden Reel Event',
      body: 'Complete 3 Carrom matches to unlock limited Cinema table cosmetics and coin bonuses.',
      art: <CinemaPartyArt className="w-12 h-12" />,
      coins: 900,
      gems: 0,
      costGems: 3,
    },
    cinema_party: {
      title: 'Cinema Party',
      subtitle: 'Weekend Feature Event',
      body: 'Pocket Red Queen in Classic Carrom or score 100 in Freestyle to earn Cinema Party tickets.',
      art: <CinemaPartyArt className="w-12 h-12" />,
      coins: 600,
      gems: 0,
      costGems: 2,
    },
    club: {
      title: 'Royal Eagle Club',
      subtitle: '24/30 Members Online · Mahogany Division',
      body: 'Team up with clubmates for weekly Club Chests, friendly 2P practice, and coin gifts.',
      art: <ClubEagleArt className="w-12 h-12" />,
      coins: 300,
      gems: 0,
      costGems: 0,
    },
    album: {
      title: 'Sticker Album',
      subtitle: '14 / 36 Royal Cards Collected',
      body: 'Complete themed sets from Classic Carrom, Disc Pool, and Carrom Cricket for grand Gem prizes.',
      art: <StickerAlbumArt className="w-12 h-12" />,
      coins: 400,
      gems: 0,
      costGems: 0,
    },
  };

  const info = detailMap[activeModal] ?? detailMap.prize_shop;

  return (
    <LobbyModalShell title={info.title} subtitle={info.subtitle} onClose={onClose}>
      <div className="flex items-center gap-3 rounded-xl bg-[#261108] border border-[#E5B34B]/40 p-3">
        <div className="shrink-0">{info.art}</div>
        <p className="text-xs text-[#E6C899] leading-relaxed">{info.body}</p>
      </div>
      <button
        type="button"
        onClick={() => {
          const ok = onGrantBundle(info.coins, info.gems, info.costGems);
          setLastPrizeMsg(
            ok
              ? `Claimed +${formatCoins(info.coins)} Coins${info.gems > 0 ? ` & +${info.gems} Gems` : ''}!`
              : `Requires ${info.costGems} Gems.`
          );
        }}
        className="w-full py-3 rounded-xl font-extrabold text-sm text-[#351806] bg-gradient-to-b from-[#FCE179] to-[#D4911C] border border-[#FFF2AE] cursor-pointer active:scale-95"
      >
        {info.costGems > 0
          ? `Redeem +${formatCoins(info.coins)} Coins (${info.costGems} Gems)`
          : `Collect Daily Club/Album Bonus (+${formatCoins(info.coins)} Coins)`}
      </button>
      {lastPrizeMsg && <p className="text-xs text-emerald-300 text-center font-semibold">{lastPrizeMsg}</p>}
    </LobbyModalShell>
  );
};

/** Secondary Bottom-Tab Inline Views (Friends, Equipment, Events, Shop) */
interface LobbyTabViewProps {
  tab: 'friends' | 'equipment' | 'events' | 'shop';
  lobby: LobbyState;
  onSelectStriker: (id: StrikerSkinId) => void;
  onSelectBoard: (id: BoardThemeId) => void;
  onGrantBundle: (coins: number, gems: number, costGems?: number) => boolean;
  onLaunchVariant: (variant: GameVariant, isEvent?: boolean) => void;
}

export const LobbySecondaryTabView: React.FC<LobbyTabViewProps> = ({
  tab,
  lobby,
  onSelectStriker,
  onSelectBoard,
  onGrantBundle,
  onLaunchVariant,
}) => {
  const [notice, setNotice] = useState<string | null>(null);

  if (tab === 'friends') {
    const friends = [
      { id: 'f1', name: 'Rohan Master', level: 14, status: 'Online · Disc Pool' },
      { id: 'f2', name: 'Meera Striker', level: 11, status: 'Online · Classic' },
      { id: 'f3', name: 'Kabir Ace', level: 8, status: 'In Lobby' },
      { id: 'f4', name: 'Priya Royal', level: 19, status: 'Online · Carrom Cricket' },
    ];
    return (
      <div className="w-full max-w-[680px] mx-auto flex-1 min-h-0 flex flex-col px-3 py-3 overflow-hidden">
        <div className="flex items-center justify-between mb-2.5 shrink-0">
          <div>
            <h2 className="text-lg font-extrabold text-[#FFF7E2] lobby-text-shadow flex items-center gap-2">
              <Users className="w-5 h-5 text-[#F6C85A]" />
              Friends & Pass-and-Play
            </h2>
            <p className="text-xs text-[#F5D6A7]/90">Send free coins or start an instant 2P match</p>
          </div>
          <button
            type="button"
            onClick={() => onLaunchVariant('classic')}
            className="px-3 py-2 rounded-xl bg-gradient-to-b from-[#FCE179] to-[#D4911C] text-[#351806] text-xs font-extrabold border border-[#FFF2AE] cursor-pointer shrink-0"
          >
            2P Match
          </button>
        </div>
        {notice && (
          <div className="mb-2 rounded-lg bg-emerald-950/85 border border-emerald-400/50 px-3 py-1.5 text-xs font-semibold text-emerald-200 shrink-0">
            {notice}
          </div>
        )}
        <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-0.5">
          {friends.map((f) => (
            <div
              key={f.id}
              className="wood-mode-frame rounded-xl p-2.5 flex items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-[#F5CA63] shrink-0">
                  <PlayerAvatarArt />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-[#FFF8E6] truncate">
                    {f.name} · Lv. {f.level}
                  </div>
                  <div className="text-[11px] text-[#E9C89B] truncate">{f.status}</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onGrantBundle(100, 0, 0);
                    setNotice(`Sent gift to ${f.name} (+100 friendship coins)!`);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-[#3A1B0D] border border-[#E5B34B]/50 text-[11px] font-bold text-[#FCE179] cursor-pointer"
                >
                  Gift
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchVariant('disc_pool')}
                  className="px-2.5 py-1.5 rounded-lg bg-gradient-to-b from-[#2563EB] to-[#1D4ED8] text-[11px] font-bold text-white border border-blue-300/40 cursor-pointer"
                >
                  Challenge
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'equipment') {
    return (
      <div className="w-full max-w-[740px] mx-auto flex-1 min-h-0 flex flex-col px-3 py-3 overflow-hidden">
        <div className="mb-2.5 shrink-0">
          <h2 className="text-lg font-extrabold text-[#FFF7E2] lobby-text-shadow">Equipment Locker</h2>
          <p className="text-xs text-[#F5D6A7]/90">Upgrade your Striker and Arena Board with your Coins</p>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto space-y-3 pr-0.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {STRIKERS.map((s) => {
              const unlocked = lobby.unlockedStrikers.includes(s.id);
              const equipped = lobby.selectedStrikerId === s.id;
              const canAfford = lobby.coins >= s.price;
              return (
                <div key={s.id} className="wood-mode-frame rounded-xl p-3 flex flex-col justify-between gap-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[#241008] border border-[#E5B34B]/40 flex items-center justify-center shrink-0">
                      <StrikerSkinPreview skin={s.id} className="w-9 h-9" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#FFF8E6]">{s.name}</div>
                      <p className="text-[11px] text-[#E6C899] leading-snug">{s.tagline}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!unlocked && !canAfford}
                    onClick={() => onSelectStriker(s.id)}
                    className={`w-full py-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer ${
                      equipped
                        ? 'bg-emerald-900/75 border border-emerald-400/60 text-emerald-200'
                        : unlocked
                          ? 'bg-[#5A2A14] border border-[#F2C96B]/60 text-[#FFF7E2]'
                          : canAfford
                            ? 'bg-gradient-to-b from-[#FCE179] to-[#D4911C] text-[#351806]'
                            : 'bg-[#2B140B] text-[#8E6F52] cursor-not-allowed'
                    }`}
                  >
                    {equipped ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Equipped
                      </>
                    ) : unlocked ? (
                      'Equip Striker'
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" /> Unlock · {formatCoins(s.price)} Coins
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="text-xs font-bold text-[#FCE179] pt-1">Tournament Boards</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {BOARD_THEMES.map((b) => {
              const unlocked = lobby.unlockedBoards.includes(b.id);
              const equipped = lobby.selectedBoardId === b.id;
              const canAfford = lobby.coins >= b.price;
              return (
                <div key={b.id} className="wood-mode-frame rounded-xl p-3 flex items-center justify-between gap-2.5">
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold text-[#FFF8E6]">{b.name}</div>
                    <div className="text-[11px] text-[#E6C899]">{b.tagline}</div>
                  </div>
                  <button
                    type="button"
                    disabled={!unlocked && !canAfford}
                    onClick={() => onSelectBoard(b.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-extrabold shrink-0 cursor-pointer ${
                      equipped
                        ? 'bg-emerald-900/75 border border-emerald-400/60 text-emerald-200'
                        : unlocked
                          ? 'bg-[#5A2A14] border border-[#F2C96B]/60 text-[#FFF7E2]'
                          : canAfford
                            ? 'bg-gradient-to-b from-[#FCE179] to-[#D4911C] text-[#351806]'
                            : 'bg-[#2B140B] text-[#8E6F52] cursor-not-allowed'
                    }`}
                  >
                    {equipped ? 'Equipped' : unlocked ? 'Equip' : `${formatCoins(b.price)}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'events') {
    const events: { title: string; badge: string; desc: string; variant: GameVariant; isEvent?: boolean }[] = [
      { title: 'Carrom Cricket Championship', badge: 'LIVE', desc: 'Score 100 runs in Freestyle Cricket for 2x Trophy Chests.', variant: 'freestyle', isEvent: true },
      { title: 'Mahogany Grand Slam', badge: '1d 21h', desc: 'Classic Carrom tournament with Queen cover bonus coins.', variant: 'classic' },
      { title: 'Disc Pool Turbo Cup', badge: '2d 12h', desc: 'Fast 9-puck knockout arena vs Pro & Master AI.', variant: 'disc_pool' },
      { title: 'Cinema Party Showdown', badge: '2d 21h', desc: 'Collect reel tokens and bonus gems every match.', variant: 'freestyle' },
    ];
    return (
      <div className="w-full max-w-[680px] mx-auto flex-1 min-h-0 flex flex-col px-3 py-3 overflow-hidden">
        <div className="mb-2.5 shrink-0">
          <h2 className="text-lg font-extrabold text-[#FFF7E2] lobby-text-shadow flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#F6C85A]" />
            Active Events ({lobby.eventsBadgeCount})
          </h2>
          <p className="text-xs text-[#F5D6A7]/90">Special tournaments and limited-time rulesets</p>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-0.5">
          {events.map((ev) => (
            <div key={ev.title} className="wood-mode-frame rounded-xl p-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-extrabold text-[#FFF8E6]">{ev.title}</span>
                  <span className="text-[10px] font-bold text-[#FCE179]">{ev.badge}</span>
                </div>
                <p className="text-[11px] text-[#E6C899] mt-0.5">{ev.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => onLaunchVariant(ev.variant, ev.isEvent)}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#FCE179] to-[#D4911C] text-[#351806] text-xs font-extrabold border border-[#FFF2AE] shrink-0 cursor-pointer"
              >
                Play
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Shop tab
  const packs = [
    { id: 'free-pouch', title: 'Daily Free Coin Pouch', subtitle: '+250 Coins', coins: 250, gems: 0, costGems: 0, kind: 'coin' },
    { id: 'gem-bonus', title: 'Royal Gem Gift', subtitle: '+5 Gems', coins: 0, gems: 5, costGems: 0, kind: 'gem' },
    { id: 'coin-bag', title: 'Bag of Gold Coins', subtitle: '+2,500 Coins', coins: 2500, gems: 0, costGems: 4, kind: 'coin' },
    { id: 'king-vault', title: 'Maharaja Coin Vault', subtitle: '+10,000 Coins', coins: 10000, gems: 0, costGems: 12, kind: 'coin' },
  ];

  return (
    <div className="w-full max-w-[680px] mx-auto flex-1 min-h-0 flex flex-col px-3 py-3 overflow-hidden">
      <div className="mb-2.5 shrink-0">
        <h2 className="text-lg font-extrabold text-[#FFF7E2] lobby-text-shadow flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#F6C85A]" />
          Royal Treasury Shop
        </h2>
        <p className="text-xs text-[#F5D6A7]/90">Top up Gems and Gold Coins — persisted automatically</p>
      </div>
      {notice && (
        <div className="mb-2 rounded-lg bg-emerald-950/85 border border-emerald-400/50 px-3 py-1.5 text-xs font-semibold text-emerald-200 shrink-0">
          {notice}
        </div>
      )}
      <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5 pr-0.5">
        {packs.map((p) => (
          <div key={p.id} className="wood-mode-frame rounded-xl p-3 flex flex-col justify-between gap-2.5">
            <div className="flex items-center gap-3">
              {p.kind === 'gem' ? <GemIcon className="w-10 h-10 shrink-0" /> : <CrownCoinIcon className="w-10 h-10 shrink-0" />}
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-[#FFF8E6]">{p.title}</div>
                <div className="text-xs font-bold text-[#FCE179]">{p.subtitle}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const ok = onGrantBundle(p.coins, p.gems, p.costGems);
                setNotice(ok ? `Added ${p.subtitle} to your wallet!` : `Need ${p.costGems} Gems for this pack.`);
              }}
              className="w-full py-2 rounded-lg bg-gradient-to-b from-[#FCE179] to-[#D4911C] text-[#351806] text-xs font-extrabold border border-[#FFF2AE] cursor-pointer active:scale-95"
            >
              {p.costGems === 0 ? 'Claim Free' : `Exchange (${p.costGems} Gems)`}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
