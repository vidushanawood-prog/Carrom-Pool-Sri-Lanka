import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applySpinResult,
  claimFreeGiftBox,
  claimFreeReward,
  claimInboxMessage,
  claimPassMilestone,
  createDefaultLobbyState,
  formatCoins,
  formatCompactOfferTimer,
  formatDhm,
  formatHms,
  getUnreadInboxCount,
  grantCurrencyBundle,
  openChestSlot,
  tickLobbyTimers,
} from './lobby';

test('default lobby state matches reference starting balances, badges, and timers', () => {
  const s = createDefaultLobbyState();
  assert.equal(s.level, 9);
  assert.equal(s.gems, 16);
  assert.equal(s.coins, 10447);
  assert.equal(formatCoins(s.coins), '10,447');
  assert.equal(s.freeRewardsLeft, 5);
  assert.equal(s.freeGiftAvailable, true);
  assert.equal(s.eventsBadgeCount, 8);
  assert.equal(getUnreadInboxCount(s), 2);
  assert.equal(formatHms(s.luckyShotSec), '23h 58m 57s');
  assert.equal(formatDhm(s.leaderboardSec), '1d 03h 16m');
  assert.equal(formatCompactOfferTimer(s.dragonOfferSec), '1d 21h');
  assert.equal(formatCompactOfferTimer(s.packOfferSec), '1w 21h');
  assert.equal(formatCompactOfferTimer(s.cinemaOfferSec), '2d 21h');
});

test('lobby timers decrement cleanly each second', () => {
  const s = createDefaultLobbyState();
  const next = tickLobbyTimers(s, 61);
  assert.equal(formatHms(next.luckyShotSec), '23h 57m 56s');
  assert.equal(formatDhm(next.leaderboardSec), '1d 03h 15m');
});

test('claiming Free Rewards, Gift Box, Pass Milestone, and Inbox updates balances and clears badges', () => {
  let s = createDefaultLobbyState();

  const r1 = claimFreeReward(s);
  assert.equal(r1.claimed, true);
  assert.equal(r1.next.freeRewardsLeft, 4);
  assert.equal(r1.next.coins, s.coins + r1.coinsEarned);
  assert.equal(r1.next.gems, s.gems + r1.gemsEarned);
  s = r1.next;

  const gift = claimFreeGiftBox(s);
  assert.equal(gift.claimed, true);
  assert.equal(gift.next.freeGiftAvailable, false);
  assert.equal(claimFreeGiftBox(gift.next).claimed, false);
  s = gift.next;

  const pass = claimPassMilestone(s);
  assert.equal(pass.claimed, true);
  assert.equal(pass.next.passRewardsClaimed, 2);
  s = pass.next;

  const msg = claimInboxMessage(s, 'welcome-bonus');
  assert.equal(msg.claimed, true);
  assert.equal(getUnreadInboxCount(msg.next), 1);
});

test('spin wheel, chest opening, and shop currency exchange update coins & gems safely', () => {
  let s = createDefaultLobbyState();

  const spin = applySpinResult(s, 3); // 1,000 Coins
  assert.equal(spin.spun, true);
  assert.equal(spin.next.freeSpinsLeft, 1);
  assert.equal(spin.next.coins, s.coins + 1000);
  s = spin.next;

  const chest = openChestSlot(s, 1);
  assert.equal(chest.opened, true);
  assert.equal(chest.next.coins, s.coins + 400);
  assert.equal(chest.next.gems, s.gems + 2);
  assert.equal(openChestSlot(chest.next, 1).opened, false);
  s = chest.next;

  const exchange = grantCurrencyBundle(s, 2000, 0, 5);
  assert.equal(exchange.ok, true);
  assert.equal(exchange.next.coins, s.coins + 2000);
  assert.equal(exchange.next.gems, s.gems - 5);

  const insufficient = grantCurrencyBundle(s, 10000, 0, 999);
  assert.equal(insufficient.ok, false);
});
