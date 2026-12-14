// Milestones use existing profile progress, including previously claimed contracts.
const CAPSULE_MILESTONES = [
    ...[2500, 5000, 10000, 15000, 20000, 30000].map((target, index) => ({
        id: 'score-' + target, stat: 'score', target, deep: index >= 3
    })),
    ...[2, 4, 6, 8, 12, 16].map((target, index) => ({
        id: 'sectors-' + target, stat: 'sectors', target, deep: index >= 3
    })),
    ...[1, 3, 5, 8, 12, 16].map((target, index) => ({
        id: 'contracts-' + target, stat: 'contracts', target, deep: index >= 3
    })),
    ...ACCOUNT_LEVEL_REWARDS.filter(reward => reward.capsule).map(reward => ({
        id: 'account-' + reward.level, stat: 'account', target: reward.level, deep: reward.capsule === 'deep'
    }))
];
const CAPSULE_DAILY_SCORE = 6000;
const CAPSULE_DAILY_SECTORS = 4;
const CAPSULE_DAILY_RECEIPTS = 14;
const CAPSULE_DROP_TABLE = {
    standard: { sparks: [180, 360], weights: [68, 15, 9, 8] },
    deep: { sparks: [350, 700], weights: [52, 18, 12, 18] }
};
const CAPSULE_MODULES = MASK_CATALOG.filter(item => item.cost > 0 && !item.contractOnly && !item.accountOnly);
const CAPSULE_SUPERS = SUPER_CATALOG.filter(item => !item.accountOnly);
const CAPSULE_EXCLUSIVES = [
    ['ship', 'unlockedShips', SHIP_CATALOG.find(item => item.id === 'capsule_horizon')],
    ['trail', 'unlockedTrails', TRAIL_CATALOG.find(item => item.id === 'capsule_afterimage')],
    ['frame', 'unlockedProfileFrames', getProfileFrame('capsule_lock')],
    ['theme', 'unlockedThemes', PROFILE_THEMES.find(item => item.id === 'capsule_ion')]
];

function capsuleProgress(state, stat) {
    if (stat === 'account') return getAccountLevelInfo(state).level;
    if (stat === 'sectors') return Number(state.bestExpeditionSectors) || 0;
    if (stat === 'contracts') {
        const claimed = new Set(state.claimedContracts || []);
        return SPARK_CONTRACTS.filter(contract => claimed.has(contract.id)).length;
    }
    return Math.max(0, Number(state.bestScore) || 0, Number(state.bestScoreDrive) || 0, Number(state.bestScoreClearance) || 0);
}

function dailyCapsule(state) {
    return { id: state.capsuleRunDay ? 'daily-' + state.capsuleRunDay : '', stat: 'daily', deep: false };
}

function purchasedWinterCapsules(state) {
    return [...WINTER_CAPSULES.values()].filter(capsule => winterCapsulePurchased(state, capsule.id));
}

function capsuleReady(state, capsule) {
    if (!capsule.id || Object.hasOwn(state.openedCapsules || {}, capsule.id)) return false;
    if (capsule.stat === 'winter') return winterCapsulePurchased(state, capsule.id);
    return capsule.stat === 'daily' || capsuleProgress(state, capsule.stat) >= capsule.target;
}

function availableCapsuleCount(state) {
    return [...CAPSULE_MILESTONES, dailyCapsule(state), ...purchasedWinterCapsules(state)].filter(capsule => capsuleReady(state, capsule)).length;
}

function mergeCapsuleProgress(older = {}, newer = {}) {
    const dayPattern = /^\d{4}-\d{2}-\d{2}$/;
    const day = value => typeof value === 'string' && dayPattern.test(value) ? value : '';
    const openedCapsules = {};
    const dailyIds = new Set();
    for (const snapshot of [older, newer]) {
        for (const [id, sparks] of Object.entries(snapshot.openedCapsules || {})) {
            const daily = id.startsWith('daily-') && day(id.slice(6));
            if (!daily && !WINTER_CAPSULES.has(id) && !CAPSULE_MILESTONES.some(capsule => capsule.id === id)) continue;
            if (!Number.isInteger(sparks) || sparks < 0 || sparks > CAPSULE_DROP_TABLE.deep.sparks[1]) continue;
            openedCapsules[id] = sparks;
            if (daily) dailyIds.add(id);
        }
    }
    // The daily slot only advances. Retain recent receipts for sync without growing the relay payload indefinitely.
    for (const id of [...dailyIds].sort().slice(0, -CAPSULE_DAILY_RECEIPTS)) delete openedCapsules[id];
    const oldDay = day(older.capsuleRunDay);
    const newDay = day(newer.capsuleRunDay);
    return { openedCapsules, capsuleRunDay: newDay > oldDay ? newDay : oldDay };
}

function sparksWithCapsuleRewards(balance, openedCapsules, balanceSnapshot) {
    const included = balanceSnapshot.openedCapsules || {};
    for (const [id, sparks] of Object.entries(openedCapsules || {})) {
        if (!Object.hasOwn(included, id)) balance += sparks;
    }
    return balance;
}

function capsuleRandom(seed) {
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) hash = Math.imul(hash ^ seed.charCodeAt(i), 16777619);
    hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
    hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
    return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
}

function openRewardCapsule(state, id, pilotId) {
    const daily = dailyCapsule(state);
    const capsule = id === daily.id ? daily : WINTER_CAPSULES.get(id) || CAPSULE_MILESTONES.find(entry => entry.id === id);
    if (!capsule || !capsuleReady(state, capsule)) return null;

    // Reopening the same entitlement on another device draws the same underlying item.
    const seed = `${pilotId}|${id}`;
    const table = CAPSULE_DROP_TABLE[capsule.deep ? 'deep' : 'standard'];
    const [sparksWeight, moduleWeight, superWeight] = table.weights;
    const roll = capsuleRandom(seed + '|type') * 100;
    const itemRoll = capsuleRandom(seed + '|item');
    let drop;
    if (roll >= sparksWeight + moduleWeight + superWeight) {
        drop = CAPSULE_EXCLUSIVES[Math.floor(itemRoll * CAPSULE_EXCLUSIVES.length)];
    } else if (roll >= sparksWeight + moduleWeight) {
        drop = ['super', 'unlockedSupers', CAPSULE_SUPERS[Math.floor(itemRoll * CAPSULE_SUPERS.length)]];
    } else if (roll >= sparksWeight) {
        drop = ['module', 'unlockedMasks', CAPSULE_MODULES[Math.floor(itemRoll * CAPSULE_MODULES.length)]];
    }

    const [min, max] = table.sparks;
    const [kind, inventory, item] = drop || [];
    const duplicate = item && state[inventory].includes(item.id);
    const sparks = !item ? min + Math.floor(itemRoll * (max - min + 1)) : duplicate ? max : 0;
    if (item && !duplicate) state[inventory].push(item.id);
    state.openedCapsules[id] = sparks;
    if (capsule.stat === 'daily') Object.assign(state, mergeCapsuleProgress(state));
    state.sparks += sparks;
    return { capsule, kind: sparks ? 'sparks' : kind, item, duplicate: Boolean(duplicate), sparks };
}
