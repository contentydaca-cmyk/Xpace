        // Developer tools and fullscreen
        // Extracted from Xpace 1.9.5 Ascension.html; loaded as a classic script.
        const DEV_UID_SHA256 = 'd2d98392a11eb3c5b2f4b4bfe527cac5aab96d17ad0a50b2fb159c923a8021f1';
        defineNeonDriftGameMethods({

            async checkDevUid(user) {
                if (!user?.uid || user.isAnonymous || !globalThis.crypto?.subtle) return;
                const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(user.uid));
                const digest = Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, '0')).join('');
                if (digest === DEV_UID_SHA256 && this.cloud.auth?.currentUser?.uid === user.uid) {
                    this.verifiedDevUid = user.uid;
                    this.syncDevAccountAccess();
                }
            },

            getDevOwnerUid() {
                const user = this.cloud.auth?.currentUser;
                const login = this.cloud.activeLocalLogin;
                if (!user?.uid || user.isAnonymous || !login || user.email !== login + '@xpace.local') return null;
                return user.uid === this.verifiedDevUid || login === 'andillegend' ? user.uid : null;
            },

            syncDevAccountAccess() {
                if (this.devOwnerSessionUid && this.devOwnerSessionUid !== this.getDevOwnerUid()) {
                    this.exitAdminAccount({ accountChanged: true });
                    return;
                }
                this.updateDevButtonsVisibility();
            },

            updateDevButtonsVisibility() {
                const visible = this.isAdminSession || Boolean(this.getDevOwnerUid());
                const chip = document.getElementById('btnDevMenuChip');
                const pauseBtn = document.getElementById('btnDevPause');
                if (chip) chip.classList.toggle('hidden', !visible);
                if (pauseBtn) pauseBtn.classList.toggle('hidden', !visible);
            },

            openDevModal() {
                this.syncDevAccountAccess();
                const ownerUid = this.getDevOwnerUid();
                if (!this.isAdminSession && ownerUid) this.enterAdminAccount(ownerUid);
                if (!this.isAdminSession && !this.devLoginPending) return;
                this.renderDevModal();
                document.getElementById('devOverlay').classList.remove('hidden');
                if (!this.isAdminSession) document.getElementById('devPinInput').focus();
            },

            async tryUnlockDevConsole() {
                const overlay = document.getElementById('devOverlay');
                if (this.isAdminSession || !this.devLoginPending || this.devChecking || overlay.classList.contains('hidden')) return;
                const input = document.getElementById('devPinInput');
                const submit = document.getElementById('btnUnlockDev');
                const password = input.value.trim();
                input.value = '';
                const request = this.devLoginPending;
                this.devChecking = submit.disabled = true;
                try {
                    const subtle = globalThis.crypto.subtle;
                    const key = await subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
                    const salt = Uint8Array.from(atob('IEUR5UC8YIlw/vV+6bDz/w=='), c => c.charCodeAt(0));
                    const bits = await subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt }, key, 256);
                    if (request !== this.devLoginPending || overlay.classList.contains('hidden')) return;
                    if (btoa(String.fromCharCode(...new Uint8Array(bits))) !== 'zjE9cgoTbxDM8S5YKZ+X9Dkdt0vasMynPVcXluMJXHw=') {
                        this.showToast('Неверный пароль DEV');
                        input.focus();
                        return;
                    }
                } catch {
                    this.showToast('Проверка пароля DEV недоступна');
                    return;
                } finally {
                    this.devChecking = submit.disabled = false;
                }
                this.enterAdminAccount();
            },

            enterAdminAccount(ownerUid = null) {
                if (this.isAdminSession) return;
                this.devLoginPending = false;
                this.devOwnerSessionUid = ownerUid;
                if (this.state === 'PLAYING') this.pauseGame();
                // Сохраняем полную резервную копию обычного аккаунта игрока
                this._savedUserSession = {
                    activeLogin: this.cloud.activeLocalLogin || null,
                    state: JSON.parse(JSON.stringify(this.pass.state))
                };
                try {
                    localStorage.setItem('xpace_admin_backup_v1', JSON.stringify(this._savedUserSession));
                } catch (e) {}

                this.isAdminSession = true;
                this.updateDevButtonsVisibility();

                const adminState = {
                    nickname: 'ADMIN',
                    bestScore: 0,
                    xp: 0,
                    sparks: 99999,
                    claimedLevels: [],
                    quests: [],
                    questCounter: 1,
                    unlockedTitles: PLAYER_TITLES.map(t => t.id),
                    equippedTitle: 'century_18',
                    unlockedShips: SHIP_CATALOG.map(s => s.id),
                    equippedShip: 'skin42',
                    unlockedMasks: MASK_CATALOG.map(m => m.id),
                    module1Paid: true, module2Paid: true, equippedModules: [null, null],
                    superSlotUnlocked: true, unlockedSupers: SUPER_CATALOG.map(item => item.id),
                    equippedSuper: null, powerLimitLevel: POWER_PRICES.length,
                    unlockedTrails: TRAIL_CATALOG.map(tr => tr.id),
                    equippedTrail: 'default',
                    unlockedThemes: PROFILE_THEMES.map(th => th.id),
                    equippedTheme: 'imperial_18',
                    isDevTester: true
                };

                this.pass.replaceStateFromAccount(adminState);
                this.renderDevModal();
                this.sound.playLevelUp();
                this.cloud.updateAuthUI('admin');
                this.syncNicknameInput();
                this.updateAllUI();
                this.showToast('[[xp:tools]] АДМИН-АККАУНТ АКТИВЕН (прогресс не сохраняется · 2× клик по Xpace для выхода)');
            },

            exitAdminAccount({ accountChanged = false } = {}) {
                if (!this.isAdminSession) return;
                if(this.state !== 'MENU')this.returnToMenu();
                this.isAdminSession = false;
                this.devOwnerSessionUid = null;
                this.updateDevButtonsVisibility();
                this.renderDevModal();
                this.devGodMode = false;

                let backup = this._savedUserSession;
                if (!backup) {
                    try {
                        const raw = localStorage.getItem('xpace_admin_backup_v1');
                        if (raw) backup = JSON.parse(raw);
                    } catch (e) {}
                }
                try {
                    localStorage.removeItem('xpace_admin_backup_v1');
                } catch (e) {}

                const currentLogin = this.cloud.activeLocalLogin || null;
                if (backup?.state && (!accountChanged || backup.activeLogin === currentLogin)) {
                    if (!accountChanged) this.cloud.setStoredActiveLogin(backup.activeLogin || null);
                    this.pass.replaceStateFromAccount(backup.state);
                    this.cloud.updateAuthUI(backup.activeLogin || null);
                } else {
                    const localData = this.cloud.loadLocal();
                    this.pass.replaceStateFromAccount(localData || {});
                    this.cloud.updateAuthUI(this.cloud.activeLocalLogin || null);
                }
                this._savedUserSession = null;
                if (!accountChanged) this.pass.triggerSave(true);

                const devOverlay = document.getElementById('devOverlay');
                if (devOverlay) devOverlay.classList.add('hidden');
                this.syncNicknameInput();
                this.updateAllUI();
                this.sound.playUiBack();
                if (!accountChanged) this.showToast('[[xp:user]] Вы вернулись в свой обычный аккаунт!');
            },

            renderDevModal() {
                const lockScreen = document.getElementById('devLockScreen');
                const mainContent = document.getElementById('devMainContent');
                if (!lockScreen || !mainContent) return;

                lockScreen.classList.toggle('hidden', this.isAdminSession);
                mainContent.classList.toggle('hidden', !this.isAdminSession);
                if (!this.isAdminSession) return;

                const banner = document.getElementById('devTopProtectionBanner');
                const hideBtn = document.getElementById('btnDevToggleHideTop');
                if (banner) {
                    banner.className = 'dev-shield-banner';
                    banner.textContent = '[[xp:shield]] АДМИН-ПЕСОЧНИЦА: Весь прогресс, очки и рекорды НЕ сохраняются и НЕ идут в Топ-20. Двойной клик по «Xpace» вернёт ваш обычный аккаунт.';
                }
                if (hideBtn) {
                    hideBtn.textContent = '↩ В ОБЫЧНЫЙ АККАУНТ';
                    hideBtn.classList.add('active-toggle');
                }

                const godBtn = document.getElementById('btnDevGodMode');
                if (godBtn) {
                    godBtn.textContent = this.devGodMode ? '[[xp:bolt]] БЕССМЕРТИЕ: ВКЛ' : '[[xp:bolt]] БЕССМЕРТИЕ: ВЫКЛ';
                    godBtn.classList.toggle('active-toggle', this.devGodMode);
                }
                this.renderDevFramePreview();
            },

            renderDevFramePreview() {
                const select = document.getElementById('devFrameSelect');
                if (!select || !this.isAdminSession) return;
                if (!select.options.length) {
                    select.replaceChildren(...PROFILE_FRAMES.map(frame => new Option(frame.name, frame.id)));
                    select.value = PROFILE_FRAMES.find(frame => frame.capsuleOnly)?.id || 'default';
                }
                const frame = getProfileFrame(select.value);
                this.applyProfileFrame(document.getElementById('devFramePreview'), frame.id);
                document.getElementById('devFrameDescription').textContent = frame.desc;
            },

            activateDevTestAccount() {
                if (this.isAdminSession) this.renderDevModal();
            },

            isFullscreenActive() {
                return Boolean(
                    document.fullscreenElement ||
                    document.webkitFullscreenElement ||
                    document.mozFullScreenElement ||
                    document.msFullscreenElement
                );
            },

            updateFullscreenUI() {
                const active = this.isFullscreenActive();
                const hudBtn = document.getElementById('btnFullscreenHud');
                const startBtnText = document.getElementById('btnFullscreenStartText');

                if (hudBtn) {
                    hudBtn.classList.toggle('fs-active', active);
                    hudBtn.title = active ? 'Выйти из полного экрана' : 'Полный экран';
                }
                if (startBtnText) {
                    startBtnText.textContent = active ? 'ВЫЙТИ' : 'ЭКРАН';
                }
                const settingsFsBtn = document.getElementById('btnSettingsFullscreen');
                if (settingsFsBtn) {
                    settingsFsBtn.textContent = active ? 'ВЫЙТИ' : 'ОТКРЫТЬ';
                    settingsFsBtn.classList.toggle('off', !active);
                }
            },

            async toggleFullscreen() {
                const elem = document.documentElement;
                try {
                    if (!this.isFullscreenActive()) {
                        const req =
                            elem.requestFullscreen ||
                            elem.webkitRequestFullscreen ||
                            elem.mozRequestFullScreen ||
                            elem.msRequestFullscreen;

                        if (req) {
                            await req.call(elem);
                            this.showToast('Полноэкранный режим включён');
                        } else {
                            this.showToast('Браузер не поддерживает программный полный экран');
                        }
                    } else {
                        const exit =
                            document.exitFullscreen ||
                            document.webkitExitFullscreen ||
                            document.mozCancelFullScreen ||
                            document.msExitFullscreen;
                        if (exit) await exit.call(document);
                    }
                } catch (err) {
                    this.showToast('Откройте страницу напрямую для полноэкранного режима');
                } finally {
                    setTimeout(() => {
                        this.resize();
                        this.updateFullscreenUI();
                    }, 120);
                }
            }
        });
