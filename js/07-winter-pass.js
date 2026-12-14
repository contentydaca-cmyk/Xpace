const WINTER_PASS = {
    id: 'winter-2027',
    startsAt: Date.parse('2026-12-12T00:00:00+04:00'),
    limits: [15, 25, 35, 45, 60],
    finalSnowflakes: 26,
    snowflakeSparkValue: 5, exchangeSparkLimit: 2000,
    firstPickupAt: 6, pickupInterval: 12, pickupJitter: 4
};
const WINTER_DAY_MS = 86400000;
const WINTER_XP = [0];
for (let level = 1; level <= 60; level++) {
    WINTER_XP.push(WINTER_XP[level - 1] + 200 + Math.floor((level - 1) / 10) * 15);
}

const WINTER_QUEST_SNOWFLAKES = { weekly: 5, season: 12 };
const WINTER_DAILY_EXTRA = ['flights_20s', 3, 135];
const WINTER_DAILY = [
    [['score', 32000, 115], ['flight', 240, 145], ['blue_sparks', 24, 155], WINTER_DAILY_EXTRA],
    [['score', 44000, 150], ['flight', 300, 160], ['total_coins', 2, 125], WINTER_DAILY_EXTRA],
    [['score', 36000, 130], ['flight', 270, 155], ['powerups', 4, 140], WINTER_DAILY_EXTRA]
];
const WINTER_WEEKLY = [
    [['score', 250000, 490], ['flight', 1600, 465], ['blue_sparks', 155, 435], ['score', 65000, 230, 'DRIVE'], ['flights_20s', 12, 275]],
    [['score', 290000, 535], ['flight', 1800, 480], ['total_coins', 13, 455], ['weapon_buffs', 6, 250, 'CLEARANCE'], ['score', 120000, 310, 'CLEARANCE']],
    [['score', 310000, 550], ['flight', 1800, 490], ['powerups', 26, 465], ['expedition_sectors', 8, 270, 'EXPEDITION'], ['total_coins', 16, 350]],
    [['score', 350000, 580], ['flight', 1900, 520], ['total_coins', 15, 490], ['blackbox_extracted_data', 2500, 300, 'BLACKBOX'], ['powerups', 26, 370]],
    [['score', 390000, 635], ['flight', 2150, 565], ['blue_sparks', 180, 510], ['boss_rush_defeats', 4, 320, 'BOSS_RUSH'], ['blackbox_extracted_data', 5500, 425, 'BLACKBOX']]
];
const WINTER_SEASON_QUESTS = [
    ['score', 750000, 880], ['flight', 5600, 1020], ['blue_sparks', 520, 940],
    ['total_coins', 45, 1080], ['powerups', 90, 1130], ['score', 1800000, 1280],
    ['flight', 13500, 1450], ['total_coins', 115, 1390], ['flights_20s', 35, 650]
];
const WINTER_QUEST_EVENTS = new Set(
    [...WINTER_DAILY.flat(), ...WINTER_WEEKLY.flat(), ...WINTER_SEASON_QUESTS].map(([event]) => event)
);
const WINTER_PRIZES = {
    4: ['craft', 'Бесплатный крафт'],
    9: ['trail', 'Зимняя метель', 'winter_crystals'],
    15: ['ship', 'Frost Manta', 'winter_courier'],
    19: ['craft', 'Бесплатный крафт'],
    25: ['trail', 'Фейерверк «Салют»', 'cryo_frost'],
    29: ['craft', 'Бесплатный крафт'],
    35: ['title', 'Хранитель метели', 'winter_keeper'],
    41: ['trail', 'Сияющая гирлянда', 'winter_ribbon'],
    45: ['craft', 'Бесплатный крафт'],
    54: ['ship', 'Северная заря', 'winter_aurora']
};
const WINTER_CRAFT_LEVELS = Object.keys(WINTER_PRIZES).map(Number).filter(level => WINTER_PRIZES[level][0] === 'craft');
// Weekly totals: 20, 14, 14, 14 and 34. Claimed levels retain their original sparks.
const WINTER_SNOWFLAKE_BONUSES = { 5: 4, 10: 4, 15: 12, 20: 7, 25: 7, 30: 7, 35: 7, 40: 7, 45: 7, 50: 4, 55: 4 };
const WINTER_BONUS_ITEMS = {
    12: ['frame', 'Хрустальный узор', 'winter_lace'],
    23: ['theme', 'Снежная мята', 'winter_mint'],
    48: ['title', 'За минуту до чуда', 'winter_wish']
};
const WINTER_LEGACY_EXCHANGE_RATE = 2;
const WINTER_CAPSULE_OFFERS = WINTER_PASS.limits.flatMap((_, index) => {
    const week = index + 1;
    return [
        { type: 'standard', name: 'Обычная капсула', price: 20, limit: 10, deep: false },
        { type: 'deep', name: 'Усиленная капсула', price: 35, limit: 5, deep: true }
    ].map(({ type, name, price, limit, deep }) => {
        const id = `winter_capsule_${week}_${type}`;
        const capsules = Array.from({ length: limit }, (_, slot) => ({
            id: `${id}_${slot + 1}`, stat: 'winter', week, deep, price
        }));
        return { id, kind: 'capsule', week, name, price, deep, capsules };
    });
});
const WINTER_CAPSULES = new Map(
    WINTER_CAPSULE_OFFERS.flatMap(offer => offer.capsules.map(capsule => [capsule.id, capsule]))
);
const WINTER_SHOP = [
    ...WINTER_CAPSULE_OFFERS,
    { id: 'winter_ice_fang', week: 1, kind: 'ship', price: 36, previousPrice: 12, legacyPrice: 8, name: 'Ледяной клык', description: 'Ледяные лезвия раздвигаются на ускорении.' },
    { id: 'winter_tinsel', week: 5, kind: 'ship', price: 42, previousPrice: 14, legacyPrice: 9, name: 'Золотая мишура', description: 'Позолоченные крылья-ленты раскрываются на ускорении.' },
    { id: 'winter_ice_crab', week: 2, kind: 'ship', price: 36, previousPrice: 12, legacyPrice: 8, name: 'Северный краб', description: 'Бирюзовые клешни раздвигаются при ускорении.' },
    { id: 'winter_ginger_drone', week: 2, kind: 'ship', price: 42, previousPrice: 14, legacyPrice: 9, name: 'Пряничный дрон', description: 'Крылья с глазурью раскрываются при ускорении.' },
    { id: 'winter_berry', week: 2, kind: 'theme', price: 15, legacyPrice: 5, name: 'Брусничный лёд', description: 'Малиновые блики на тёмном льду и контур из розового золота.' },
    { id: 'winter_lanterns', week: 2, kind: 'trail', price: 18, legacyPrice: 6, name: 'Фонарики', description: 'Алые фонарики с золотыми кистями плывут за кораблём.' },
    { id: 'winter_eclipse', week: 3, kind: 'ship', price: 54, previousPrice: 18, legacyPrice: 12, name: 'Лунное затмение', description: 'Фиолетовые полумесяцы поворачиваются вокруг янтарного ядра.' },
    { id: 'winter_owl', week: 3, kind: 'ship', price: 63, previousPrice: 21, legacyPrice: 14, name: 'Полярная сова', description: 'Многослойные серебряные крылья раскрываются на ускорении. В комплекте след «Лунные перья».' },
    { id: 'winter_frost_phoenix', week: 3, kind: 'ship', price: 51, previousPrice: 17, legacyPrice: 11, name: 'Морозный феникс', description: 'Иней на крыльях мерцает, а перья расправляются при ускорении.' },
    { id: 'winter_holly', week: 3, kind: 'frame', price: 15, legacyPrice: 5, name: 'Остролист', description: 'Еловая эмаль, алые ягоды и золотая окантовка.' },
    { id: 'winter_polaris', week: 3, kind: 'title', price: 6, legacyPrice: 2, name: 'Полярный навигатор', description: 'Сезонный титул профиля.' },
    { id: 'winter_glasswing', week: 4, kind: 'ship', price: 54, previousPrice: 18, legacyPrice: 12, name: 'Хрустальная бабочка', description: 'Кристаллические крылья мерцают в полёте и расправляются на ускорении.' },
    { id: 'winter_ruby_comet', week: 4, kind: 'ship', price: 63, previousPrice: 21, legacyPrice: 14, name: 'Рубиновая комета', description: 'Рубиновый реактор пульсирует, а боковые двигатели раздвигаются на ускорении.' },
    { id: 'winter_polar_prism', week: 4, kind: 'ship', price: 60, previousPrice: 20, legacyPrice: 13, name: 'Полярная призма', description: 'Боковые призмы поворачиваются при ускорении.' },
    { id: 'winter_solstice', week: 4, kind: 'theme', price: 18, legacyPrice: 6, name: 'Солнцестояние', description: 'Янтарное солнце на фиолетовом горизонте.' },
    { id: 'winter_comets', week: 4, kind: 'trail', price: 21, legacyPrice: 7, name: 'Парад комет', description: 'Две кометы с мятными хвостами расходятся по дуге.' },
    { id: 'winter_midnight', week: 4, kind: 'title', price: 9, legacyPrice: 3, name: 'После полуночи', description: 'Сезонный титул профиля.' },
    { id: 'winter_crystal_echo', week: 5, kind: 'trail', price: 21, legacyPrice: 7, name: 'Хрустальное эхо', description: 'Ледяные кольца расширяются за кораблём и рассыпаются на искры.' },
    { id: 'winter_dawn_keeper', week: 5, kind: 'title', price: 9, legacyPrice: 3, name: 'Хранитель первого рассвета', description: 'Сезонный титул профиля.' },
    { id: 'winter_polar_sparks', week: 5, kind: 'trail', price: 21, legacyPrice: 7, name: 'Искры полярной ночи', description: 'Две нити северного сияния переплетаются и оставляют звёздные искры.' },
    { id: 'winter_beyond', week: 5, kind: 'title', price: 9, legacyPrice: 3, name: 'За гранью зимы', description: 'Сезонный титул профиля.' },
    { id: 'winter_chimes', week: 5, kind: 'ship', price: 81, previousPrice: 27, legacyPrice: 18, name: 'Куранты', description: 'Золотой хронометр с вращающимся ободом. В комплекте след «Часовой механизм».' },
    { id: 'winter_dial', week: 5, kind: 'frame', price: 18, legacyPrice: 6, name: 'Циферблат', description: 'Латунные четверти циферблата со звёздами на синей эмали.' },
    { id: 'garland_viper', week: 5, kind: 'ship', price: 81, previousPrice: 27, legacyPrice: 18, name: 'Garland Viper', description: 'Легендарный Cyber Viper в серебристой броне, хвойных гирляндах и разноцветных огнях.' },
    { id: 'candy_viper', week: 2, kind: 'ship', price: 72, previousPrice: 24, legacyPrice: 16, name: 'Candy Viper', description: 'Легендарный леденец-перехватчик с золотой кабиной и фирменной карамельной спиралью.' },
    { id: 'star_sleigh', week: 3, kind: 'ship', price: 63, previousPrice: 21, legacyPrice: 14, name: 'Star Sleigh', description: 'Эпический Санта-болид с золотыми полозьями, колокольчиками и звёздным шлейфом.' },
    { id: 'festive_spruce', week: 4, kind: 'ship', price: 63, previousPrice: 21, legacyPrice: 14, name: 'Festive Spruce', description: 'Эпическая ёлка-истребитель с игрушками, гирляндами и праздничным конфетти.' },
    { id: 'santa_scout', week: 1, kind: 'ship', price: 27, previousPrice: 9, legacyPrice: 6, name: "Santa's Scout", description: 'Праздничный скаут в колпаке Деда Мороза со снежным фирменным следом.' },
    { id: 'gift_box', week: 1, kind: 'ship', price: 54, previousPrice: 18, legacyPrice: 12, name: 'Gift Box', description: 'Эпический истребитель-подарок с золотым бантом, лентами и конфетти.' },
    { id: 'winter_beacon', week: 5, kind: 'ship', price: 54, previousPrice: 18, legacyPrice: 12, name: 'Морозный маяк', description: 'Корабль с янтарным реактором и бронёй цвета полярной ночи.' },
    { id: 'winter_night_lights', week: 1, kind: 'trail', price: 21, legacyPrice: 7, name: 'Звёздный шлейф Санты', description: 'След из золотых спиралей, звёздной пыли и праздничных вспышек.' },
    { id: 'winter_ice_window', week: 1, kind: 'frame', price: 15, legacyPrice: 5, name: 'Ледяное окно', description: 'Рамка профиля с серебряной кромкой и узорами инея.' },
    { id: 'winter_night_guest', week: 2, kind: 'title', price: 6, legacyPrice: 2, name: 'Гость полярной ночи', description: 'Сезонный титул профиля.' },
    { id: 'winter_profile_color', kind: 'theme', price: 18, legacyPrice: 6, name: 'ПРАЗДНИЧНЫЙ ИНЕЙ', description: 'Цвет профиля первой недели: ледяной свет, рубиновый акцент и золотые огни.', themeId: 'winter_profile_color', week: 1 },
    { id: 'winter_craft_1', kind: 'craft', price: 8, name: 'КРАФТ МОДУЛЯ', description: 'Один бесплатный крафт модуля в гараже.', week: 1 }
];
// Keep retired offers in save reconciliation, not on the seasonal storefront.
const WINTER_SHOP_PURCHASE_HISTORY = [
    ...WINTER_SHOP.filter(offer => offer.kind !== 'capsule'),
    ...WINTER_CAPSULES.values(),
    { id: 'winter_ink_grin', kind: 'ship', price: 63 }
];
const WINTER_COSMETIC_COLLECTIONS = {
    trail: 'unlockedTrails', ship: 'unlockedShips', title: 'unlockedTitles', frame: 'unlockedProfileFrames', theme: 'unlockedThemes'
};

