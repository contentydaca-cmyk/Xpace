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
        document.getElementById('contractsOverlay').dataset.section = capsules ? 'capsules' : 'contracts';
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
        const row = (capsule, value) => {
            const title = capsuleNumber(capsule.target);
            const progress = Math.max(0, Math.min(value, capsule.target));
            const opened = Object.hasOwn(state.openedCapsules, capsule.id);
            const available = capsuleReady(state, capsule);
            const action = available ? openButton(capsule, title) : opened
                ? '<span class="capsule-row-status" role="img" aria-label="Открыта" title="Открыта">[[xp:check]]</span>'
                : '<span class="capsule-row-status" role="img" aria-label="Закрыта" title="Закрыта">[[xp:lock]]</span>';
            return `<div class="capsule-row" data-deep="${capsule.deep}" data-ready="${available}" data-opened="${opened}">
                <span class="capsule-socket" aria-hidden="true"><i class="capsule-marker"></i></span>
                <div class="capsule-row-copy"><strong>${title}</strong><small>${capsule.deep ? 'Усиленная' : 'Стандарт'}</small></div>
                ${action}
                <div class="capsule-row-progress">
                    <progress value="${progress}" max="${capsule.target}" aria-label="${title}"></progress>
                    <span aria-hidden="true">${capsuleNumber(progress)} / ${title}</span>
                </div>
            </div>`;
        };
        const milestones = (stat, title, description, icon, progressLabel = 'Рекорд') => {
            const value = capsuleProgress(state, stat);
            const entries = CAPSULE_MILESTONES.filter(capsule => capsule.stat === stat);
            return `<section class="capsule-list-section" data-stat="${stat}">
                <header class="capsule-list-heading">
                    <span class="capsule-list-icon" aria-hidden="true">[[xp:${icon}]]</span>
                    <div><h3>${title}</h3><span>${description}</span></div>
                    <span class="capsule-record"><small>${progressLabel}</small><strong>${capsuleNumber(value)}</strong></span>
                </header>
                ${entries.map(capsule => row(capsule, value)).join('')}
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
            <section class="capsule-feature" data-ready="${dailyReady}" data-opened="${dailyOpenedToday}">
                <div class="capsule-feature-copy">
                    <h3>Капсула дня</h3>
                    <span class="capsule-feature-status">${dailyStatus}</span>
                    <p class="capsule-feature-condition">
                        <span>За один вылет</span>
                        <span class="capsule-feature-targets"><strong>${capsuleNumber(CAPSULE_DAILY_SCORE)} очков</strong> <span>или</span> <strong>${CAPSULE_DAILY_SECTORS} сектора</strong></span>
                        <small>В запасе одна.</small>
                    </p>
                    ${dailyReady ? openButton(daily, 'Капсула дня', true) : ''}
                </div>
                <div class="capsule-feature-art" aria-hidden="true">
                    <span class="capsule-feature-scan"></span>
                    <canvas class="capsule-preview" width="300" height="340"></canvas>
                    <span class="capsule-feature-dock"></span>
                </div>
            </section>
            <div class="capsule-milestones">
                ${milestones('score', 'Очки за вылет', 'Драйв и Зачистка', 'target')}
                ${milestones('sectors', 'Секторы за вылет', 'Экспедиция', 'globe')}
                ${milestones('contracts', 'Выполненные контракты', 'С полученной наградой', 'trophy', 'Засчитано')}
                ${milestones('account', 'Капсулы за уровни', 'Награды за уровень аккаунта', 'id-card', 'Уровень')}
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
        const feature = list.firstElementChild;
        createCapsulePainter(feature.querySelector('.capsule-preview'), daily.deep, true)?.();
        const observer = this.capsuleMotionObserver;
        if (observer) {
            observer.disconnect();
            for (const element of list.querySelectorAll('.capsule-feature-art, .capsule-row')) observer.observe(element);
        }
    },

    bindCapsuleControls() {
        if ('IntersectionObserver' in window) {
            this.capsuleMotionObserver = new IntersectionObserver(entries => {
                for (const entry of entries) entry.target.classList.toggle('is-visible', entry.isIntersecting);
            }, { root: document.getElementById('capsuleScroll') });
        }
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
            this.capsuleReward = null;
            if (!document.getElementById('contractsOverlay').classList.contains('hidden')) {
                (document.querySelector('#capsulesList [data-open-capsule]') || document.getElementById('btnCapsuleSection')).focus();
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
