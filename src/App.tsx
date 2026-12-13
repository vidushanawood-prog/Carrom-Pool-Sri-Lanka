import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BoardEngineHandle,
  CarromBoardCanvas,
} from './components/CarromBoardCanvas';
import { CarromLobbyScreen } from './components/CarromLobbyScreen';
import {
  BottomProControlDock,
  TournamentTopHud,
} from './components/GameHud';
import {
  ModeModal,
  PauseModal,
  RoundSummaryModal,
} from './components/GameModals';
import { ShopLockerModal } from './components/ShopLockerModal';
import { CarromAudio } from './game/audio';
import { BOARD_CENTER } from './game/constants';
import {
  applySpinResult,
  claimFreeGiftBox,
  claimFreeReward,
  claimInboxMessage,
  claimPassMilestone,
  createDefaultLobbyState,
  grantCurrencyBundle,
  loadLobbyState,
  LobbyModalId,
  LobbyState,
  LobbyTabId,
  openChestSlot,
  saveLobbyState,
  tickLobbyTimers,
} from './game/lobby';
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

  const [lobby, setLobby] = useState<LobbyState>(() => loadLobbyState());
  const [profile, setProfile] = useState<PlayerProfile>(() => {
    const loaded = loadProfile();
    const initialLobby = loadLobbyState();
    return {
      ...loaded,
      level: initialLobby.level,
      coins: initialLobby.coins,
      avatarId: initialLobby.avatarId,
      selectedStrikerId: initialLobby.selectedStrikerId,
      unlockedStrikers: initialLobby.unlockedStrikers,
      selectedBoardId: initialLobby.selectedBoardId,
      unlockedBoards: initialLobby.unlockedBoards,
    };
  });

  const [activeTab, setActiveTab] = useState<LobbyTabId>('home');
  const [activeModal, setActiveModal] = useState<LobbyModalId>(null);
  const [selectedPlayVariant, setSelectedPlayVariant] = useState<GameVariant>('disc_pool');
  const [isEventMode, setIsEventMode] = useState(false);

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
  const lobbyRef = useRef<LobbyState>(lobby);
  lobbyRef.current = lobby;

  // Persist lobby state and profile in localStorage
  useEffect(() => {
    saveLobbyState(lobby);
  }, [lobby]);

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  // Live 1-second timer tick for Lobby countdown cards & offer timers
  useEffect(() => {
    if (screenState !== 'title') return;
    const id = window.setInterval(() => {
      setLobby((prev) => tickLobbyTimers(prev, 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [screenState]);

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

  const syncCoinsToProfile = useCallback((nextLobby: LobbyState) => {
    setProfile((prev) => ({
      ...prev,
      level: nextLobby.level,
      coins: nextLobby.coins,
      avatarId: nextLobby.avatarId,
      selectedStrikerId: nextLobby.selectedStrikerId,
      unlockedStrikers: nextLobby.unlockedStrikers,
      selectedBoardId: nextLobby.selectedBoardId,
      unlockedBoards: nextLobby.unlockedBoards,
    }));
  }, []);

  const startFreshMatch = useCallback(
    (nextMode: GameMode, nextDifficulty: AiDifficulty, nextVariant: GameVariant) => {
      audio.unlock();
      setMode(nextMode);
      setDifficulty(nextDifficulty);
      setVariant(nextVariant);
      setSpin(0);
      setLobby((prev) => ({
        ...prev,
        lastMode: nextMode,
        lastDifficulty: nextDifficulty,
        lastVariant: nextVariant,
      }));
      const fresh = createInitialMatchState(nextMode, nextDifficulty, nextVariant);
      setMatch(fresh);
      engineRef.current?.syncExternalMatch(fresh);
      setActiveModal(null);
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

  const handleOpenPlayMode = useCallback((nextVariant: GameVariant, eventMode = false) => {
    setSelectedPlayVariant(nextVariant);
    setIsEventMode(eventMode);
    setActiveModal('play_mode');
  }, []);

  const handleOpenModal = useCallback((modal: LobbyModalId) => {
    if (modal === 'settings') {
      setLobby((prev) => (prev.settingsAlert ? { ...prev, settingsAlert: false } : prev));
    }
    setActiveModal(modal);
  }, []);

  const commitLobbyUpdate = useCallback(
    (nextLobby: LobbyState) => {
      lobbyRef.current = nextLobby;
      saveLobbyState(nextLobby);
      setLobby(nextLobby);
      syncCoinsToProfile(nextLobby);
    },
    [syncCoinsToProfile]
  );

  const handleClaimFreeReward = useCallback(() => {
    const res = claimFreeReward(lobbyRef.current);
    if (res.claimed) {
      commitLobbyUpdate(res.next);
      audio.playCoverSuccess();
    }
    return { coinsEarned: res.coinsEarned, gemsEarned: res.gemsEarned, claimed: res.claimed };
  }, [audio, commitLobbyUpdate]);

  const handleClaimGiftBox = useCallback(() => {
    const res = claimFreeGiftBox(lobbyRef.current);
    if (res.claimed) {
      commitLobbyUpdate(res.next);
      audio.playCoverSuccess();
    }
    return { coinsEarned: res.coinsEarned, gemsEarned: res.gemsEarned, claimed: res.claimed };
  }, [audio, commitLobbyUpdate]);

  const handleClaimInbox = useCallback(
    (id: string) => {
      const res = claimInboxMessage(lobbyRef.current, id);
      if (res.claimed) {
        commitLobbyUpdate(res.next);
        audio.playCoverSuccess();
      }
    },
    [audio, commitLobbyUpdate]
  );

  const handleClaimPassMilestone = useCallback(() => {
    const res = claimPassMilestone(lobbyRef.current);
    if (res.claimed) {
      commitLobbyUpdate(res.next);
      audio.playCoverSuccess();
    }
  }, [audio, commitLobbyUpdate]);

  const handleSpinComplete = useCallback(
    (segmentIndex: number) => {
      const res = applySpinResult(lobbyRef.current, segmentIndex);
      if (res.spun) {
        commitLobbyUpdate(res.next);
        audio.playCoverSuccess();
      }
      return { reward: res.reward, spun: res.spun };
    },
    [audio, commitLobbyUpdate]
  );

  const handleOpenChest = useCallback(
    (chestId: number) => {
      const res = openChestSlot(lobbyRef.current, chestId);
      if (res.opened) {
        commitLobbyUpdate(res.next);
        audio.playCoverSuccess();
      }
    },
    [audio, commitLobbyUpdate]
  );

  const handleGrantBundle = useCallback(
    (coins: number, gems: number, costGems = 0) => {
      const res = grantCurrencyBundle(lobbyRef.current, coins, gems, costGems);
      if (res.ok) {
        commitLobbyUpdate(res.next);
        audio.playCoverSuccess();
      }
      return res.ok;
    },
    [audio, commitLobbyUpdate]
  );

  const handleBuyNoAds = useCallback(() => {
    const cur = lobbyRef.current;
    if (cur.noAdsOwned || cur.gems < 10) return false;
    const next: LobbyState = {
      ...cur,
      gems: cur.gems - 10,
      coins: cur.coins + 1500,
      noAdsOwned: true,
    };
    commitLobbyUpdate(next);
    audio.playCoverSuccess();
    return true;
  }, [audio, commitLobbyUpdate]);

  const handleResetLobbyDemo = useCallback(() => {
    const fresh = createDefaultLobbyState();
    commitLobbyUpdate(fresh);
  }, [commitLobbyUpdate]);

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
      const res = unlockOrEquipStriker(profileRef.current, id);
      if (res.changed) {
        audio.playCoverSuccess();
        profileRef.current = res.nextProfile;
        setProfile(res.nextProfile);
        setLobby((prev) => ({
          ...prev,
          coins: res.nextProfile.coins,
          selectedStrikerId: res.nextProfile.selectedStrikerId,
          unlockedStrikers: res.nextProfile.unlockedStrikers,
        }));
      }
    },
    [audio]
  );

  const handleSelectBoard = useCallback(
    (id: BoardThemeId) => {
      const res = unlockOrEquipBoard(profileRef.current, id);
      if (res.changed) {
        audio.playCoverSuccess();
        profileRef.current = res.nextProfile;
        setProfile(res.nextProfile);
        setLobby((prev) => ({
          ...prev,
          coins: res.nextProfile.coins,
          selectedBoardId: res.nextProfile.selectedBoardId,
          unlockedBoards: res.nextProfile.unlockedBoards,
        }));
      }
    },
    [audio]
  );

  const handleSelectAvatar = useCallback((id: AvatarId) => {
    setProfile((prev) => ({ ...prev, avatarId: id }));
    setLobby((prev) => ({ ...prev, avatarId: id }));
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
    setLobby((prev) => ({
      ...prev,
      coins: nextProfile.coins,
      level: Math.max(prev.level, nextProfile.level),
    }));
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

      if (screenState === 'title') {
        if (activeModal && e.key === 'Escape') {
          e.preventDefault();
          setActiveModal(null);
        }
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
    activeModal,
    handleNewGame,
    handleResetStriker,
    handleToggleMute,
    lockerOpen,
    modeModalOpen,
    screenState,
  ]);

  if (screenState === 'title') {
    return (
      <CarromLobbyScreen
        lobby={lobby}
        activeTab={activeTab}
        activeModal={activeModal}
        selectedPlayVariant={selectedPlayVariant}
        isEventMode={isEventMode}
        muted={muted}
        onTabChange={setActiveTab}
        onOpenModal={handleOpenModal}
        onOpenPlayMode={handleOpenPlayMode}
        onToggleMute={handleToggleMute}
        onResetLobbyDemo={handleResetLobbyDemo}
        onClaimFreeReward={handleClaimFreeReward}
        onClaimGiftBox={handleClaimGiftBox}
        onClaimInbox={handleClaimInbox}
        onClaimPassMilestone={handleClaimPassMilestone}
        onSpinComplete={handleSpinComplete}
        onOpenChest={handleOpenChest}
        onGrantBundle={handleGrantBundle}
        onBuyNoAds={handleBuyNoAds}
        onSelectStriker={handleSelectStriker}
        onSelectBoard={handleSelectBoard}
        onSelectAvatar={handleSelectAvatar}
        onLaunchMatch={(v, m, d) => startFreshMatch(m, d, v)}
      />
    );
  }

  const turnProgress =
    equippedStriker.turnSeconds > 0
      ? turnTimeLeft / equippedStriker.turnSeconds
      : 1;

  return (
    <main
      className="fixed inset-0 h-dvh w-screen overflow-hidden flex flex-col select-none"
      style={{ background: equippedBoard.arenaBg }}
    >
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
      </section>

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
            setScreenState('title');
            setActiveTab('home');
          }}
        />
      )}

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