function winterReward(level) {
    if (level === 60) return { kind: 'snowflakes', name: 'Снежинки', amount: WINTER_PASS.finalSnowflakes };
    const prize = WINTER_PRIZES[level];
    if (prize) return { kind: prize[0], name: prize[1], id: prize[2], snowflakes: WINTER_SNOWFLAKE_BONUSES[level] || 0 };
    const amount = 25 + Math.floor((level - 1) / 10) * 10 + (level % 5 === 0 ? 50 : 0);
    const bonus = WINTER_BONUS_ITEMS[level];
    if (bonus) return { kind: bonus[0], name: bonus[1], id: bonus[2], bonusSparks: amount };
    return { kind: 'sparks', name: 'Искры', amount, snowflakes: WINTER_SNOWFLAKE_BONUSES[level] || 0 };
}

function winterCalendar(now = Date.now(), profile) {
    if (profile && isWinterDevSession(profile)) {
        // Keep daily resets at Saratov midnight, even outside the real season.
        const days = Math.floor((now - WINTER_PASS.startsAt) / WINTER_DAY_MS);
        const day = 28 + ((days % 7) + 7) % 7;
        return { day, week: 5, active: true, limit: 60, dev: true, nextAt: WINTER_PASS.startsAt + (days + 1) * WINTER_DAY_MS };
    }
    const day = Math.floor((now - WINTER_PASS.startsAt) / WINTER_DAY_MS);
    const week = Math.min(5, Math.max(0, Math.floor(day / 7) + 1));
    const active = day >= 0 && day < 35;
    return { day, week, active, limit: WINTER_PASS.limits[week - 1] || 0,
        nextAt: day < 0 ? WINTER_PASS.startsAt : WINTER_PASS.startsAt + week * 7 * WINTER_DAY_MS };
}

