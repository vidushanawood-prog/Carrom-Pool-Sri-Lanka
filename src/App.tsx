import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BoardEngineHandle,
  CarromBoardCanvas,
} from './components/CarromBoardCanvas';
import {
  BottomProControlDock,
  ProfileTopBar,
  TournamentTopHud,
} from './components/GameHud';
import {
  ModeModal,
  PauseModal,
  RoundSummaryModal,
  TitleOverlay,
} from './components/GameModals';
import { ShopLockerModal } from './components/ShopLockerModal';
import { CarromAudio } from './game/audio';
import { BOARD_CENTER } from './game/constants';
import {
  applyMatchOutcome,
  getBoardThemeById,
  getStrikerById,
  loadProfile,
  saveProfile,
  unlockOrEquipBoard,
  unlockOrEquipStriker,
} from './game/progression';
import {
  createInitialMatchState,
  getBaselineY,
  handleTurnTimeout,
} from './game/rules';
import type {
  AiDifficulty,
  AppScreenState,
  AvatarId,
  BoardThemeId,
  GameMode,
  GameVariant,
  MatchState,
  PlayerProfile,
  StrikerSkinId,
} from './game/types';

const STORAGE_MUTE_KEY = 'carrom_royal_muted_v1';

function readStoredBool(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const autostart = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const [profile, setProfile] = useState<PlayerProfile>(() => loadProfile());
  const [variant, setVariant] = useState<GameVariant>('disc_pool');
  const [mode, setMode] = useState<GameMode>('1p');
  const [difficulty, setDifficulty] = useState<AiDifficulty>('pro');

  const [pendingVariant, setPendingVariant] = useState<GameVariant>('disc_pool');
  const [pendingMode, setPendingMode] = useState<GameMode>('1p');
  const [pendingDifficulty, setPendingDifficulty] = useState<AiDifficulty>('pro');

  const [screenState, setScreenState] = useState<AppScreenState>(
    autostart ? 'playing' : 'title'
  );
  const [modeModalOpen, setModeModalOpen] = useState(false);
  const [lockerOpen, setLockerOpen] = useState(false);
  const [spin, setSpin] = useState<number>(0);

  const [muted, setMuted] = useState<boolean>(() => readStoredBool(STORAGE_MUTE_KEY));

  const audio = useMemo(() => new CarromAudio(muted), []);
  const engineRef = useRef<BoardEngineHandle | null>(null);

  const [match, setMatch] = useState<MatchState>(() =>
    createInitialMatchState('1p', 'pro', 'disc_pool')
  );

  const equippedStriker = useMemo(
    () => getStrikerById(profile.selectedStrikerId),
    [profile.selectedStrikerId]
  );
  const equippedBoard = useMemo(
    () => getBoardThemeById(profile.selectedBoardId),
    [profile.selectedBoardId]
  );

  const [turnTimeLeft, setTurnTimeLeft] = useState<number>(equippedStriker.turnSeconds);
  const profileRef = useRef<PlayerProfile>(profile);
  profileRef.current = profile;

  // Save profile whenever progression or unlocks change
  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  useEffect(() => {
    audio.setMuted(muted);
    try {
      window.localStorage.setItem(STORAGE_MUTE_KEY, muted ? '1' : '0');
    } catch {
      // Ignore storage failures
    }
  }, [audio, muted]);

  useEffect(() => {
    document.body.dataset.state = screenState;
  }, [screenState]);

  // Reset turn timer whenever active turn or shot count changes
  useEffect(() => {
    setTurnTimeLeft(equippedStriker.turnSeconds);
  }, [match.currentPlayer, match.shotsTaken, equippedStriker.turnSeconds, screenState]);

  // Active turn countdown timer for human player turns
  const isHumanTurnActive =
    screenState === 'playing' &&
    !modeModalOpen &&
    !lockerOpen &&
    (match.phase === 'positioning' || match.phase === 'aiming') &&
    !(match.mode === '1p' && match.currentPlayer === 2);

  useEffect(() => {
    if (!isHumanTurnActive) return;

    const tickMs = 200;
    const timerId = window.setInterval(() => {
      setTurnTimeLeft((prev) => {
        const next = Math.max(0, prev - tickMs / 1000);
        if (next <= 0) {
          audio.playFoul();
          setMatch((currentMatch) => {
            if (
              currentMatch.phase !== 'positioning' &&
              currentMatch.phase !== 'aiming'
            ) {
              return currentMatch;
            }
            const timedOut = handleTurnTimeout(currentMatch);
            engineRef.current?.syncExternalMatch(timedOut);
            engineRef.current?.spawnPopup(
              'TIME UP!',
              BOARD_CENTER,
              getBaselineY(currentMatch.currentPlayer) - 42,
              '#FB923C'
            );
            return timedOut;
          });
          setSpin(0);
          return equippedStriker.turnSeconds;
        }
        return next;
      });
    }, tickMs);

    return () => window.clearInterval(timerId);
  }, [audio, equippedStriker.turnSeconds, isHumanTurnActive]);

  const startFreshMatch = useCallback(
    (nextMode: GameMode, nextDifficulty: AiDifficulty, nextVariant: GameVariant) => {
      audio.unlock();
      setMode(nextMode);
      setDifficulty(nextDifficulty);
      setVariant(nextVariant);
      setSpin(0);
      const fresh = createInitialMatchState(nextMode, nextDifficulty, nextVariant);
      setMatch(fresh);
      engineRef.current?.syncExternalMatch(fresh);
      setModeModalOpen(false);
      setLockerOpen(false);
      setTurnTimeLeft(equippedStriker.turnSeconds);
      setScreenState('playing');
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    },
    [audio, equippedStriker.turnSeconds]
  );

  const handleTitleVariantChange = useCallback(
    (nextVariant: GameVariant) => {
      setVariant(nextVariant);
      if (screenState === 'title') {
        const preview = createInitialMatchState(mode, difficulty, nextVariant);
        setMatch(preview);
        engineRef.current?.syncExternalMatch(preview);
      }
    },
    [difficulty, mode, screenState]
  );

  const handleStartFromTitle = useCallback(() => {
    startFreshMatch(mode, difficulty, variant);
  }, [difficulty, mode, startFreshMatch, variant]);

  const handleNewGame = useCallback(() => {
    startFreshMatch(mode, difficulty, variant);
  }, [difficulty, mode, startFreshMatch, variant]);

  const handleOpenModeSwitch = useCallback(() => {
    setPendingVariant(variant);
    setPendingMode(mode);
    setPendingDifficulty(difficulty);
    setModeModalOpen(true);
  }, [difficulty, mode, variant]);

  const handleApplyModeSwitch = useCallback(() => {
    startFreshMatch(pendingMode, pendingDifficulty, pendingVariant);
  }, [pendingDifficulty, pendingMode, pendingVariant, startFreshMatch]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => !prev);
  }, []);

  const handleResetStriker = useCallback(() => {
    setSpin(0);
    engineRef.current?.resetStrikerPosition();
  }, []);

  const handleStrikerSlide = useCallback((x: number) => {
    engineRef.current?.slideStrikerTo(x);
  }, []);

  const handleSelectStriker = useCallback(
    (id: StrikerSkinId) => {
      setProfile((prev) => {
        const res = unlockOrEquipStriker(prev, id);
        if (res.changed) {
          audio.playCoverSuccess();
        }
        return res.nextProfile;
      });
    },
    [audio]
  );

  const handleSelectBoard = useCallback(
    (id: BoardThemeId) => {
      setProfile((prev) => {
        const res = unlockOrEquipBoard(prev, id);
        if (res.changed) {
          audio.playCoverSuccess();
        }
        return res.nextProfile;
      });
    },
    [audio]
  );

  const handleSelectAvatar = useCallback((id: AvatarId) => {
    setProfile((prev) => ({ ...prev, avatarId: id }));
  }, []);

  const handleRoundComplete = useCallback((finalState: MatchState) => {
    if (!finalState.roundSummary) {
      setMatch(finalState);
      setScreenState('gameover');
      return;
    }

    const { nextProfile, reward } = applyMatchOutcome(
      profileRef.current,
      finalState.roundSummary,
      finalState.mode,
      finalState.difficulty
    );
    profileRef.current = nextProfile;
    setProfile(nextProfile);
    setMatch({
      ...finalState,
      roundSummary: {
        ...finalState.roundSummary,
        reward,
      },
    });
    setScreenState('gameover');
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement && e.target.type !== 'range') {
        return;
      }

      if (lockerOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setLockerOpen(false);
        }
        return;
      }

      if (modeModalOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setModeModalOpen(false);
        }
        return;
      }

      if (screenState === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStartFromTitle();
        }
        return;
      }

      if (screenState === 'gameover') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleNewGame();
        }
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleToggleMute();
        return;
      }

      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (screenState === 'playing') {
          e.preventDefault();
          setScreenState('paused');
        } else if (screenState === 'paused') {
          e.preventDefault();
          setScreenState('playing');
        }
        return;
      }

      if (screenState === 'playing') {
        if (e.key === 'r' || e.key === 'R') {
          e.preventDefault();
          handleResetStriker();
        } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          e.preventDefault();
          engineRef.current?.nudgeStriker(-14);
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          e.preventDefault();
          engineRef.current?.nudgeStriker(14);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleNewGame,
    handleResetStriker,
    handleStartFromTitle,
    handleToggleMute,
    lockerOpen,
    modeModalOpen,
    screenState,
  ]);

  const turnProgress =
    equippedStriker.turnSeconds > 0
      ? turnTimeLeft / equippedStriker.turnSeconds
      : 1;

  return (
    <main
      className="fixed inset-0 h-dvh w-screen overflow-hidden flex flex-col select-none"
      style={{ background: equippedBoard.arenaBg }}
    >
      {/* Top Bar: Profile + Coins + XP + Locker on Title, or Compact Tournament Arena Header in Match */}
      {screenState === 'title' ? (
        <ProfileTopBar
          profile={profile}
          muted={muted}
          onOpenLocker={() => setLockerOpen(true)}
          onToggleMute={handleToggleMute}
        />
      ) : (
        <TournamentTopHud
          match={match}
          profile={profile}
          turnProgress={turnProgress}
          muted={muted}
          onOpenLocker={() => setLockerOpen(true)}
          onOpenModeSwitch={handleOpenModeSwitch}
          onToggleMute={handleToggleMute}
          onPause={() => setScreenState('paused')}
        />
      )}

      {/* Main Unobstructed Playfield Stage */}
      <section
        aria-label="Carrom Board Playfield"
        className="flex-1 min-h-0 w-full flex flex-col items-center justify-center relative"
      >
        <CarromBoardCanvas
          initialMatch={match}
          screenState={screenState}
          boardThemeId={profile.selectedBoardId}
          strikerSkinId={profile.selectedStrikerId}
          forceMultiplier={equippedStriker.forceMultiplier}
          aimMultiplier={equippedStriker.aimMultiplier}
          spin={spin}
          audio={audio}
          engineRef={engineRef}
          onMatchUpdate={setMatch}
          onRoundComplete={handleRoundComplete}
          onShotFired={() => setSpin(0)}
        />

        {screenState === 'title' ? (
          <TitleOverlay
            profile={profile}
            variant={variant}
            mode={mode}
            difficulty={difficulty}
            onVariantChange={handleTitleVariantChange}
            onModeChange={setMode}
            onDifficultyChange={setDifficulty}
            onOpenLocker={() => setLockerOpen(true)}
            onStart={handleStartFromTitle}
          />
        ) : (
          <BottomProControlDock
            match={match}
            strikerSkinId={profile.selectedStrikerId}
            spin={spin}
            canControlStriker={isHumanTurnActive}
            onStrikerSlide={handleStrikerSlide}
            onSpinChange={setSpin}
            onResetStriker={handleResetStriker}
            onNewGame={handleNewGame}
          />
        )}
      </section>

      {/* Pause Modal */}
      {screenState === 'paused' && !modeModalOpen && !lockerOpen && (
        <PauseModal
          variant={variant}
          mode={mode}
          difficulty={difficulty}
          onResume={() => setScreenState('playing')}
          onRestart={handleNewGame}
          onOpenLocker={() => setLockerOpen(true)}
          onOpenModeSwitch={handleOpenModeSwitch}
          onReturnTitle={() => {
            const fresh = createInitialMatchState(mode, difficulty, variant);
            setMatch(fresh);
            engineRef.current?.syncExternalMatch(fresh);
            setScreenState('title');
          }}
        />
      )}

      {/* Match-End Celebration Overlay */}
      {screenState === 'gameover' &&
        match.roundSummary &&
        !modeModalOpen &&
        !lockerOpen && (
          <RoundSummaryModal
            summary={match.roundSummary}
            profile={profile}
            mode={mode}
            onRematch={handleNewGame}
            onOpenLocker={() => setLockerOpen(true)}
            onSwitchMode={handleOpenModeSwitch}
          />
        )}

      {/* Switch Arena Mode Modal */}
      {modeModalOpen && (
        <ModeModal
          variant={pendingVariant}
          mode={pendingMode}
          difficulty={pendingDifficulty}
          onVariantChange={setPendingVariant}
          onModeChange={setPendingMode}
          onDifficultyChange={setPendingDifficulty}
          onApply={handleApplyModeSwitch}
          onClose={() => setModeModalOpen(false)}
        />
      )}

      {/* Equipment Locker & Shop Modal */}
      {lockerOpen && (
        <ShopLockerModal
          profile={profile}
          onSelectStriker={handleSelectStriker}
          onSelectBoard={handleSelectBoard}
          onSelectAvatar={handleSelectAvatar}
          onClose={() => setLockerOpen(false)}
        />
      )}
    </main>
  );
}
