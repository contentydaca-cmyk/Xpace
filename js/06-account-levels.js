// Permanent account progression. Seasonal pass XP is stored separately.
const ACCOUNT_LEVEL_CAP = 100;
const ORIGINAL_ACCOUNT_LEVEL_CAP = 30;
const ORIGINAL_ACCOUNT_CRAFT_LEVEL = 25;
const ACCOUNT_LEVEL_REWARDS = [{
    level: 1, totalXp: 0, sparks: 0, cumulativeSparks: 0
}];
const ACCOUNT_LEVEL_MILESTONES = {
    3: { capsule: 'standard' },
    5: { titleId: 'account_neon_ace', capsule: 'standard' },
    10: { capsule: 'standard' },
    13: { capsule: 'standard' },
    15: { titleId: 'account_vector_master' },
    17: { capsule: 'standard' },
    20: { capsule: 'deep' },
    23: { capsule: 'standard' },
    [ORIGINAL_ACCOUNT_CRAFT_LEVEL]: { freeCraft: true },
    26: { capsule: 'deep' },
    30: { capsule: 'standard' },
    33: { capsule: 'standard' },
    38: { moduleId: 'phase_relay' },
    43: { capsule: 'deep' },
    49: { capsule: 'deep' },
    55: { freeCraft: true },
    61: { capsule: 'standard' },
    66: { capsule: 'standard' },
    72: { capsule: 'deep' },
    78: { superId: 'polar_capture' },
    82: { capsule: 'standard' },
    85: { freeCraft: true },
    90: { frameId: 'stellar_atlas' },
    92: { capsule: 'deep' },
    97: { capsule: 'deep' },
    [ACCOUNT_LEVEL_CAP]: { titleId: 'account_xpace_legend', frameId: 'account_apex' }
};

for (let level = 2; level <= ACCOUNT_LEVEL_CAP; level++) {
    const step = Math.min(level, ORIGINAL_ACCOUNT_LEVEL_CAP) - 2;
    const extended = Math.max(0, level - ORIGINAL_ACCOUNT_LEVEL_CAP);
    const previous = ACCOUNT_LEVEL_REWARDS.at(-1);
    const sparks = 40 + 15 * step + Math.floor(step ** 2 / 3) + 4 * extended;
    ACCOUNT_LEVEL_REWARDS.push({
        level,
        totalXp: previous.totalXp + 100 + 12 * step + 2 * step ** 2 + 16 * extended,
        sparks,
        cumulativeSparks: previous.cumulativeSparks + sparks,
        ...ACCOUNT_LEVEL_MILESTONES[level]
    });
}

const ACCOUNT_XP_CAP = ACCOUNT_LEVEL_REWARDS.at(-1).totalXp;
const ACCOUNT_CRAFT_LEVELS = ACCOUNT_LEVEL_REWARDS.filter(reward => reward.freeCraft).map(reward => reward.level);

function mergeAccountExperience(a = {}, b = {}) {
    const accountXpByDevice = {};
    for (const profile of [a, b]) {
        for (const [device, xp] of Object.entries(profile?.accountXpByDevice || {})) {
            if (!/^pilot-[a-z0-9]{1,16}$/.test(device) || !Number.isSafeInteger(xp) || xp <= 0) continue;
            accountXpByDevice[device] = Math.min(ACCOUNT_XP_CAP, Math.max(accountXpByDevice[device] || 0, xp));
        }
    }
    return accountXpByDevice;
}

function getAccountLevelInfo(profile) {
    const totalXp = Math.min(ACCOUNT_XP_CAP,
        Object.values(profile.accountXpByDevice || {}).reduce((sum, xp) => sum + xp, 0));
    const nextIndex = ACCOUNT_LEVEL_REWARDS.findIndex(reward => reward.totalXp > totalXp);
    const current = ACCOUNT_LEVEL_REWARDS[nextIndex < 0 ? ACCOUNT_LEVEL_CAP - 1 : nextIndex - 1];
    const next = ACCOUNT_LEVEL_REWARDS[nextIndex];
    return {
        level: current.level, totalXp, next,
        currentXp: totalXp - current.totalXp,
        requiredXp: next ? next.totalXp - current.totalXp : 0
    };
}

function accountXpForRun(seconds, score, sectors) {
    if (seconds < 10 && sectors === 0) return 0;
    return Math.floor(seconds / 2) + Math.floor(Math.sqrt(Math.max(0, score) / 5)) + sectors * 15;
}

function availableAccountCraftLevels(profile) {
    const { level } = getAccountLevelInfo(profile);
    return ACCOUNT_CRAFT_LEVELS.filter(milestone => milestone <= level && !profile.accountCraftClaims?.[milestone]);
}

function applyAccountLevelRewards(profile, balanceSnapshot = profile) {
    const accountXpByDevice = mergeAccountExperience(profile);
    const { level } = getAccountLevelInfo({ accountXpByDevice });
    const paidThrough = Number.isInteger(balanceSnapshot.accountRewardedLevel)
        ? Math.max(1, Math.min(level, balanceSnapshot.accountRewardedLevel))
        : 1;
    const rewards = ACCOUNT_LEVEL_REWARDS.slice(0, level);
    const earnedSparks = rewards.at(-1).cumulativeSparks - ACCOUNT_LEVEL_REWARDS[paidThrough - 1].cumulativeSparks;

    return {
        ...profile,
        accountXpByDevice,
        // Store which levels are included in this spark balance so two snapshots
        // can settle the same reward or unlock an extra level without double credit.
        accountRewardedLevel: level,
        sparks: (Number(profile.sparks) || 0) + earnedSparks,
        unlockedMasks: [...new Set([...(profile.unlockedMasks || []), ...rewards.flatMap(reward => reward.moduleId || [])])],
        unlockedSupers: [...new Set([...(profile.unlockedSupers || []), ...rewards.flatMap(reward => reward.superId || [])])],
        unlockedTitles: [...new Set([...(profile.unlockedTitles || []), ...rewards.flatMap(reward => reward.titleId || [])])],
        unlockedProfileFrames: [...new Set([...(profile.unlockedProfileFrames || []), ...rewards.flatMap(reward => reward.frameId || [])])]
    };
}