function winterQuestDefinitions(scope, period) {
    if (scope === 'daily' && period >= 0 && period < 35) return WINTER_DAILY[(period + Math.floor(period / 7)) % WINTER_DAILY.length];
    if (scope === 'weekly') return WINTER_WEEKLY[period - 1];
    if (scope === 'season' && period === 0) return WINTER_SEASON_QUESTS;
    return null;
}

function winterQuestDefinition(id) {
    const key = /^(daily|weekly|season)-(\d{1,2})-(\d)$/.exec(id);
    return key && key[2] === String(Number(key[2])) ? winterQuestDefinitions(key[1], Number(key[2]))?.[Number(key[3])] : null;
}

function mergeWinterPass(first, second) {
    const result = { id: WINTER_PASS.id, progress: {}, grants: {}, claimed: [], crafts: {}, shopPurchases: [], shopPaid: {}, shopCraftRecipe: null, exchangeSnowflakes: 0, exchangeSnowflakesAtNewRate: 0, pickedSnowflakes: 0 };
    const purchases = new Set();
    for (const data of [first, second]) {
        if (data?.id !== WINTER_PASS.id) continue;
        for (const [id, value] of Object.entries(data.progress || {})) {
            const quest = winterQuestDefinition(id);
            if (quest) result.progress[id] = Math.min(quest[1], Math.max(result.progress[id] || 0, Math.floor(Number(value) || 0)));
        }
        for (const [id, grant] of Object.entries(data.grants || {})) {
            const quest = winterQuestDefinition(id);
            const week = Number(grant?.week);
            const xp = Math.min(quest?.[2] || 0, Math.floor(Number(grant?.xp) || 0));
            if (!Number.isInteger(week) || week < 1 || week > 5 || xp <= 0) continue;
            const stored = result.grants[id];
            if (!stored || week < stored.week || (week === stored.week && xp > stored.xp)) result.grants[id] = { week, xp };
        }
        if (Array.isArray(data.claimed)) {
            for (const level of data.claimed) {
                if (Number.isInteger(level) && level >= 1 && level <= 60 && !result.claimed.includes(level)) result.claimed.push(level);
            }
        }
        for (const level of WINTER_CRAFT_LEVELS) {
            const recipe = data.crafts?.[level];
            if (typeof recipe === 'string' && !result.crafts[level]) result.crafts[level] = recipe;
        }
        if (Array.isArray(data.shopPurchases)) {
            for (const id of data.shopPurchases) purchases.add(id);
        }
        if (!result.shopCraftRecipe && typeof data.shopCraftRecipe === 'string') result.shopCraftRecipe = data.shopCraftRecipe;
        result.exchangeSnowflakes = Math.max(result.exchangeSnowflakes, winterExchangedSnowflakes(data));
        result.exchangeSnowflakesAtNewRate = Math.max(result.exchangeSnowflakesAtNewRate, winterExchangedSnowflakes(data, true));
        result.pickedSnowflakes = Math.max(result.pickedSnowflakes, winterPickedSnowflakes(data));
    }
    result.claimed.sort((a, b) => a - b);
    for (const offer of WINTER_SHOP_PURCHASE_HISTORY) {
        if (!purchases.has(offer.id)) continue;
        result.shopPurchases.push(offer.id);
        if (!offer.legacyPrice) continue;
        // Earlier profiles have purchase IDs but no recorded price.
        result.shopPaid[offer.id] = Math.max(...[first, second].map(data =>
            data?.id === WINTER_PASS.id && Array.isArray(data.shopPurchases) && data.shopPurchases.includes(offer.id)
                ? winterShopPaid(data, offer) : 0));
    }
    return result;
}

