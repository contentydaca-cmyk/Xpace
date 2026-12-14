const capsuleNumber = value => value.toLocaleString('ru-RU');
const CAPSULE_REWARD_LABELS = {
    sparks: 'Жёлтые искры', module: 'Модуль', super: 'Супер',
    ship: 'Эксклюзивный скин', trail: 'Эксклюзивный след',
    frame: 'Эксклюзивная рамка', theme: 'Эксклюзивный цвет профиля'
};
const CAPSULE_DROP_TYPES = [
    ['sparks', 'Искры', 'spark'], ['module', 'Модуль', 'tools'],
    ['super', 'Супер', 'bolt'], ['exclusive', 'Эксклюзив', 'star']
];
const CAPSULE_EXCLUSIVE_ICONS = { ship: 'rocket', trail: 'sparkle', frame: 'id-card', theme: 'palette' };

defineNeonDriftGameMethods({
    renderContractSections() {
        const capsules = this.contractSection === 'capsules';
        const overlay = document.getElementById('contractsOverlay');
        const nextSection = capsules ? 'capsules' : 'contracts';
        const sectionChanged = overlay.dataset.section && overlay.dataset.section !== nextSection;
        overlay.dataset.section = nextSection;
        const count = availableCapsuleCount(this.pass.state);
        const badge = document.getElementById('capsulesTabCount');
        badge.textContent = String(count);
        badge.classList.toggle('hidden', count === 0);
        document.getElementById('btnContractSection').setAttribute('aria-pressed', String(!capsules));
        document.getElementById('btnCapsuleSection').setAttribute('aria-pressed', String(capsules));
        document.getElementById('capsuleScroll').classList.toggle('hidden', !capsules);
        for (const id of ['contractSlotsBar', 'contractFilterRow', 'contractScroll']) {
            document.getElementById(id).classList.toggle('hidden', capsules);
        }
        if (capsules) {
            document.getElementById('btnClaimAllContracts').classList.add('hidden');
            this.renderCapsules();
        }
        if (sectionChanged && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            const panel = document.getElementById(capsules ? 'capsuleScroll' : 'contractScroll');
            panel.animate([
                { opacity: 0, transform: `translateY(12px) scale(.985)`, filter: 'blur(3px)' },
                { opacity: 1, transform: 'translateY(0) scale(1)', filter: 'blur(0)' }
            ], { duration: 380, easing: 'cubic-bezier(.2,.75,.25,1)' });
        }
        return capsules;
    },

    renderCapsules() {
        const state = this.pass.state;
        const daily = dailyCapsule(state);
        const dailyOpenedToday = state.capsuleRunDay === this.getLocalDayKey()
            && Object.hasOwn(state.openedCapsules, daily.id);
        const dailyReady = capsuleReady(state, daily);
        const openButton = (capsule, label, hero = false) =>
            `<button type="button" class="capsule-open-button${hero ? ' capsule-open-primary' : ''}" data-open-capsule="${capsule.id}"
                aria-label="Вскрыть капсулу: ${label}">${hero ? '[[xp:bolt]] ' : ''}ОТКРЫТЬ</button>`;
        const winterCapsules = purchasedWinterCapsules(state);
        const sources = [
            { id: 'score', label: 'Очки за вылет', icon: 'target', mode: 'Драйв и Зачистка', metric: 'Рекорд' },
            { id: 'sectors', label: 'Секторы за вылет', icon: 'globe', mode: 'Экспедиция', metric: 'Рекорд' },
            { id: 'contracts', label: 'Контракты', icon: 'trophy', mode: 'Полученные награды за контракты', metric: 'Засчитано' },
            { id: 'account', label: 'Уровни аккаунта', icon: 'id-card', mode: 'Постоянный прогресс пилота', metric: 'Уровень' },
            ...(winterCapsules.length ? [{ id: 'winter', label: 'Зимний магазин', icon: 'gift',
                entries: winterCapsules, metric: 'Можно открыть' }] : [])
        ].map(source => {
            const entries = source.entries || CAPSULE_MILESTONES.filter(capsule => capsule.stat === source.id);
            return { ...source, entries, ready: entries.filter(capsule => capsuleReady(state, capsule)).length };
        });
        const active = sources.find(source => source.id === this.capsuleSource)
            || sources.find(source => source.ready > 0) || sources[0];
        this.capsuleSource = active.id;
        const row = (capsule, value) => {
            const title = capsule.stat === 'winter' ? `Неделя ${capsule.week}` : capsuleNumber(capsule.target);
            const progress = Math.max(0, Math.min(value, capsule.target));
            const opened = Object.hasOwn(state.openedCapsules, capsule.id);
            const ready = capsuleReady(state, capsule);
            const action = ready ? openButton(capsule, capsule.stat === 'winter'
                ? `${capsule.deep ? 'Усиленная' : 'Обычная'}, ${title.toLowerCase()}` : title) : `<span class="capsule-row-status">[[xp:${opened ? 'check' : 'lock'}]] <span>${opened ? 'Открыта' : 'Закрыта'}</span></span>`;
            return `<li class="capsule-row" data-deep="${capsule.deep}" data-ready="${ready}" data-opened="${opened}">
                <span class="capsule-socket" aria-hidden="true">[[xp:gift]]</span>
                <div class="capsule-row-copy"><strong>${title}</strong><small>${capsule.deep ? 'Усиленная' : 'Стандартная'}</small></div>
                ${action}
                ${!ready && !opened ? `<div class="capsule-row-progress">
                    <progress value="${progress}" max="${capsule.target}" aria-label="Прогресс до ${title}"></progress>
                    <span aria-hidden="true">${capsuleNumber(progress)} / ${title}</span>
                </div>` : ''}
            </li>`;
        };
        const panel = source => {
            const value = source.id === 'winter' ? source.ready : capsuleProgress(state, source.id);
            return `<section class="capsule-pane" id="capsule-pane-${source.id}" data-capsule-pane="${source.id}" aria-labelledby="capsule-title-${source.id}"${source === active ? '' : ' hidden'}>
                <header class="capsule-pane-header">
                    <div>${source.mode ? `<p>${source.mode}</p>` : ''}<h3 id="capsule-title-${source.id}">${source.label}</h3></div>
                    <div class="capsule-record"><small>${source.metric}</small><strong>${capsuleNumber(value)}</strong></div>
                </header>
                <ol class="capsule-track" role="list">${source.entries.map(capsule => row(capsule, value)).join('')}</ol>
            </section>`;
        };
        const odds = (title, table, deep) => `<section class="capsule-odds-card" data-deep="${deep}">
            <h4>${title}</h4>
            <ul>${CAPSULE_DROP_TYPES.map(([kind, label, icon], index) => {
                const percent = table.weights[index];
                return `<li data-loot-kind="${kind}">
                    <span class="capsule-odds-label">[[xp:${icon}]] <span>${label}</span></span>
                    <strong>${percent}%</strong><i aria-hidden="true" style="--drop-share:${percent}%"></i>
                </li>`;
            }).join('')}</ul>
        </section>`;
        const list = document.getElementById('capsulesList');
        const showDropInfo = list.querySelector('.capsule-drop-info')?.open;
        const dailyStatus = dailyReady ? 'Готова к открытию' : dailyOpenedToday ? 'Открыта сегодня' : 'Ждёт вылета';
        list.innerHTML = `
            <div class="capsule-dock">
                <div class="capsule-sidebar">
                    <div class="capsule-source-rail" role="group" aria-label="Источники капсул">
                        ${sources.map(source => `<button type="button" class="capsule-source" data-capsule-source="${source.id}" aria-controls="capsule-pane-${source.id}" aria-pressed="${source === active}">
                            [[xp:${source.icon}]] <span>${source.label}</span>
                            ${source.ready ? `<strong aria-label="Готово: ${source.ready}">${source.ready}</strong>` : ''}
                        </button>`).join('')}
                    </div>
                    <section class="capsule-daily" aria-labelledby="capsule-title-daily" data-status="${dailyReady ? 'ready' : dailyOpenedToday ? 'opened' : 'waiting'}">
                        <div class="capsule-daily-header">
                            <div>
                                <h3 id="capsule-title-daily" tabindex="-1">Капсула дня</h3>
                                <span class="capsule-daily-status">${dailyStatus}</span>
                            </div>
                            <div class="capsule-daily-art" aria-hidden="true"><canvas class="capsule-preview" width="300" height="340"></canvas></div>
                        </div>
                        <p class="capsule-daily-condition">За один вылет: <strong>${capsuleNumber(CAPSULE_DAILY_SCORE)} очков</strong> или <strong>${CAPSULE_DAILY_SECTORS} сектора</strong>.</p>
                        ${dailyReady ? openButton(daily, 'Капсула дня', true) : ''}
                    </section>
                </div>
                <div class="capsule-panes">
                    ${sources.map(panel).join('')}
                </div>
            </div>
            <details class="capsule-drop-info"${showDropInfo ? ' open' : ''}>
                <summary>[[xp:gift]] <span>Что внутри</span></summary>
                <div class="capsule-loot-content">
                    <div class="capsule-odds-grid">
                        ${odds('Стандартная', CAPSULE_DROP_TABLE.standard, false)}
                        ${odds('Усиленная', CAPSULE_DROP_TABLE.deep, true)}
                    </div>
                    <p>Один приз за капсулу. Повтор предмета превращается в искры.</p>
                    <h4>Эксклюзивы капсул</h4>
                    <ul class="capsule-exclusive-list">${CAPSULE_EXCLUSIVES.map(([kind, , item]) =>
                        `<li data-kind="${kind}">[[xp:${CAPSULE_EXCLUSIVE_ICONS[kind]}]] <span>${item.name}</span></li>`).join('')}</ul>
                </div>
            </details>`;
        createCapsulePainter(list.querySelector('.capsule-preview'), daily.deep, true)?.();
    },

    bindCapsuleControls() {
        for (const [id, section] of [['btnContractSection', 'contracts'], ['btnCapsuleSection', 'capsules']]) {
            this.bindClick(id, () => {
                this.contractSection = section;
                this.renderContractsModal();
            });
        }
        this.bindClick('btnCapsulesEnd', () => this.openContractsModal('capsules'));
        this.bindClick('btnSkipCapsule', () => this.revealCapsuleReward(), '');
        const dialog = document.getElementById('capsuleDialog');
        this.bindClick('btnCloseCapsule', () => dialog.close(), 'back');
        document.getElementById('capsulesList').addEventListener('click', event => {
            const source = event.target.closest('[data-capsule-source]');
            if (source) {
                this.capsuleSource = source.dataset.capsuleSource;
                const list = source.closest('#capsulesList');
                for (const button of list.querySelectorAll('[data-capsule-source]')) {
                    button.setAttribute('aria-pressed', String(button === source));
                }
                for (const pane of list.querySelectorAll('[data-capsule-pane]')) {
                    pane.hidden = pane.id !== source.getAttribute('aria-controls');
                }
                return;
            }
            const button = event.target.closest('[data-open-capsule]');
            if (button) this.openCapsule(button.dataset.openCapsule);
        });
        dialog.addEventListener('cancel', event => {
            if (dialog.dataset.phase !== 'opening') return;
            event.preventDefault();
            this.revealCapsuleReward();
        });
        dialog.addEventListener('close', () => {
            cancelAnimationFrame(this.capsuleAnimationFrame);
            const openedDaily = this.capsuleReward?.capsule.stat === 'daily';
            this.capsuleReward = null;
            if (!document.getElementById('contractsOverlay').classList.contains('hidden')) {
                const list = document.getElementById('capsulesList');
                const target = (openedDaily ? list.querySelector('#capsule-title-daily') : null)
                    || list.querySelector('[data-capsule-pane]:not([hidden]) [data-open-capsule]')
                    || list.querySelector('[data-capsule-source][aria-pressed="true"]')
                    || document.getElementById('btnCapsuleSection');
                target.focus();
            }
        });
    },

    openCapsule(id) {
        const dialog = document.getElementById('capsuleDialog');
        if (dialog.open) return;
        const saved = this.isAdminSession ? null : this.cloud.loadLocal();
        if (Object.hasOwn(saved?.openedCapsules || {}, id)) {
            this.pass.applyLoadedData(saved);
            this.updateAllUI();
            this.renderContractsModal();
            document.getElementById('btnCapsuleSection').focus();
            return;
        }
        const reward = openRewardCapsule(this.pass.state, id, this.cloud.getLeaderboardUid());
        if (!reward) return;
        this.pass.triggerSave(true);
        this.updateAllUI();
        this.renderContractsModal();
        this.capsuleReward = reward;
        dialog.dataset.phase = 'opening';
        dialog.dataset.deep = String(reward.capsule.deep);
        delete dialog.dataset.reward;
        document.getElementById('capsuleDialogTitle').textContent = 'Вскрытие капсулы';
        document.getElementById('capsuleReward').classList.add('hidden');
        document.getElementById('btnCloseCapsule').classList.add('hidden');
        document.getElementById('btnSkipCapsule').classList.remove('hidden');
        dialog.showModal();
        this.sound.init();
        this.sound.playQuestComplete();
        const paint = createCapsulePainter(document.getElementById('capsuleScene'), reward.capsule.deep);
        if (!paint || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            paint?.(CAPSULE_OPEN_SECONDS);
            this.revealCapsuleReward();
            return;
        }
        paint();
        const startedAt = performance.now();
        const tick = now => {
            if (!dialog.open || dialog.dataset.phase !== 'opening') return;
            const elapsed = Math.min(CAPSULE_OPEN_SECONDS, (now - startedAt) / 1000);
            paint(elapsed);
            if (elapsed >= CAPSULE_OPEN_SECONDS) this.revealCapsuleReward();
            else this.capsuleAnimationFrame = requestAnimationFrame(tick);
        };
        this.capsuleAnimationFrame = requestAnimationFrame(tick);
    },

    revealCapsuleReward() {
        const dialog = document.getElementById('capsuleDialog');
        const reward = this.capsuleReward;
        if (!dialog.open || dialog.dataset.phase !== 'opening' || !reward) return;
        cancelAnimationFrame(this.capsuleAnimationFrame);
        const { kind, item, sparks, duplicate } = reward;
        dialog.dataset.phase = 'revealed';
        dialog.dataset.reward = kind;
        document.getElementById('capsuleDialogTitle').textContent = 'Награда получена';
        document.getElementById('capsuleRewardKind').textContent = CAPSULE_REWARD_LABELS[kind];
        document.getElementById('capsuleRewardName').textContent = sparks ? `+${capsuleNumber(sparks)}` : item.name;
        const note = document.getElementById('capsuleRewardNote');
        note.textContent = duplicate ? 'Предмет уже в коллекции. Начислены искры.' : '';
        note.classList.toggle('hidden', !duplicate);
        document.getElementById('capsuleReward').classList.remove('hidden');
        const art = document.getElementById('capsuleRewardArt');
        art.className = 'capsule-reward-art';
        delete art.dataset.profileFrame;
        if (sparks) art.innerHTML = '[[xp:spark]]';
        else if (kind === 'ship') {
            art.innerHTML = '<canvas data-css-size="96" width="96" height="96"></canvas>';
            this.drawShipPreview(art.firstElementChild, item);
        } else if (kind === 'trail') art.innerHTML = trailIconSvg(item.id);
        else if (kind === 'module' || kind === 'super') art.innerHTML = garageEmblem(item.id, 'capsule-reward');
        else if (kind === 'frame') {
            art.innerHTML = '[[xp:user]]';
            this.applyProfileFrame(art, item.id);
        } else {
            art.innerHTML = '[[xp:palette]]';
            art.classList.add(item.cssClass);
        }
        document.getElementById('btnSkipCapsule').classList.add('hidden');
        const close = document.getElementById('btnCloseCapsule');
        close.classList.remove('hidden');
        document.getElementById('capsuleReward').focus({ preventScroll: true });
        this.sound.playLevelUp();
    }
});
