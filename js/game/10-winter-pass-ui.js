const winterNumber = new Intl.NumberFormat('ru-RU');
const winterDate = {
    ru: new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', timeZone: 'Europe/Saratov' }),
    en: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'Europe/Saratov' })
};
const winterQuestLabels = {
    score: ['Набрать очки', 'очков'],
    flight: ['Провести время в полёте', 'с'],
    blue_sparks: ['Собрать синие искры', 'искр'],
    total_coins: ['Собрать золотые монеты', 'монет'],
    powerups: ['Подобрать бонусы', 'бонусов'],
    weapon_buffs: ['Подобрать усилители оружия', 'усилений'],
    expedition_sectors: ['Завершить секторы', 'секторов'],
    blackbox_extracted_data: ['Вывезти данные при эвакуации', 'ед. данных'],
    boss_rush_defeats: ['Победить боссов', 'боссов'],
    flights_20s: ['Завершить вылеты длительностью от 20 с', 'вылетов']
};
const winterQuestModeLabels = {
    DRIVE: 'Только в режиме «Драйв»',
    CLEARANCE: 'Только в режиме «Зачистка»',
    EXPEDITION: 'Только в режиме «Экспедиция»',
    BLACKBOX: 'Только в режиме «Чёрный ящик»',
    BOSS_RUSH: 'Только в режиме «Босс-раш»'
};
const winterScopes = [['daily', 'Ежедневные'], ['weekly', 'Недельные'], ['season', 'Сезонные']];
const WINTER_ART = './assets/winter-pass/';
const winterQuestArt = { daily: 'ornament', weekly: 'gift', season: 'medal' };

function winterRewardArt(reward) {
    if (reward.kind === 'sparks') return reward.amount >= 75 ? 'gift' : 'ornament';
    return { craft: 'craft', snowflakes: 'snowflake', title: 'medal' }[reward.kind];
}

function winterIcon(name) {
    const icon = document.createElement('img');
    icon.src = WINTER_ART + name + '.svg';
    icon.alt = '';
    icon.decoding = 'async';
    return icon;
}

function winterPassStatus(info) {
    if (info.dev && info.level < 60) return 'DEV · Все недели открыты';
    const date = winterDate[typeof XpaceLanguage !== 'undefined' && XpaceLanguage.selected === 'en' ? 'en' : 'ru'].format(info.nextAt);
    if (!info.week) return `Старт ${date}`;
    if (info.level >= 60) return 'Все 60 уровней открыты';
    if (!info.active) return 'Сезон завершён';
    if (info.capped) return info.week < 5
        ? `Лимит недели достигнут · продолжение ${date}`
        : 'Все 60 уровней открыты';
    return info.week < 5
        ? `Следующие уровни ${date}`
        : `До ${date} доступны все 60 уровней`;
}