function winterPassState(profile) {
    const state = profile.winterPass;
    if (state?.id !== WINTER_PASS.id || !state.progress || !state.grants || !state.crafts || !Array.isArray(state.claimed)) {
        profile.winterPass = mergeWinterPass(state);
    }
    return profile.winterPass;
}

// Only the live, unsaved admin session can use the test shop.
function isWinterDevSession(profile) {
    const game = globalThis.window?.__xpace;
    return Boolean(game?.isAdminSession && game.pass?.state === profile);
}

function winterPickedSnowflakes(state) {
    const amount = state?.pickedSnowflakes;
    return state?.id === WINTER_PASS.id && Number.isSafeInteger(amount) && amount >= 0 ? amount : 0;
}

function collectWinterSnowflake(profile, now = Date.now()) {
    if (!winterCalendar(now, profile).active) return false;
    const state = winterPassState(profile);
    const picked = winterPickedSnowflakes(state);
    if (picked >= Number.MAX_SAFE_INTEGER) return false;
    state.pickedSnowflakes = picked + 1;
    return true;
}

function winterShopPaid(state, offer) {
    if (!offer.legacyPrice) return offer.price;
    const paid = state.shopPaid?.[offer.id];
    return paid === offer.price || paid === offer.previousPrice ? paid : offer.legacyPrice;
}

function winterQuestSnowflakes(state) {
    // Derive the balance from completed quests so cloud merges cannot pay twice.
    let earned = 0;
    for (const id of new Set([...Object.keys(state.progress || {}), ...Object.keys(state.grants || {})])) {
        const snowflakes = WINTER_QUEST_SNOWFLAKES[id.split('-')[0]] || 0;
        const quest = snowflakes && winterQuestDefinition(id);
        if (quest && (state.grants?.[id] || state.progress?.[id] >= quest[1])) earned += snowflakes;
    }
    return earned;
}

function winterSnowflakes(profile) {
    const state = profile.winterPass;
    if (state?.id !== WINTER_PASS.id) return 0;
    const earned = (state.claimed || []).reduce((sum, level) =>
        sum + (level === 60 ? WINTER_PASS.finalSnowflakes : (WINTER_SNOWFLAKE_BONUSES[level] || 0)), 0);
    const spent = WINTER_SHOP_PURCHASE_HISTORY.reduce((sum, offer) => sum + (state.shopPurchases?.includes(offer.id) ? winterShopPaid(state, offer) : 0), 0);
    const exchanged = winterExchangedSnowflakes(state) + winterExchangedSnowflakes(state, true);
    const testBudget = isWinterDevSession(profile) ? WINTER_SHOP.reduce((sum, item) => sum + item.price * (item.capsules?.length || 1), 0) : 0;
    return Math.max(0, earned + winterQuestSnowflakes(state) + winterPickedSnowflakes(state) + testBudget - spent - exchanged);
}