defineNeonDriftGameMethods({
    getWinterPassNotifications(info = winterPassInfo(this.pass.state)) {
        const state = winterPassState(this.pass.state);
        const readyLevels = Array.from({ length: info.level }, (_, i) => i + 1)
            .filter(level => !state.claimed.includes(level));
        const readyScopes = info.active && !info.capped ? winterQuests(this.pass.state, info)
            .filter(group => group.quests.some(q => !q.claimed && q.progress >= q.target))
            .map(group => group.scope) : [];
        const hasRewardReady = readyLevels.length > 0;
        const hasQuestReady = readyScopes.length > 0;
        return { hasRewardReady, hasQuestReady, readyLevels, readyScopes, any: hasRewardReady || hasQuestReady };
    },

    openPassModal(tab = 'TRACK') {
        const info = winterPassInfo(this.pass.state);
        this.activePassTab = tab;
        const { readyLevels: [pending], readyScopes } = this.getWinterPassNotifications(info);
        this.winterQuestScope = readyScopes[0] || 'daily';
        const nextLevel = pending || Math.min(info.level + 1, info.limit || 1);
        this.winterPassWeek = tab === 'TRACK'
            ? WINTER_PASS.limits.findIndex(end => end >= nextLevel) + 1
            : Math.max(1, info.dev ? 1 : info.week);
        this.bindWinterRoute(document.getElementById('passOverlay'));
        document.getElementById('passOverlay').classList.remove('hidden');
        this.renderPassModal(true);
        document.getElementById(tab === 'SHOP' ? 'tabBtnWinterShop' : tab === 'QUESTS' ? 'tabBtnQuests' : 'tabBtnTrack').focus({ preventScroll: true });
    },

    openWinterTrackFromShop(week) {
        if (this.activePassTab !== 'SHOP') return;
        if (week > WINTER_PASS.limits.length) return;
        this.winterPassWeek = week;
        this.activePassTab = 'TRACK';
        this.renderPassModal(true);
        document.getElementById('brawlTrackViewport').focus({ preventScroll: true });
    },

    syncWinterTrackWeek(track) {
        if (this.activePassTab !== 'TRACK' || !track.firstElementChild) return;
        const cursor = track.scrollLeft + track.firstElementChild.offsetLeft + track.clientWidth / 2;
        let section = track.firstElementChild;
        while (section.nextElementSibling && section.nextElementSibling.offsetLeft <= cursor) {
            section = section.nextElementSibling;
        }
        const week = section.dataset.week;
        this.winterPassWeek = Number(week);
        const overlay = document.getElementById('passOverlay');
        const heading = document.getElementById('winterTrackHeading');
        if (overlay.dataset.winterWeek === week && heading.dataset.week === week) return;
        if (overlay.dataset.winterWeek !== week) overlay.dataset.winterWeek = week;
        if (heading.dataset.week !== week) {
            heading.dataset.week = week;
            heading.textContent = `Уровни ${week} недели`;
        }
        for (const button of document.getElementById('winterPassFilters').children) {
            const pressed = String(button.dataset.winterFilter === week);
            if (button.getAttribute('aria-pressed') !== pressed) button.setAttribute('aria-pressed', pressed);
        }
    },

    scrollWinterTrack(track, week, offset = 0) {
        const section = track.querySelector(`[data-week="${week}"]`);
        if (!section) return;
        track.scrollLeft = section.offsetLeft - track.firstElementChild.offsetLeft
            + Math.min(offset, Math.max(0, section.offsetWidth - 8));
        this.syncWinterTrackWeek(track);
    },

    winterRail() {
        return this.activePassTab === 'SHOP'
            ? document.querySelector('#brawlWinterShopViewport .winter-shop-shelf')
            : document.getElementById('brawlTrackViewport');
    },

    bindWinterRoute(overlay) {
        if (overlay.dataset.routeBound) return;
        overlay.dataset.routeBound = 'true';
        const content = overlay.querySelector('.brawl-content-area');
        const track = document.getElementById('brawlTrackViewport');
        let weekFrame = null;
        track.addEventListener('scroll', () => {
            if (weekFrame !== null || this.activePassTab !== 'TRACK') return;
            weekFrame = requestAnimationFrame(() => {
                weekFrame = null;
                if (!overlay.classList.contains('hidden')) this.syncWinterTrackWeek(track);
            });
        }, { passive: true });
        content.addEventListener('wheel', event => {
            if (this.activePassTab === 'QUESTS' || event.ctrlKey || event.target.closest('input')) return;
            const rail = this.winterRail();
            const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
            if (!rail || ((horizontal || event.shiftKey) && rail.contains(event.target))) return;
            const view = this.activePassTab === 'SHOP' ? document.getElementById('brawlWinterShopViewport') : rail;
            if (!horizontal && !event.shiftKey && view && view.scrollHeight > view.clientHeight + 2) return;
            const delta = (horizontal ? event.deltaX : event.deltaY) * (event.deltaMode === 1 ? 16 : 1);
            if (!delta || rail.scrollWidth <= rail.clientWidth) return;
            event.preventDefault();
            rail.scrollLeft += delta;
        }, { passive: false });
        overlay.addEventListener('keydown', event => {
            if (this.activePassTab === 'QUESTS' || event.target.closest('input')) return;
            const dir = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
            const rail = this.winterRail();
            if (!dir || !rail || rail.scrollWidth <= rail.clientWidth) return;
            event.preventDefault();
            rail.scrollLeft += dir * Math.max(168, rail.clientWidth * .72);
        });
    },

    createWinterLock(week) {
        const target = winterWeekUnlockAt(week);
        const date = winterDate[XpaceLanguage.selected === 'en' ? 'en' : 'ru'].format(target);
        const lock = document.createElement('section');
        lock.className = 'winter-gate';
        lock.innerHTML = `<img src="./assets/winter-pass/ice-lock.svg" alt="">
            <h2>Неделя ${week}</h2><span>Открытие ${date}</span>
            <strong role="timer" class="winter-countdown" data-unlock-at="${target}">${winterCountdownText(target)}</strong>`;
        return lock;
    },

    renderPassModal(resetScroll = false) {
        const profile = this.pass.state;
        const info = winterPassInfo(profile);
        const notif = this.getWinterPassNotifications(info);
        const shopActive = this.activePassTab === 'SHOP';
        const questsActive = this.activePassTab === 'QUESTS';
        const trackActive = !shopActive && !questsActive;
        const track = document.getElementById('brawlTrackViewport');
        const quests = document.getElementById('brawlQuestsViewport');
        const shop = document.getElementById('brawlWinterShopViewport');
        document.getElementById('passSparksBalance').textContent = profile.sparks;
        document.getElementById('winterSnowCount').textContent = winterSnowflakes(profile);
        document.getElementById('winterPassSnow').title = `1 снежинка = ${WINTER_PASS.snowflakeSparkValue} искр`;
        document.getElementById('passModalLevelNum').textContent = info.level;
        document.getElementById('winterPassLimit').textContent = info.week
            ? `Неделя ${info.week} из 5 · до ур. ${info.limit}` : '60 уровней · 5 недель';
        document.getElementById('winterPassStatus').textContent = winterPassStatus(info);
        document.getElementById('passModalXpText').textContent = info.capped ? '—' : `${info.currentXp} / ${info.requiredXp} XP`;
        document.getElementById('passModalXpBar').style.width =
            `${info.week ? (info.capped ? 100 : info.currentXp / info.requiredXp * 100) : 0}%`;
        document.getElementById('dotTabTrack').classList.toggle('active', notif.hasRewardReady);
        document.getElementById('dotTabQuests').classList.toggle('active', notif.hasQuestReady);
        for (const [id, active] of [['tabBtnTrack', trackActive], ['tabBtnQuests', questsActive], ['tabBtnWinterShop', shopActive]]) {
            const button = document.getElementById(id);
            button.classList.toggle('active', active);
            button.setAttribute('aria-pressed', String(active));
        }
        track.classList.toggle('hidden', !trackActive);
        quests.classList.toggle('hidden', !questsActive);
        shop.classList.toggle('hidden', !shopActive);
        const filters = document.getElementById('winterPassFilters');
        filters.replaceChildren();
        const activeWeek = this.winterPassWeek || Math.max(1, info.week);
        const weekLimit = info.week;
        const locked = activeWeek > weekLimit;
        const overlay = document.getElementById('passOverlay');
        overlay.dataset.winterWeek = activeWeek;
        overlay.dataset.winterView = locked && !trackActive ? 'lock' : this.activePassTab.toLowerCase();
        document.getElementById('winterTrackHeading').classList.toggle('hidden', !trackActive);
        const route = document.getElementById('winterRoute');
        const prev = document.getElementById('winterPrev');
        const next = document.getElementById('winterNext');
        next.disabled = locked || activeWeek === WINTER_PASS.limits.length;
        route.classList.toggle('hidden', !shopActive);
        prev.textContent = 'Уровни · ' + activeWeek;
        next.textContent = 'Неделя ' + (activeWeek + 1);
        prev.onclick = () => this.openWinterTrackFromShop(activeWeek);
        next.onclick = () => this.openWinterTrackFromShop(activeWeek + 1);
        const { readyLevels } = notif;
        const collect = document.getElementById('winterCollectAll');
        collect.classList.toggle('hidden', !trackActive || !readyLevels.length);
        collect.textContent = 'Забрать всё (' + readyLevels.length + ')';
        collect.onclick = () => {
            const count = readyLevels.filter(level => claimWinterReward(this.pass.state, level)).length;
            if (!count) return;
            this.pass.triggerSave(true);
            this.sound.playQuestComplete();
            this.showToast('Получено наград · ' + count);
            this.renderPassModal();
            this.updateAllUI();
        };
        filters.classList.toggle('hidden', locked && questsActive);
        const activeScope = this.winterQuestScope || 'daily';
        const options = shopActive ? WINTER_PASS.limits.map((_, i) => [i + 1, 'Неделя ' + (i + 1)]) : trackActive
            ? WINTER_PASS.limits.map((end, i) => [i + 1, `Неделя ${i + 1}`, `${(WINTER_PASS.limits[i - 1] || 0) + 1}–${end}`])
            : winterScopes;
        filters.dataset.view = shopActive ? 'shop' : trackActive ? 'track' : 'quests';
        for (const [key, label, range] of options) {
            const active = key === (shopActive || trackActive ? activeWeek : activeScope);
            const button = document.createElement('button');
            button.type = 'button';
            button.setAttribute('aria-pressed', String(active));
            button.dataset.winterFilter = key;
            button.textContent = label;
            const hasPending = trackActive
                ? readyLevels.some(level => level > (WINTER_PASS.limits[key - 2] || 0) && level <= WINTER_PASS.limits[key - 1])
                : questsActive && notif.readyScopes.includes(key);
            if (hasPending) button.classList.add('winter-pending');
            if (!questsActive && key > weekLimit) {
                button.classList.add('winter-week-locked');
                button.setAttribute('aria-label', label);
                button.textContent = '[[xp:lock]] ' + key;
            } else if (range) {
                const levels = document.createElement('small');
                levels.textContent = `${range} ур.`;
                button.append(levels);
            }
            button.addEventListener('click', () => {
                if (trackActive) {
                    this.scrollWinterTrack(track, key);
                    return;
                }
                if (shopActive) this.winterPassWeek = key;
                else this.winterQuestScope = key;
                this.renderPassModal(true);
                filters.querySelector(`[data-winter-filter="${key}"]`)?.focus();
            });
            filters.append(button);
        }
        if (trackActive) {
            this.renderWinterTrack(track, info, activeWeek, resetScroll);
        } else if (locked) {
            const container = questsActive ? quests : shop;
            this.unobserveProfileThemePreviews(container);
            container.replaceChildren(this.createWinterLock(activeWeek));
            container.scrollTop = container.scrollLeft = 0;
        } else if (shopActive) this.renderWinterShop(shop, resetScroll, info, activeWeek);
        else this.renderWinterQuests(quests, info, activeScope, resetScroll);
    },

    renderWinterShop(container, resetScroll, info, week) {
        this.unobserveProfileThemePreviews(container);
        const profile = this.pass.state;
        const winter = winterPassState(profile);
        const balance = winterSnowflakes(profile);
        const left = container.querySelector('.winter-shop-shelf')?.scrollLeft || 0;
        const offers = WINTER_SHOP.filter(item => item.week === week);
        const top = container.scrollTop;
        const heading = document.createElement('header');
        heading.className = 'winter-shop-heading';
        const title = document.createElement('h2');
        title.textContent = 'Магазин снежинок';
        const intro = document.createElement('p');
        intro.textContent = `Неделя ${week} · Подбирай снежинки во всех режимах, пока идёт событие`;
        const headingText = document.createElement('div');
        headingText.append(title, intro);
        const balanceBadge = document.createElement('span');
        balanceBadge.className = 'winter-shop-balance';
        balanceBadge.append(winterIcon('snowflake'), `Баланс: ${winterNumber.format(balance)}`);
        balanceBadge.setAttribute('aria-label', `Баланс снежинок: ${balance}`);
        const exchange = document.createElement('div');
        exchange.className = 'winter-snow-exchange';
        const { snowflakeSparkValue: rate, exchangeSparkLimit: limit } = WINTER_PASS;
        const remaining = winterExchangeSparksRemaining(winter);
        const maxExchange = info.week ? winterExchangeAvailable(profile) : 0;
        exchange.innerHTML = `<span>1 снежинка = ${rate} искр</span><span class="winter-exchange-limit">Остаток лимита: ${winterNumber.format(remaining)} / ${winterNumber.format(limit)} искр</span><input type="number" min="1" max="${Math.max(1, maxExchange)}" step="1" value="1" aria-label="Количество снежинок"><button type="button">Обменять</button>`;
        const exchangeButton = exchange.querySelector('button');
        const input = exchange.querySelector('input');
        input.disabled = !maxExchange;
        const updateExchange = () => {
            const amount = input.valueAsNumber;
            exchangeButton.disabled = !maxExchange || !Number.isSafeInteger(amount) || amount < 1 || amount > maxExchange;
            exchangeButton.textContent = exchangeButton.disabled ? 'Обменять' : `Получить ${winterNumber.format(amount * rate)} искр`;
        };
        input.addEventListener('input', updateExchange);
        updateExchange();
        exchangeButton.addEventListener('click', () => {
            const sparks = exchangeWinterSnowflakes(this.pass.state, input.valueAsNumber);
            if (!sparks) return;
            this.pass.triggerSave(true);
            this.sound.playQuestComplete();
            this.renderPassModal();
            this.updateAllUI();
            this.showToast(`Обменено: +${winterNumber.format(sparks)} искр`);
        });
        heading.append(headingText, balanceBadge);
        if (maxExchange) {
            const details = document.createElement('details');
            details.className = 'winter-exchange-menu';
            const summary = document.createElement('summary');
            summary.textContent = 'Обменять снежинки на искры';
            details.append(summary, exchange);
            heading.append(details);
        }
        const shelf = document.createElement('div');
        shelf.className = 'winter-shop-shelf';
        for (const offer of offers) {
            const capsule = offer.kind === 'capsule';
            const stock = capsule ? winterCapsuleStock(profile, offer).length : 0;
            const capsuleWeekClosed = capsule && !winterCapsuleWeekOpen(info, offer.week);
            const purchased = winterShopOwned(profile, offer);
            const card = document.createElement('article');
            card.className = 'winter-shop-item';
            card.dataset.week = offer.week;
            card.dataset.item = offer.id;
            card.dataset.kind = offer.kind;
            card.dataset.purchased = String(purchased);
            card.innerHTML = `<div class="winter-shop-art" aria-hidden="true"></div>
                <div class="winter-shop-item-text"><h3>${offer.name}</h3><p>${capsule ? `Осталось ${stock} из ${offer.capsules.length} на неделю` : offer.description}</p></div>`;
            const art = card.querySelector('.winter-shop-art');
            this.renderWinterArt(art, offer, 140);
            const type = document.createElement('small');
            type.textContent = { ship: 'Скин', trail: 'След', frame: 'Рамка', theme: 'Цвет профиля', title: 'Титул', craft: 'Крафт' }[offer.kind];
            if (!capsule) card.querySelector('.winter-shop-item-text').prepend(type);
            const action = document.createElement('div');
            action.className = 'winter-shop-action';
            const price = document.createElement('span');
            price.className = 'winter-shop-price';
            price.append(winterIcon('snowflake'), String(offer.price));
            price.setAttribute('aria-label', `Цена в снежинках: ${offer.price}`);
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'winter-shop-buy';
            const slot = WINTER_EQUIPMENT[offer.kind];
            const equipped = slot && profile[slot] === offer.id;
            button.textContent = capsuleWeekClosed ? 'Неделя завершена' : capsule && !stock ? 'Лимит исчерпан'
                : purchased ? (!slot ? 'Куплено' : equipped ? 'Выбрано' : 'Надеть')
                : balance >= offer.price ? 'Купить' : 'Не хватает ' + (offer.price - balance);
            button.disabled = capsuleWeekClosed || (capsule && !stock) || (purchased ? !slot || equipped : balance < offer.price);
            if (!button.disabled) button.addEventListener('click', () => {
                const state = this.pass.state;
                if (purchased ? !equipWinterItem(state, offer) : !buyWinterShopReward(state, offer.id)) return;
                this.pass.triggerSave(true);
                if (purchased) this.sound.playUiClick();
                else this.sound.playQuestComplete();
                this.showToast(capsule ? `${offer.name} · Открой в разделе «Капсулы»`
                    : (purchased ? 'Выбрано · ' : 'Куплено · ') + offer.name);
                this.renderPassModal();
                this.updateAllUI();
                container.querySelector('[data-item="' + offer.id + '"] button')?.focus({ preventScroll: true });
            });
            if (purchased) {
                price.textContent = '[[xp:check]]';
                price.setAttribute('aria-label', 'В коллекции');
            }
            action.append(price, button);
            card.append(action);
            shelf.append(card);
        }
        container.replaceChildren(heading, shelf);
        shelf.scrollLeft = resetScroll ? 0 : left;
        container.scrollTop = resetScroll ? 0 : top;
    },

    renderWinterArt(art, reward, size) {
        if (reward.kind === 'ship') {
            const canvas = document.createElement('canvas');
            canvas.dataset.cssSize = String(size);
            canvas.dataset.modelScale = size >= 140 ? '1.52' : '1.28';
            canvas.width = canvas.height = size;
            this.drawShipPreview(canvas, SHIP_CATALOG.find(ship => ship.id === reward.id));
            art.append(canvas);
        } else if (reward.kind === 'capsule') {
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = size;
            createCapsulePainter(canvas, reward.deep, true)?.();
            art.append(canvas);
        } else if (reward.kind === 'frame') {
            const preview = document.createElement('div');
            preview.className = 'profile-frame-shop-preview';
            preview.innerHTML = '<span>[[xp:user]]</span>';
            this.applyProfileFrame(preview, reward.id);
            art.append(preview);
        } else if (reward.kind === 'theme') {
            const theme = PROFILE_THEMES.find(item => item.id === reward.id);
            const swatch = document.createElement('div');
            swatch.className = 'winter-profile-swatch ' + theme.cssClass;
            const symbol = document.createElement('span');
            symbol.className = 'winter-profile-swatch-symbol';
            symbol.textContent = '[[xp:user]]';
            swatch.append(symbol);
            this.applyProfileThemeMotion(swatch, theme);
            art.append(swatch);
        } else if (reward.kind === 'trail') {
            art.innerHTML = trailIconSvg(reward.id);
        } else if (reward.kind === 'title') {
            const icon = winterIcon(reward.id === 'winter_night_guest' ? 'polar-night-guest' : reward.id);
            icon.addEventListener('error', () => icon.replaceWith(winterIcon('medal')), { once: true });
            art.append(icon);
        } else {
            art.append(winterIcon(winterRewardArt(reward)));
        }
    },

    renderWinterTrack(container, info, week, resetScroll) {
        this.unobserveProfileThemePreviews(container);
        const profile = this.pass.state;
        const claimed = new Set(winterPassState(profile).claimed);
        const previous = container.querySelector(`[data-week="${week}"]`);
        const offset = !resetScroll && previous
            ? container.scrollLeft - previous.offsetLeft + container.firstElementChild.offsetLeft
            : 0;
        if (!this.winterRewardObserver && typeof IntersectionObserver === 'function') {
            this.winterRewardObserver = new IntersectionObserver(entries => {
                for (const { target, intersectionRatio } of entries) {
                    if (container.contains(target)) target.toggleAttribute('data-winter-visible', intersectionRatio >= .12);
                }
            }, { root: container, threshold: .12 });
        }
        const observer = this.winterRewardObserver;
        observer?.disconnect();
        const groups = document.createDocumentFragment();
        for (const [index, lastLevel] of WINTER_PASS.limits.entries()) {
            const section = document.createElement('section');
            section.className = 'winter-track-week';
            const sectionWeek = index + 1;
            section.dataset.week = sectionWeek;
            section.setAttribute('aria-label', `Уровни ${sectionWeek} недели`);
            groups.append(section);
            if (sectionWeek > info.week) {
                section.classList.add('winter-track-gate');
                section.append(this.createWinterLock(sectionWeek));
                continue;
            }

            const firstLevel = (WINTER_PASS.limits[index - 1] || 0) + 1;
            for (let level = firstLevel; level <= lastLevel; level++) {
                this.appendWinterTier(section, level, info, claimed, observer);
            }
        }
        container.replaceChildren(groups);
        this.scrollWinterTrack(container, week, offset);
    },

    appendWinterTier(section, level, info, claimed, observer) {
        const reward = winterReward(level);
        const column = document.createElement('div');
        const card = document.createElement('article');
        const collected = claimed.has(level);
        const unlocked = level <= info.level;
        const ready = unlocked && !collected;
        column.className = `brawl-tier-column winter-tier${unlocked ? ' unlocked' : ''}${level === 60 ? ' finale-tier' : ''}`;
        card.className = 'winter-reward';
        card.dataset.kind = reward.kind;
        card.dataset.state = collected ? 'collected' : ready ? 'ready' : 'locked';
        card.style.setProperty('--winter-idle-delay', `-${(level * 619) % 5300}ms`);
        card.setAttribute('aria-label', `Уровень ${level}`);
        card.innerHTML = `<div class="winter-reward-art" aria-hidden="true"></div>
            <strong>${reward.amount ? `${reward.amount} · ` : ''}${reward.name}</strong>`;
        if (reward.snowflakes) {
            const bonus = document.createElement('span');
            bonus.className = 'winter-snow-bonus';
            bonus.append(winterIcon('snowflake'), `${reward.snowflakes} · Снежинки`);
            card.querySelector('strong').append(bonus);
        }
        const art = card.querySelector('.winter-reward-art');
        this.renderWinterArt(art, reward, 112);
        if (reward.bonusSparks) {
            const bonus = document.createElement('span');
            bonus.className = 'winter-snow-bonus';
            bonus.textContent = '+' + reward.bonusSparks + ' [[xp:spark]]';
            card.querySelector('strong').append(bonus);
        }
        const status = document.createElement(ready ? 'button' : 'small');
        status.className = 'winter-reward-status';
        status.textContent = collected ? 'Получено [[xp:check]]' : ready ? 'Забрать'
            : '[[xp:lock]]';
        if (ready) {
            status.type = 'button';
            status.addEventListener('click', () => {
                if (!claimWinterReward(this.pass.state, level)) return;
                this.pass.triggerSave(true);
                this.sound.playQuestComplete();
                this.showToast(reward.amount ? `Получено ${reward.amount} · ${reward.name}` : `Получено · ${reward.name}`);
                this.renderPassModal();
                this.updateAllUI();
            });
        }
        card.append(status);
        const rail = document.createElement('div');
        rail.className = 'winter-tier-rail';
        const node = document.createElement('div');
        node.className = 'brawl-node-medallion';
        node.textContent = level;
        node.setAttribute('aria-hidden', 'true');
        rail.append(node);
        const cost = document.createElement('small');
        cost.className = 'brawl-tier-footer-xp';
        cost.textContent = `${WINTER_XP[level] - WINTER_XP[level - 1]} XP`;
        column.append(card, rail, cost);
        section.append(column);
        if (observer) observer.observe(card);
        else card.toggleAttribute('data-winter-visible', true);
    },

    renderWinterQuests(container, info, scope, resetScroll) {
        const top = container.scrollTop;
        container.replaceChildren();
        if (!info.active || info.capped) {
            const notice = document.createElement('p');
            notice.className = 'winter-quest-notice';
            notice.textContent = !info.active ? winterPassStatus(info) : scope === 'daily'
                ? (info.level < 60 ? 'Ежедневные квесты на паузе до открытия следующих уровней.' : winterPassStatus(info))
                : 'Достигнут лимит XP. Снежинки по-прежнему начисляются за выполнение квестов.';
            container.append(notice);
        }
        const group = winterQuests(this.pass.state, info).find(item => item.scope === scope);
        for (const quest of group.quests) {
            const [label, unit] = winterQuestLabels[quest.event];
            const card = document.createElement('article');
            const ready = info.active && !info.capped && !quest.claimed && quest.progress >= quest.target;
            card.className = 'winter-quest';
            const progress = winterNumber.format(quest.progress);
            const target = winterNumber.format(quest.target);
            const mode = quest.mode ? `<small class="winter-quest-mode">${winterQuestModeLabels[quest.mode]}</small>` : '';
            const snowflakes = quest.snowflakes ? `<br>+${quest.snowflakes} ❄` : '';
            card.innerHTML = `<div class="winter-quest-task"><div><strong>${label}</strong>${mode}</div></div><span class="winter-quest-xp">+${quest.xp} XP${snowflakes}</span>
                <progress value="${quest.progress}" max="${quest.target}" aria-label="${label}"></progress>
                <span class="winter-quest-value">${progress} / ${target} ${unit}</span>`;
            card.querySelector('.winter-quest-task').prepend(winterIcon(winterQuestArt[scope]));
            if (quest.snowflakes && quest.progress >= quest.target) {
                const status = document.createElement('small');
                status.className = 'winter-reward-status';
                status.textContent = 'Снежинки начислены';
                card.append(status);
            }
            if (quest.claimed || ready) {
                const action = document.createElement(ready ? 'button' : 'small');
                action.className = 'winter-reward-status';
                action.textContent = quest.claimed ? 'Опыт получен [[xp:check]]'
                    : `Забрать +${Math.min(quest.xp, WINTER_XP[info.limit] - info.xp)} XP`;
                if (ready) {
                    action.type = 'button';
                    action.addEventListener('click', () => {
                        const xp = claimWinterQuest(this.pass.state, quest.id);
                        if (!xp) return;
                        this.pass.triggerSave(true);
                        this.sound.playQuestComplete();
                        this.showToast(`Пасс · +${xp} XP`);
                        this.renderPassModal();
                        this.updateAllUI();
                    });
                }
                card.append(action);
            }
            container.append(card);
        }
        container.scrollTop = resetScroll ? 0 : top;
    }
});