function grantWinterCosmetic(profile, reward) {
    const collection = WINTER_COSMETIC_COLLECTIONS[reward.kind];
    if (!collection) return;
    const owned = Array.isArray(profile[collection]) ? profile[collection] : [];
    if (!owned.includes(reward.id)) profile[collection] = [...owned, reward.id];
}

function winterCosmeticOwned(profile, reward) {
    const collection = WINTER_COSMETIC_COLLECTIONS[reward.kind];
    if (!collection) return false;
    if (profile[collection]?.includes(reward.id)) return true;
    if (reward.kind !== 'trail') return false;
    const skinTrail = SKIN_TRAILS.find(item => item.id === reward.id);
    return Boolean(skinTrail && profile.unlockedShips?.includes(skinTrail.shipId));
}

// Restore durable rewards before validating equipment. Sparks are reconciled separately.
function applyWinterShopRewards(profile, selection) {
    const state = profile.winterPass;
    if (state?.id === WINTER_PASS.id) {
        const restore = item => {
            grantWinterCosmetic(profile, item);
            const slot = WINTER_EQUIPMENT[item.kind];
            if (slot && selection?.[slot] === item.id) profile[slot] = item.id;
        };
        for (const level of state.claimed || []) restore(winterReward(level));
        for (const offer of WINTER_SHOP_PURCHASE_HISTORY) {
            if (state.shopPurchases?.includes(offer.id)) restore(offer);
        }
    }
    return profile;
}

function winterShopOwned(profile, offer) {
    const state = profile.winterPass;
    return Boolean(state?.id === WINTER_PASS.id && state.shopPurchases?.includes(offer.id)) || winterCosmeticOwned(profile, offer);
}

const WINTER_EQUIPMENT = {
    ship: 'equippedShip', trail: 'equippedTrail', frame: 'equippedProfileFrame',
    theme: 'equippedTheme', title: 'equippedTitle'
};

function equipWinterItem(profile, offer) {
    const slot = WINTER_EQUIPMENT[offer.kind];
    if (!slot || !winterCosmeticOwned(profile, offer) || profile[slot] === offer.id) return false;
    profile[slot] = offer.id;
    return true;
}

function winterShopCraftAvailable(profile) {
    return profile.winterPass?.id === WINTER_PASS.id && profile.winterPass.shopPurchases?.includes('winter_craft_1') && !profile.winterPass.shopCraftRecipe;
}

function winterCapsulePurchased(profile, id) {
    return profile.winterPass?.id === WINTER_PASS.id && Boolean(profile.winterPass.shopPurchases?.includes(id));
}

function winterCapsuleStock(profile, offer) {
    return offer.capsules.filter(capsule => !winterCapsulePurchased(profile, capsule.id));
}

function winterCapsuleWeekOpen(calendar, week) {
    return calendar.active && (calendar.dev || calendar.week === week);
}

function buyWinterShopReward(profile, id, now = Date.now()) {
    const offer = WINTER_SHOP.find(item => item.id === id);
    if (!offer || winterSnowflakes(profile) < offer.price) return null;
    const calendar = winterCalendar(now, profile);
    let purchaseId = id;
    if (offer.kind === 'capsule') {
        if (!winterCapsuleWeekOpen(calendar, offer.week)) return null;
        purchaseId = winterCapsuleStock(profile, offer)[0]?.id;
        if (!purchaseId) return null;
    } else if (calendar.week < offer.week || winterShopOwned(profile, offer)) return null;
    const state = winterPassState(profile);
    state.shopPurchases = [...(state.shopPurchases || []), purchaseId];
    if (offer.legacyPrice) state.shopPaid = { ...state.shopPaid, [id]: offer.price };
    grantWinterCosmetic(profile, offer);
    return offer;
}

function winterExchangedSnowflakes(state, atNewRate = false) {
    const amount = Number(atNewRate ? state?.exchangeSnowflakesAtNewRate : state?.exchangeSnowflakes);
    const rate = atNewRate ? WINTER_PASS.snowflakeSparkValue : WINTER_LEGACY_EXCHANGE_RATE;
    return state?.id === WINTER_PASS.id && Number.isSafeInteger(amount)
        ? Math.max(0, Math.min(amount, Math.floor(WINTER_PASS.exchangeSparkLimit / rate))) : 0;
}

function winterExchangeSparks(state) {
    return winterExchangedSnowflakes(state) * WINTER_LEGACY_EXCHANGE_RATE
        + winterExchangedSnowflakes(state, true) * WINTER_PASS.snowflakeSparkValue;
}

function winterExchangeSparksRemaining(state) {
    return Math.max(0, WINTER_PASS.exchangeSparkLimit - winterExchangeSparks(state));
}

function winterExchangeAvailable(profile) {
    const affordable = Math.floor(winterExchangeSparksRemaining(profile.winterPass) / WINTER_PASS.snowflakeSparkValue);
    return Math.min(winterSnowflakes(profile), affordable);
}

function exchangeWinterSnowflakes(profile, amount, now = Date.now()) {
    if (!winterCalendar(now, profile).week || !Number.isSafeInteger(amount) || amount < 1 || amount > winterExchangeAvailable(profile)) return 0;
    const state = winterPassState(profile);
    state.exchangeSnowflakesAtNewRate = winterExchangedSnowflakes(state, true) + amount;
    const sparks = amount * WINTER_PASS.snowflakeSparkValue;
    profile.sparks += sparks;
    return sparks;
}

function winterXp(state, week) {
    const totals = [0, 0, 0, 0, 0];
    for (const grant of Object.values(state.grants)) totals[grant.week - 1] += grant.xp;
    let xp = 0;
    for (let i = 0; i < week; i++) xp = Math.min(WINTER_XP[WINTER_PASS.limits[i]], xp + totals[i]);
    return xp;
}

function winterPassInfo(profile, now = Date.now()) {
    const calendar = winterCalendar(now, profile);
    const xp = winterXp(winterPassState(profile), calendar.week);
    let level = 0;
    while (level < calendar.limit && xp >= WINTER_XP[level + 1]) level++;
    const capped = level >= calendar.limit;
    return { ...calendar, level, xp, capped,
        currentXp: capped ? 0 : xp - WINTER_XP[level],
        requiredXp: capped ? 0 : WINTER_XP[level + 1] - WINTER_XP[level] };
}

function winterQuests(profile, calendar) {
    const state = winterPassState(profile);
    return [['daily', calendar.day], ['weekly', calendar.week], ['season', 0]].map(([scope, period]) => ({
        scope, quests: (winterQuestDefinitions(scope, period) || []).map(([event, target, xp, mode], index) => {
            const id = scope + '-' + period + '-' + index;
            const claimed = Boolean(state.grants[id]);
            return { id, event, target, xp, mode, snowflakes: WINTER_QUEST_SNOWFLAKES[scope] || 0,
                progress: claimed ? target : (state.progress[id] || 0), claimed };
        })
    }));
}

function recordWinterProgress(profile, event, amount, now = Date.now(), mode = null) {
    if (!WINTER_QUEST_EVENTS.has(event) || !(amount >= 1) || !Number.isFinite(amount)) return false;
    const calendar = winterCalendar(now, profile);
    if (!calendar.active) return false;
    const state = winterPassState(profile);
    let changed = false;
    // Only inspect matching objectives. Weekly and seasonal snowflakes still count at the XP cap.
    for (const [scope, period] of [['daily', calendar.day], ['weekly', calendar.week], ['season', 0]]) {
        const quests = winterQuestDefinitions(scope, period);
        for (let i = 0; i < quests.length; i++) {
            const [type, target, , requiredMode] = quests[i];
            if (type !== event || (requiredMode && requiredMode !== mode)) continue;
            const id = scope + '-' + period + '-' + i;
            const progress = state.progress[id] || 0;
            if (state.grants[id] || progress >= target) continue;
            if (scope === 'daily' && winterXp(state, calendar.week) >= WINTER_XP[calendar.limit]) break;
            state.progress[id] = Math.min(target, progress + Math.floor(amount));
            changed = true;
        }
    }
    return changed;
}

function claimWinterQuest(profile, id, now = Date.now()) {
    const info = winterPassInfo(profile, now);
    if (!info.active || info.capped) return 0;
    const quest = winterQuests(profile, info).flatMap(group => group.quests).find(item => item.id === id);
    if (!quest || quest.claimed || quest.progress < quest.target) return 0;
    const xp = Math.min(quest.xp, WINTER_XP[info.limit] - info.xp);
    winterPassState(profile).grants[id] = { week: info.week, xp };
    return xp;
}

function claimWinterReward(profile, level, now = Date.now()) {
    if (!Number.isInteger(level) || level < 1 || level > winterPassInfo(profile, now).level) return null;
    const state = winterPassState(profile);
    if (state.claimed.includes(level)) return null;
    state.claimed.push(level);
    const reward = winterReward(level);
    profile.sparks += winterRewardSparks(reward);
    grantWinterCosmetic(profile, reward);
    return reward;
}

function winterCraftLevels(profile) {
    const winter = profile.winterPass;
    return winter?.id === WINTER_PASS.id
        ? WINTER_CRAFT_LEVELS.filter(level => winter.claimed.includes(level) && !winter.crafts[level]) : [];
}

function winterRewardSparks(reward) {
    return reward.kind === 'sparks' ? reward.amount : (reward.bonusSparks || 0);
}

function sparksWithWinterRewards(balance, merged, snapshot) {
    const credited = new Set(snapshot?.id === WINTER_PASS.id ? snapshot.claimed : []);
    return merged.claimed.reduce((sum, level) => {
        const reward = winterReward(level);
        return sum + (credited.has(level) ? 0 : winterRewardSparks(reward));
    }, balance + Math.max(0, winterExchangeSparks(merged) - winterExchangeSparks(snapshot)));
}
const winterCountdownText = (target, now = Date.now()) => {
    const seconds = Math.max(0, Math.ceil((target - now) / 1000));
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${days} д ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

// Keep titles and signature trails out of secondary catalogues until their week.
function winterItemHidden(id, calendar) {
    return WINTER_SHOP.some(item => item.id === id && item.week > calendar.week)
        || [WINTER_PRIZES, WINTER_BONUS_ITEMS].some(table =>
            Object.entries(table).some(([level, item]) => item[2] === id && Number(level) > calendar.limit));
}

function winterWeekUnlockAt(week) {
    return WINTER_PASS.startsAt + (week - 1) * 7 * WINTER_DAY_MS;
}
