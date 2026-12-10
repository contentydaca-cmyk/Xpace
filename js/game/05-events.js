        // Input and DOM event bindings
        // Extracted from Xpace 1.9.5 Ascension.html; loaded as a classic script.
        defineNeonDriftGameMethods({

            bindClick(id, handler, soundType = 'click') {
                const el = document.getElementById(id);
                if (!el) return;
                el.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.sound.init();
                    if (soundType === 'back') this.sound.playUiBack();
                    else if (soundType === 'start') this.sound.playStartGameJingle();
                    else if (soundType === 'click') this.sound.playUiClick();
                    handler(e);
                });
            },

            bindEvents() {
                document.getElementById('upgradeGarage').addEventListener('click', event => this.onGarageAction(event));
                document.getElementById('upgradeGarage').addEventListener('keydown', event => {
                    if (event.key !== 'Escape') return;
                    event.stopPropagation();
                    if (this.garageSlot === 'craft' && Number.isInteger(this.garageCraftSlot)) {
                        document.querySelector('#garageInventory [data-garage-action="craft-socket"][aria-expanded="true"]')?.click();
                        return;
                    }
                    const action = Number.isInteger(this.garageSlot) || this.garageSlot === 'craft' ? 'back' : 'shop';
                    document.querySelector('#upgradeGarage [data-garage-action="' + action + '"]').click();
                });
                this.bindClick('btnStartExpedition', () => {
                    this.gameMode = 'EXPEDITION';
                    this.saveSettings({ lastMode: this.gameMode });
                    this.startGame();
                }, 'start');
                this.bindClick('expeditionExit', () => {
                    if (this.state === 'REFIT') this.gameOver();
                }, 'back');
                this.bindClick('btnStartBlackbox', () => {
                    this.gameMode = 'BLACKBOX';
                    this.saveSettings({ lastMode: this.gameMode });
                    this.startGame();
                }, 'start');
                this.bindClick('btnBlackboxExtract', () => this.extractBlackbox());
                this.bindClick('btnBlackboxContinue', () => this.continueBlackbox(), 'start');
                this.bindClick('btnBlackboxRed', () => this.continueBlackbox(true), 'start');
                document.getElementById('blackboxCheckpoint').addEventListener('cancel', event => event.preventDefault());
                window.addEventListener('resize', () => {
                    this.resize();
                    if (document.getElementById('accountLevelsDialog').open) this.updateAccountTrackButtons();
                });
                document.addEventListener('fullscreenchange', () => {
                    this.resize();
                    this.updateFullscreenUI();
                });

                const releaseInput=()=>{this.keys={};this.pointerActive=false;this.activePointerId=null;};
                window.addEventListener('blur',()=>{releaseInput();if(this.state==='PLAYING')this.pauseGame();});
                let pageShown = true;
                const syncForeground = () => {
                    const foreground = pageShown && !document.hidden && !window.__xpaceAndroidPaused;
                    this.sound.setForeground(foreground);
                    if (!foreground) {
                        releaseInput();
                        if (this.state === 'PLAYING') this.pauseGame();
                    }
                };
                document.addEventListener('visibilitychange', syncForeground);
                window.addEventListener('xpace-android-visibility', syncForeground);
                window.addEventListener('pagehide', () => {
                    pageShown = false;
                    syncForeground();
                });
                window.addEventListener('pageshow', () => {
                    pageShown = true;
                    syncForeground();
                });
                syncForeground();

                this.canvas.addEventListener('pointerdown', (e) => {
                    e.preventDefault();
                    if (this.state !== 'PLAYING') return;
                    if (this.pointerActive) return;
                    this.pointerActive = true;
                    this.activePointerId = e.pointerId;
                    this.lastPointerX = e.clientX;
                    this.lastPointerY = e.clientY;
                });

                window.addEventListener('pointermove', (e) => {
                    if (!this.pointerActive || e.pointerId !== this.activePointerId || this.state !== 'PLAYING') return;
                    const dx = e.clientX - this.lastPointerX;
                    const dy = e.clientY - this.lastPointerY;
                    this.lastPointerX = e.clientX;
                    this.lastPointerY = e.clientY;

                    const moveMult = (this.debuffTimer > 0 && this.debuffType === 'slow_ship') ? 0.58 : 1.18;
                    this.player.x = Math.max(22, Math.min(this.width - 22, this.player.x + dx * moveMult));
                    this.player.y = Math.max(82, Math.min(this.height - 30, this.player.y + dy * moveMult));
                    this.player.tilt = Math.max(-0.42, Math.min(0.42, dx * 0.035));
                });

                const endPointer = (e) => {
                    if (this.pointerActive && (e.pointerId === undefined || e.pointerId === this.activePointerId)) {
                        this.pointerActive = false;
                        this.activePointerId = null;
                    }
                };

                window.addEventListener('pointerup', endPointer);
                window.addEventListener('pointercancel', endPointer);

                window.addEventListener('keydown', (e) => {
                    if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) return;
                    this.keys[e.code] = true;
                    if (this.state === 'PLAYING' && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code)) e.preventDefault();
                    if (e.repeat) return;
                    if (e.code === 'Escape' || e.code === 'KeyP') {
                        if (this.state === 'PLAYING') this.pauseGame();
                        else if (this.state === 'PAUSED') this.resumeGame();
                    }
                    if (e.code === 'KeyM') {
                        this.toggleSound();
                    }
                    if ((e.code === 'Enter' || e.code === 'Space') && this.state === 'MENU'
                        && !e.target.closest?.('button, a, [role="button"], #accountLevelsDialog')) {
                        const modeOverlay = document.getElementById('modeSelectOverlay');
                        const anyOverlayOpen = document.querySelector('.overlay:not(.hidden):not(#startOverlay), #accountLevelsDialog[open]');
                        if (modeOverlay && modeOverlay.classList.contains('hidden') && !anyOverlayOpen) {
                            e.preventDefault();
                            modeOverlay.classList.remove('hidden');
                        }
                    }
                    if (e.code === 'KeyR' && (this.state === 'GAMEOVER' || this.state === 'PAUSED')) {
                        this.startGame();
                    }
                });

                window.addEventListener('keyup', (e) => {
                    this.keys[e.code] = false;
                });

                // РџСЂРѕС„РёР»СЊ, С‚РёС‚СѓР»С‹ (РїРѕ РєР»РёРєСѓ РЅР° С‚РёС‚СѓР»), РѕС„РѕСЂРјР»РµРЅРёРµ (РїРѕ РєР»РёРєСѓ РЅР° РєР°СЂР°РЅРґР°С€) Рё РєРѕРЅС‚СЂР°РєС‚С‹
                this.bindClick('btnOpenProfileCard', () => this.openProfileModal(), 'click');
                this.bindClick('btnOpenProfile', () => this.openProfileModal(), 'click');
                this.bindClick('btnOpenAccountProgress', () => this.openAccountLevels());
                this.bindClick('btnCloseAccountLevels', () => this.closeAccountLevels(), 'back');
                this.bindClick('btnAccountTrackPrev', () => this.moveAccountRewardTrack(-1));
                this.bindClick('btnAccountTrackNext', () => this.moveAccountRewardTrack(1));
                document.getElementById('accountTrackJump').addEventListener('change', event => {
                    if (event.target.value) this.jumpAccountReward(Number(event.target.value));
                    event.target.value = '';
                });
                document.getElementById('accountRewardScroll').addEventListener('scroll', () => this.updateAccountTrackButtons(), { passive: true });
                this.bindClick('btnAccountCapsules', () => {
                    this.closeAccountLevels();
                    this.openContractsModal('capsules');
                });
                this.bindClick('profileCardTitle', () => this.openTitlesModal(), 'click');
                this.bindClick('btnCloseTitles', () => {
                    document.getElementById('titlesOverlay').classList.add('hidden');
                    this.renderProfileModal();
                    this.updateAllUI();
                }, 'back');

                this.bindClick('btnEditProfileTheme', () => this.openThemesModal(), 'click');
                this.bindClick('btnCloseThemes', () => {
                    document.getElementById('themesOverlay').classList.add('hidden');
                    this.renderProfileModal();
                    this.updateAllUI();
                }, 'back');

                this.bindClick('btnOpenContractsMenu', () => this.openContractsModal(), 'click');
                this.bindCapsuleControls();
                this.bindClick('btnCloseContracts', () => {
                    document.getElementById('contractsOverlay').classList.add('hidden');
                    this.updateAllUI();
                }, 'back');

                /* РљРѕРЅС‚СЂР°РєС‚С‹ 2.0: РґРµР»РµРіРёСЂРѕРІР°РЅРёРµ С„РёР»СЊС‚СЂРѕРІ, СЃРЅСЏС‚РёСЏ СЃРѕ СЃР»РѕС‚Р° Рё В«Р—РђР‘Р РђРўР¬ Р’РЎРЃВ» */
                const contractsOverlayEl = document.getElementById('contractsOverlay');
                if (contractsOverlayEl) {
                    contractsOverlayEl.addEventListener('click', (event) => {
                        const target = event.target instanceof Element ? event.target : null;
                        if (!target) return;

                        const filterBtn = target.closest('.contract-filter-btn');
                        if (filterBtn) {
                            this.contractFilter = filterBtn.dataset.filter || 'ALL';
                            this.sound.playUiClick();
                            this.renderContractsModal();
                            return;
                        }

                        const unselectBtn = target.closest('[data-unselect]');
                        if (unselectBtn) {
                            const contractId = unselectBtn.getAttribute('data-unselect');
                            this.pass.unselectContract(contractId);
                            this.sound.playUiClick();
                            this.renderContractsModal();
                            this.updateAllUI();
                            this.showToast('РљРѕРЅС‚СЂР°РєС‚ СЃРЅСЏС‚ СЃРѕ СЃР»РѕС‚Р°');
                            return;
                        }

                        const claimAllBtn = target.closest('#btnClaimAllContracts');
                        if (claimAllBtn) {
                            const results = this.pass.claimAllReadyContracts();
                            if (!results.length) {
                                this.sound.playUiClick();
                                this.showToast('РќРµС‚ РіРѕС‚РѕРІС‹С… РЅР°РіСЂР°Рґ вЂ” СЃРЅР°С‡Р°Р»Р° РІС‹РїРѕР»РЅРёС‚Рµ РєРѕРЅС‚СЂР°РєС‚С‹');
                                return;
                            }
                            const total = results.reduce((sum, res) => sum + res.sparks, 0);
                            const rewards = results.filter(res => res.rewardLabel).map(res => res.rewardLabel);
                            this.showToast(rewards.length
                                ? `[[xp:gift]] РџРѕР»СѓС‡РµРЅРѕ ${results.length} РєРѕРЅС‚СЂР°РєС‚(РѕРІ): +${total} [[xp:spark]] Рё ${rewards.join(', ')}!`
                                : `[[xp:gift]] РџРѕР»СѓС‡РµРЅРѕ ${results.length} РєРѕРЅС‚СЂР°РєС‚(РѕРІ): +${total} [[xp:spark]]!`);
                            this.renderContractsModal();
                            this.updateAllUI();
                        }
                    });
                }

                this.bindClick('btnProfileToSettings', () => {
                    document.getElementById('profileOverlay').classList.add('hidden');
                    this.openSettingsModal();
                }, 'click');
                this.bindClick('btnCloseProfile', () => {
                    document.getElementById('profileOverlay').classList.add('hidden');
                    this.updateAllUI();
                }, 'back');

                // РћС‚РґРµР»СЊРЅРѕРµ РѕРєРЅРѕ РќР°СЃС‚СЂРѕРµРє
                this.bindClick('btnOpenSettingsMenu', () => this.openSettingsModal(), 'click');
                this.bindClick('btnOpenSettingsPause', () => this.openSettingsModal(), 'click');
                this.bindClick('btnCloseSettings', () => {
                    document.getElementById('settingsOverlay').classList.add('hidden');
                    this.updateAllUI();
                }, 'back');
                this.bindClick('btnSettingsSound', () => this.toggleSound(), 'none');
                for (const key of Object.keys(AUDIO_VOLUME_DEFAULTS)) {
                    const input = document.getElementById(key);
                    if (!input) continue;
                    const update = () => {
                        this.settings[key] = normalizeSoundVolume(input.valueAsNumber, this.settings[key]);
                        this.sound.setVolumes(this.settings.musicVolume, this.settings.effectsVolume);
                        this.renderAudioVolume(key);
                    };
                    input.addEventListener('input', update);
                    input.addEventListener('change', () => {
                        update();
                        this.saveSettings({ [key]: this.settings[key] });
                    });
                }
                this.bindClick('btnSettingsShake', () => {
                    const nextVal = this.settings.shakeEnabled === false;
                    this.saveSettings({ shakeEnabled: nextVal });
                    this.renderSettingsModal();
                    this.showToast(nextVal ? 'РўСЂСЏСЃРєР° СЌРєСЂР°РЅР° РІРєР»СЋС‡РµРЅР°' : 'РўСЂСЏСЃРєР° СЌРєСЂР°РЅР° РІС‹РєР»СЋС‡РµРЅР°');
                }, 'click');
                this.bindClick('btnSettingsFullscreen', () => this.toggleFullscreen(), 'click');
                this.bindClick('btnPerfNormal', () => {
                    this.saveSettings({ perfMode: 'normal' });
                    this.renderSettingsModal();
                    this.showToast('РћР±С‹С‡РЅС‹Р№ СЂРµР¶РёРј: Р°РІС‚Рѕ РІ Р”СЂР°Р№РІРµ, 60 FPS РІ Р—Р°С‡РёСЃС‚РєРµ');
                }, 'click');
                this.bindClick('btnPerfHigh', () => {
                    this.saveSettings({ perfMode: 'high' });
                    this.renderSettingsModal();
                    this.showToast('Р РµР¶РёРј РїСЂРѕРёР·РІРѕРґРёС‚РµР»СЊРЅРѕСЃС‚Рё: РњРѕС‰РЅС‹Р№ (120 FPS)');
                }, 'click');
                this.bindClick('btnPerfCustom', () => {
                    const currentCustom = Math.max(15, Math.min(240, Math.round(Number(this.settings.customFps) || 90)));
                    this.saveSettings({ perfMode: 'custom', customFps: currentCustom });
                    this.renderSettingsModal();
                    this.showToast(`Р РµР¶РёРј РїСЂРѕРёР·РІРѕРґРёС‚РµР»СЊРЅРѕСЃС‚Рё: РљР°СЃС‚РѕРјРЅС‹Р№ (${currentCustom} FPS)`);
                }, 'click');

                const fpsRangeEl = document.getElementById('customFpsRange');
                const fpsNumEl = document.getElementById('customFpsNumber');
                if (fpsRangeEl) {
                    fpsRangeEl.addEventListener('input', () => {
                        const val = Math.max(15, Math.min(240, Math.round(Number(fpsRangeEl.value) || 60)));
                        if (fpsNumEl) fpsNumEl.value = String(val);
                        this.saveSettings({ perfMode: 'custom', customFps: val });
                        const fpsBadge = document.getElementById('settingsActiveFpsBadge');
                        if (fpsBadge) fpsBadge.textContent = `${val} FPS`;
                    });
                }
                if (fpsNumEl) {
                    fpsNumEl.addEventListener('change', () => {
                        const val = Math.max(15, Math.min(240, Math.round(Number(fpsNumEl.value) || 60)));
                        fpsNumEl.value = String(val);
                        if (fpsRangeEl) fpsRangeEl.value = String(val);
                        this.saveSettings({ perfMode: 'custom', customFps: val });
                        this.renderSettingsModal();
                        this.showToast(`РЈСЃС‚Р°РЅРѕРІР»РµРЅРѕ: ${val} РєР°РґСЂРѕРІ РІ СЃРµРєСѓРЅРґСѓ`);
                    });
                }
                this.bindClick('btnSettingsOpenOnline', () => {
                    document.getElementById('settingsOverlay').classList.add('hidden');
                    this.openOnlineModal();
                    document.getElementById('btnCloseOnline').focus();
                }, 'click');

                // РРєРѕРЅРєР° РѕРіРЅСЏ СЃРµСЂРёРё РІС…РѕРґРѕРІ СЂСЏРґРѕРј СЃ РµР¶РµРґРЅРµРІРЅС‹Рј РїРѕРґР°СЂРєРѕРј
                this.bindClick('menuFireStreakBadge', () => {
                    const info = this.getDailyStreakRewardInfo();
                    this.openDailyBonusModal();
                    this.showToast(`[[xp:fire]] РЎРµСЂРёСЏ РІС…РѕРґРѕРІ: ${info.activeFireStreak} РґРЅ. РїРѕРґСЂСЏРґ!`);
                }, 'click');

                this.bindClick('btnCloudRegister', () => {
                    const loginVal = document.getElementById('authLoginInput').value;
                    const passVal = document.getElementById('authPasswordInput').value;
                    this.cloud.registerWithLogin(
                        loginVal,
                        passVal,
                        this.pass.state,
                        this.pass.getLevelInfo().level,
                        (msg) => this.showToast(msg)
                    );
                }, 'click');

                this.bindClick('btnCloudLogin', () => {
                    const loginVal = document.getElementById('authLoginInput').value;
                    const passVal = document.getElementById('authPasswordInput').value;
                    this.cloud.loginWithLogin(
                        loginVal,
                        passVal,
                        (msg) => {
                            this.showToast(msg);
                            this.renderProfileModal();
                            this.updateAllUI();
                        }
                    );
                }, 'click');

                this.bindClick('btnCloudSyncNow', () => {
                    this.sound.playUiClick();
                    this.cloud.syncAccountNow((msg) => this.showToast(msg));
                });

                this.bindClick('btnCloudLogout', () => {
                    this.cloud.logoutAccount((msg) => {
                        this.showToast(msg);
                        this.renderProfileModal();
                    });
                }, 'back');

                this.bindClick('btnExportSaveCode', () => {
                    const codeStr = this.generateTransferCode();
                    const area = document.getElementById('transferCodeArea');
                    if (area) {
                        area.value = codeStr;
                        area.select();
                    }
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(codeStr).then(() => {
                            this.showToast('РљРѕРґ РїРµСЂРµРЅРѕСЃР° СЃРѕР·РґР°РЅ Рё СЃРєРѕРїРёСЂРѕРІР°РЅ РІ Р±СѓС„РµСЂ!');
                        }).catch(() => {
                            this.showToast('РљРѕРґ РїРµСЂРµРЅРѕСЃР° СЃРѕР·РґР°РЅ вЂ” СЃРєРѕРїРёСЂСѓР№С‚Рµ РµРіРѕ РёР· РїРѕР»СЏ!');
                        });
                    } else {
                        this.showToast('РљРѕРґ РїРµСЂРµРЅРѕСЃР° СЃРѕР·РґР°РЅ вЂ” СЃРєРѕРїРёСЂСѓР№С‚Рµ РµРіРѕ РёР· РїРѕР»СЏ!');
                    }
                }, 'click');

                this.bindClick('btnImportSaveCode', () => {
                    const area = document.getElementById('transferCodeArea');
                    const rawCode = area ? area.value.trim() : '';
                    if (!rawCode) {
                        this.showToast('Р’СЃС‚Р°РІСЊС‚Рµ РєРѕРґ РїРµСЂРµРЅРѕСЃР° РІ РїРѕР»Рµ РІС‹С€Рµ!');
                        return;
                    }
                    const ok = this.applyTransferCode(rawCode);
                    if (ok) {
                        this.sound.playLevelUp();
                        this.syncNicknameInput();
                        this.renderProfileModal();
                        this.updateAllUI();
                        this.showToast('РЎРѕС…СЂР°РЅРµРЅРёРµ СѓСЃРїРµС€РЅРѕ РІРѕСЃСЃС‚Р°РЅРѕРІР»РµРЅРѕ РёР· РєРѕРґР°!');
                    } else {
                        this.sound.playUiBack();
                        this.showToast('РќРµРІРµСЂРЅС‹Р№ РёР»Рё РїРѕРІСЂРµР¶РґС‘РЅРЅС‹Р№ РєРѕРґ РїРµСЂРµРЅРѕСЃР°!');
                    }
                }, 'click');

                this.bindClick('btnTogglePassVis', () => {
                    const pIn = document.getElementById('authPasswordInput');
                    const btn = document.getElementById('btnTogglePassVis');
                    if (!pIn) return;
                    const isHidden = pIn.type === 'password';
                    pIn.type = isHidden ? 'text' : 'password';
                    if (btn) btn.textContent = isHidden ? '[[xp:eye-off]]' : '[[xp:eye]]';
                }, 'click');

                this.bindClick('btnSaveNick', () => this.saveNicknameFromInput(), 'click');

                const nickInput = document.getElementById('nicknameInput');
                if (nickInput) {
                    nickInput.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter') {
                            e.target.blur();
                            this.sound.playUiClick();
                            this.saveNicknameFromInput();
                        }
                    });
                }

                // РњР°РіР°Р·РёРЅ РњР°Р№Р°РјРё (РљРѕСЂР°Р±Р»Рё, РњР°СЃРєРё Р—РІРµСЂРµР№, РќРµРѕРЅРѕРІС‹Рµ РЎР»РµРґС‹)
                this.bindClick('btnOpenHangar', () => this.openHangarModal(), 'click');
                this.bindClick('btnCloseHangar', () => {
                    document.getElementById('hangarOverlay').classList.add('hidden');
                    if (this.state === 'MENU') this.sound.startBgm('MENU');
                    else this.sound.stopBgm();
                    this.updateAllUI();
                }, 'back');
                this.bindClick('shopTabShips', () => {
                    this.activeShopTab = 'SHIPS';
                    this.trailPage = 0;
                    this.renderHangarModal();
                }, 'click');
                this.bindClick('shopTabMasks', () => {
                    this.garageSlot = null;
                    document.getElementById('garageFeedback').textContent = '';
                    this.activeShopTab = 'MASKS';
                    this.trailPage = 0;
                    this.renderHangarModal();
                    document.querySelector('#garageControls button').focus();
                }, 'click');
                this.bindClick('shopTabTrails', () => {
                    this.activeShopTab = 'TRAILS';
                    this.renderHangarModal();
                }, 'click');
                this.bindClick('shopTabThemes', () => {
                    this.activeShopTab = 'THEMES';
                    this.trailPage = 0;
                    this.renderHangarModal();
                }, 'click');
                for (const [buttonId, section] of [['shopStyleColors', 'COLORS'], ['shopStyleFrames', 'FRAMES']]) {
                    this.bindClick(buttonId, () => {
                        if (this.activeShopStyle === section) return;
                        this.activeShopStyle = section;
                        this.renderHangarModal();
                        document.getElementById('hangarShipsList').scrollTop = 0;
                    }, 'click');
                }
                this.bindClick('shopTabBundles', () => {
                    this.activeShopTab = 'BUNDLES';
                    this.trailPage = 0;
                    this.renderHangarModal();
                }, 'click');

                // Р•Р¶РµРґРЅРµРІРЅС‹Р№ РїРѕРґР°СЂРѕРє (РѕС‚РєСЂС‹РІР°РµС‚ РѕРєРЅРѕ 10-РґРЅРµРІРЅРѕР№ СЃРµСЂРёРё РЅР°РіСЂР°Рґ)
                this.bindClick('btnDailyBonus', () => this.openDailyBonusModal(), 'click');
                this.bindClick('btnCloseDailyBonus', () => {
                    document.getElementById('dailyBonusOverlay').classList.add('hidden');
                    this.updateAllUI();
                }, 'back');
                this.bindClick('btnClaimDailyModal', () => this.claimDailyBonus(), 'click');

                // РќРµРѕР¶РёРґР°РЅРЅР°СЏ Р°РЅРёРјР°С†РёСЏ РІС‹РїР°РґРµРЅРёСЏ СЃРµРєСЂРµС‚РЅРѕРіРѕ С‚РёС‚СѓР»Р° В«42 Р‘Р РђРўРЈРҐРђВ» + РїРµСЂРµС…РѕРґ Рє РґРѕСЃСЊРµ С‚РёС‚СѓР»Р°
                this.bindClick('btnEquip42TitleAndResume', () => {
                    this.pass.state.equippedTitle = 'bratukha_42';
                    this.pass.triggerSave(true);
                    this.updateAllUI();
                    this.openTitleInfoAfterDrop('РўРёС‚СѓР» В«[[xp:fire]] 42 Р‘Р РђРўРЈРҐРђВ» РЅР°РґРµС‚!');
                }, 'click');
                this.bindClick('btnResumeAfterDrop', () => {
                    this.openTitleInfoAfterDrop();
                }, 'click');
                this.bindClick('btnCloseTitleInfoAndResume', () => {
                    document.getElementById('titleInfoOverlay').classList.add('hidden');
                    this.resumeAfterTitleDrop();
                }, 'start');

                this.bindClick('hudSparksPill', () => {
                    this.showToast(`Р‘Р°Р»Р°РЅСЃ: ${this.pass.state.sparks} Р–С‘Р»С‚С‹С… РСЃРєСЂ`);
                }, 'click');

                // РўР°Р±Р»РёС†Р° Р»РёРґРµСЂРѕРІ Рё РєР°СЂС‚РѕС‡РєР° РїРёР»РѕС‚Р°
                this.bindClick('btnOpenLeaderboard', () => this.openLeaderboardModal(false), 'click');
                this.bindClick('btnOpenLeaderboardEnd', () => {
                    this.activeLeaderboardMode = this.gameMode;
                    this.openLeaderboardModal(false);
                }, 'click');
                for (const [mode, { tab }] of Object.entries(LEADERBOARD_MODES)) {
                    this.bindClick(tab, () => {
                        this.activeLeaderboardMode = mode;
                        this.openLeaderboardModal(false);
                    }, 'click');
                }
                this.bindClick('btnCloseLeaderboard', () => {
                    document.getElementById('leaderboardOverlay').classList.add('hidden');
                }, 'back');
                this.bindClick('btnClosePilotInspect', () => {
                    document.getElementById('pilotInspectOverlay').classList.add('hidden');
                }, 'back');
                this.bindClick('btnRefreshLeaderboard', () => this.openLeaderboardModal(true), 'click');

                // РџРѕР»РЅС‹Р№ СЌРєСЂР°РЅ
                this.bindClick('btnFullscreenHud', () => this.toggleFullscreen(), 'click');
                this.bindClick('btnFullscreenStart', () => this.toggleFullscreen(), 'click');

                // Р’С‹Р±РѕСЂ СЂРµР¶РёРјР° Рё Р·Р°РїСѓСЃРє РёРіСЂС‹
                this.bindClick('btnPlay', () => {
                    document.getElementById('modeSelectOverlay').classList.remove('hidden');
                }, 'click');
                this.bindClick('btnCloseModeSelect', () => {
                    document.getElementById('modeSelectOverlay').classList.add('hidden');
                }, 'back');
                const modeHelp = document.getElementById('modeHelpDialog');
                const modeGuides = modeHelp.querySelectorAll('.mode-help-copy > section');
                document.querySelectorAll('#modeSelectOverlay [data-mode-guide]').forEach(button => {
                    button.addEventListener('click', () => {
                        const guide = document.getElementById('modeGuide-' + button.dataset.modeGuide);
                        if (!guide || modeHelp.open) return;
                        modeGuides.forEach(section => { section.hidden = section !== guide; });
                        this.sound.init();
                        this.sound.playUiClick();
                        modeHelp.showModal();
                    });
                });
                this.bindClick('btnStartDriveMode', () => {
                    this.gameMode = 'DRIVE';
                    this.saveSettings({ lastMode: 'DRIVE' });
                    document.getElementById('modeSelectOverlay').classList.add('hidden');
                    this.startGame();
                }, 'start');
                this.bindClick('btnStartClearanceMode', () => {
                    this.gameMode = 'CLEARANCE';
                    this.saveSettings({ lastMode: 'CLEARANCE' });
                    document.getElementById('modeSelectOverlay').classList.add('hidden');
                    this.startGame();
                }, 'start');
                this.bindClick('btnStartBossRush', () => {
                    this.gameMode = 'BOSS_RUSH';
                    this.saveSettings({ lastMode: this.gameMode });
                    this.startGame();
                }, 'start');
                this.bindClick('btnRestart', () => this.startGame(), 'start');
                this.bindClick('btnRestartPause', () => this.startGame(), 'start');

                this.bindClick('btnPause', () => {
                    if (this.state === 'PLAYING') this.pauseGame();
                }, 'back');

                this.bindClick('btnResume', () => {
                    if (this.state === 'PAUSED') this.resumeGame();
                }, 'start');

                this.bindClick('btnMenuPause', () => this.returnToMenu(), 'back');
                this.bindClick('btnHomeEnd', () => this.returnToMenu(), 'back');

                // Р—РІСѓРє Рё РјСѓР·С‹РєР°
                this.bindClick('btnSound', () => this.toggleSound(), 'none');

                this.bindClick('btnCloseOnline', () => {
                    document.getElementById('onlineOverlay').classList.add('hidden');
                    document.getElementById('settingsOverlay').classList.remove('hidden');
                    document.getElementById('btnSettingsOpenOnline').focus();
                }, 'back');
                this.bindClick('btnOnlineProbe', () => this.runOnlineProbe(false), 'click');
                this.bindClick('btnOnlinePush', () => this.pushMyRecordToOnline(), 'click');
                this.bindClick('btnOnlineRefreshTop', () => {
                    document.getElementById('onlineOverlay').classList.add('hidden');
                    this.openLeaderboardModal(true);
                }, 'click');

                // Р”РІРѕР№РЅРѕР№ РєР»РёРє (2 РЅР°Р¶Р°С‚РёСЏ) РЅР° РЅР°Р·РІР°РЅРёРµ РёРіСЂС‹ Xpace:
                // - РёР· РѕР±С‹С‡РЅРѕРіРѕ Р°РєРєР°СѓРЅС‚Р° -> РѕС‚РєСЂС‹РІР°РµС‚ РґРµР±Р°Рі-РјРµРЅСЋ Рё РїРµСЂРµРєР»СЋС‡Р°РµС‚ РІ РђРґРјРёРЅ-Р°РєРєР°СѓРЅС‚
                // - РёР· РђРґРјРёРЅ-Р°РєРєР°СѓРЅС‚Р° -> РІРѕР·РІСЂР°С‰Р°РµС‚ РІ РІР°С€ РѕР±С‹С‡РЅС‹Р№ Р°РєРєР°СѓРЅС‚
                const logoTrigger = document.getElementById('hmLogoTrigger');
                if (logoTrigger) {
                    logoTrigger.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.devLogoTaps = (this.devLogoTaps || 0) + 1;
                        clearTimeout(this.devLogoTapTimer);
                        this.devLogoTapTimer = setTimeout(() => { this.devLogoTaps = 0; }, 550);
                        if (this.devLogoTaps >= 2) {
                            this.devLogoTaps = 0;
                            if (this.isAdminSession) {
                                this.exitAdminAccount();
                            } else {
                                this.sound.playLevelUp();
                                this.openDevModal();
                            }
                        }
                    });
                }

                // РўР°РєР¶Рµ РґРІРѕР№РЅРѕР№ РєР»РёРє РїРѕ Р·Р°РіРѕР»РѕРІРєСѓ DEV РљРћРќРЎРћР›Р¬ РІРѕР·РІСЂР°С‰Р°РµС‚ РІ РѕР±С‹С‡РЅС‹Р№ Р°РєРєР°СѓРЅС‚
                const devCardTitle = document.querySelector('#devOverlay .game-title');
                if (devCardTitle) {
                    devCardTitle.style.cursor = 'pointer';
                    devCardTitle.addEventListener('dblclick', (e) => {
                        e.stopPropagation();
                        if (this.isAdminSession) this.exitAdminAccount();
                    });
                }

                window.addEventListener('keydown', (e) => {
                    if (e.code === 'F9' || e.code === 'Backquote') {
                        e.preventDefault();
                        this.closeAccountLevels();
                        this.openDevModal();
                    }
                });

                this.bindClick('btnDevMenuChip', () => this.openDevModal(), 'click');
                this.bindClick('btnDevPause', () => this.openDevModal(), 'click');
                document.getElementById('devFrameSelect')?.addEventListener('change', () => this.renderDevFramePreview());
                this.bindClick('btnCloseDev', () => {
                    document.getElementById('devOverlay').classList.add('hidden');
                    this.updateAllUI();
                }, 'back');

                this.bindClick('btnUnlockDev', () => this.tryUnlockDevConsole(), 'click');
                const devPinInput = document.getElementById('devPinInput');
                if (devPinInput) {
                    devPinInput.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter') {
                            e.target.blur();
                            this.tryUnlockDevConsole();
                        }
                    });
                }

                this.bindClick('btnDevSwitchTestAcc', () => this.activateDevTestAccount(), 'click');
                this.bindClick('btnDevToggleHideTop', () => {
                    if (this.isAdminSession) {
                        this.exitAdminAccount();
                    } else {
                        this.enterAdminAccount();
                        this.renderDevModal();
                    }
                }, 'click');

                this.bindClick('btnDevAdd1k', () => {
                    const granted = this.pass.awardSparks(0, 950);
                    this.pass.triggerSave();
                    this.updateAllUI();
                    this.showToast(`[[xp:tools]] +${granted.toLocaleString('ru-RU')} Р–С‘Р»С‚С‹С… РСЃРєСЂ РЅР°С‡РёСЃР»РµРЅРѕ!`);
                }, 'click');

                this.bindClick('btnDevAdd10k', () => {
                    const granted = this.pass.awardSparks(0, 9500);
                    this.pass.triggerSave();
                    this.updateAllUI();
                    this.showToast(`[[xp:tools]] +${granted.toLocaleString('ru-RU')} Р–С‘Р»С‚С‹С… РСЃРєСЂ РЅР°С‡РёСЃР»РµРЅРѕ!`);
                }, 'click');

                this.bindClick('btnDevZeroSparks', () => {
                    this.pass.state.sparks = 0;
                    this.pass.state.sparkRewardRemainder = INITIAL_SPARK_REWARD_REMAINDER;
                    this.pass.triggerSave();
                    this.updateAllUI();
                    this.showToast('[[xp:tools]] Р‘Р°Р»Р°РЅСЃ РСЃРєСЂ РѕР±РЅСѓР»С‘РЅ (0 [[xp:spark]])');
                }, 'back');

                this.bindClick('btnDevAddLvl', () => {
                    const req = this.pass.getLevelInfo().requiredXp;
                    this.pass.addXp(req);
                    this.updateAllUI();
                    this.showToast(`[[xp:tools]] РЈСЂРѕРІРµРЅСЊ РїР°СЃСЃР° РїРѕРІС‹С€РµРЅ: РЈР . ${this.pass.getLevelInfo().level}!`);
                }, 'click');

                this.bindClick('btnDevAdd500Xp', () => {
                    this.pass.addXp(500);
                    this.updateAllUI();
                    this.showToast('[[xp:tools]] +500 XP РґРѕР±Р°РІР»РµРЅРѕ РІ XPACE РџР°СЃСЃ!');
                }, 'click');

                this.bindClick('btnDevMaxPass', () => {
                    let totalNeeded = 0;
                    for (let l = 1; l < this.pass.maxLevel; l++) {
                        totalNeeded += this.pass.getXpRequiredForLevel(l);
                    }
                    this.pass.state.xp = Math.max(this.pass.state.xp, totalNeeded + 1500);
                    this.pass.triggerSave();
                    this.updateAllUI();
                    this.showToast('[[xp:tools]] РћС‚РєСЂС‹С‚ 30 РЈСЂРѕРІРµРЅСЊ РџР°СЃСЃР° + 1500 Р±РѕРЅСѓСЃРЅС‹С… XP!');
                }, 'click');

                this.bindClick('btnDevResetTimers', () => {
                    this.pass.state.lastDailyClaim = 0;
                    this.pass.state.dailyScoreXpEarned = 0;
                    this.pass.state.quests.forEach(q => { q.cooldownUntil = 0; });
                    this.pass.checkCooldowns();
                    this.pass.triggerSave();
                    this.updateAllUI();
                    this.showToast('[[xp:tools]] Р’СЃРµ С‚Р°Р№РјРµСЂС‹ РєРІРµСЃС‚РѕРІ Рё Р±РѕРЅСѓСЃР° РґРЅСЏ СЃР±СЂРѕС€РµРЅС‹!');
                }, 'click');

                this.bindClick('btnDevUnlockShips', () => {
                    const devShips = SHIP_CATALOG.filter(s => !s.adminOnly && !s.bundleOnly && !s.capsuleOnly).map(s => s.id);
                    this.pass.state.unlockedShips = Array.from(new Set([...(this.pass.state.unlockedShips || []), ...devShips]));
                    this.pass.triggerSave();
                    this.updateAllUI();
                    this.showToast('[[xp:tools]] Р Р°Р·Р±Р»РѕРєРёСЂРѕРІР°РЅС‹ Р’РЎР• РєРѕСЂР°Р±Р»Рё (РєСЂРѕРјРµ СЌРєСЃРєР»СЋР·РёРІРѕРІ Р°РєС†РёР№ Рё РЅР°РіСЂР°Рґ)!')
                }, 'click');

                this.bindClick('btnDevUnlockAllCosmetics', () => {
                    const st = this.pass.state;
                    st.unlockedShips = Array.from(new Set([...(st.unlockedShips || []), ...SHIP_CATALOG.filter(s => !s.adminOnly && !s.bundleOnly && !s.capsuleOnly).map(s => s.id)]));
                    st.unlockedMasks = Array.from(new Set([...(st.unlockedMasks || []), ...MASK_CATALOG.filter(m => !m.accountOnly).map(m => m.id)]));
                    st.unlockedTrails = Array.from(new Set([...(st.unlockedTrails || []), ...TRAIL_CATALOG.filter(t => !t.capsuleOnly).map(t => t.id)]));
                    st.unlockedThemes = Array.from(new Set([...(st.unlockedThemes || []), ...PROFILE_THEMES.filter(th => !th.bundleOnly && !th.retired && !th.capsuleOnly).map(th => th.id)]));
                    st.unlockedTitles = Array.from(new Set([...(st.unlockedTitles || []), ...PLAYER_TITLES.filter(ti => !ti.bundleOnly).map(ti => ti.id)]));
                    this.pass.triggerSave();
                    this.updateAllUI();
                    this.showToast('[[xp:tools]] РћС‚РєСЂС‹С‚С‹ Р’РЎР• РєРѕСЂР°Р±Р»Рё, РјРѕРґСѓР»Рё, СЃР»РµРґС‹, СЃС‚РёР»Рё Рё С‚РёС‚СѓР»С‹!');
                }, 'click');

                this.bindClick('btnDevWipeProfile', () => {
                    if (!this._confirmWipe) {
                        this._confirmWipe = true;
                        this.showToast('РќР°Р¶РјРёС‚Рµ РµС‰С‘ СЂР°Р· РґР»СЏ РїРѕР»РЅРѕРіРѕ СЃР±СЂРѕСЃР° РїСЂРѕРіСЂРµСЃСЃР°!');
                        setTimeout(() => { this._confirmWipe = false; }, 3500);
                        return;
                    }
                    this._confirmWipe = false;
                    const keepTester = Boolean(this.pass.state.isDevTester);
                    this.pass.replaceStateFromAccount({
                        nickname: keepTester ? 'DEV_Tester' : '',
                        isDevTester: keepTester
                    });
                    this.pass.triggerSave();
                    this.syncNicknameInput();
                    this.updateAllUI();
                    this.showToast('[[xp:tools]] РџСЂРѕРіСЂРµСЃСЃ СЃР±СЂРѕС€РµРЅ РґРѕ СЃРѕСЃС‚РѕСЏРЅРёСЏ РЅРѕРІРѕРіРѕ РёРіСЂРѕРєР°!');
                }, 'back');

                this.bindClick('btnDevGodMode', () => {
                    this.devGodMode = !this.devGodMode;
                    this.renderDevModal();
                    this.showToast(this.devGodMode ? '[[xp:bolt]] Р‘РµСЃСЃРјРµСЂС‚РёРµ Р’РљР›Р®Р§Р•РќРћ!' : 'Р‘РµСЃСЃРјРµСЂС‚РёРµ РІС‹РєР»СЋС‡РµРЅРѕ');
                }, 'click');

                this.bindClick('btnDevOverdrive', () => {
                    if (this.state !== 'PLAYING' && this.state !== 'PAUSED') {
                        this.showToast('РЎРЅР°С‡Р°Р»Р° РЅР°С‡РЅРёС‚Рµ Р·Р°Р±РµРі!');
                        return;
                    }
                    if (!this.runSuper) {
                        this.showToast('РЎРЅР°С‡Р°Р»Р° СѓСЃС‚Р°РЅРѕРІРёС‚Рµ СЃСѓРїРµСЂ РІ Р°РЅРіР°СЂРµ');
                        return;
                    }
                    if (!this.canUseRunSuper()) {
                        this.showToast('Р­С‚РѕС‚ СЃСѓРїРµСЂ РЅРµРґРѕСЃС‚СѓРїРµРЅ РІ С‚РµРєСѓС‰РµРј СЂРµР¶РёРјРµ');
                        return;
                    }
                    this.addOverdriveCharge(Infinity);
                    document.getElementById('devOverlay').classList.add('hidden');
                    if (this.state === 'PAUSED') this.resumeGame();
                }, 'click');

                this.bindClick('btnDevShield', () => {
                    if (this.state !== 'PLAYING' && this.state !== 'PAUSED') {
                        this.showToast('РЎРЅР°С‡Р°Р»Р° РЅР°С‡РЅРёС‚Рµ Р·Р°Р±РµРі!');
                        return;
                    }
                    this.player.shield = true;
                    document.getElementById('shieldIndicator').classList.add('active');
                    this.sound.playShield();
                    this.showToast('[[xp:shield]] Р­РЅРµСЂРіРѕ-С‰РёС‚ РІС‹РґР°РЅ!');
                }, 'click');

                this.bindClick('btnDevSuperWeapons', () => {
                    if (this.state !== 'PLAYING' && this.state !== 'PAUSED') {
                        this.showToast('РЎРЅР°С‡Р°Р»Р° РЅР°С‡РЅРёС‚Рµ Р·Р°Р±РµРі!');
                        return;
                    }
                    this.weaponBuffType = 'spread';
                    this.weaponBuffTimer = 15.0;
                    this.doubleScoreTimer = 15.0;
                    this.updateHud();
                    this.showToast('[[xp:blaster]] РўСЂРѕР№РЅРѕР№ Р»СѓС‡ + РћС‡РєРё x2 РЅР° 15 СЃРµРє!');
                }, 'click');

                this.bindClick('btnDevTest42Drop', () => {
                    document.getElementById('devOverlay').classList.add('hidden');
                    this.triggerTitle42Drop(true);
                }, 'click');

                this.bindClick('btnDevHideLbPlayer', () => {
                    const inp = document.getElementById('devLbCleanInput');
                    const raw = inp ? String(inp.value || '').trim() : '';
                    if (!raw) {
                        this.showToast('Р’РІРµРґРёС‚Рµ РЅРёРєРЅРµР№Рј РёР»Рё UID Р°РєРєР°СѓРЅС‚Р°!');
                        return;
                    }
                    const rules = this.online.getHiddenLeaderboardRules();
                    if (raw.startsWith('pilot-') || raw.startsWith('acc:') || raw.length > 18) {
                        if (!rules.uids.includes(raw)) rules.uids.push(raw);
                    } else {
                        if (!rules.nicks.includes(raw)) rules.nicks.push(raw);
                    }
                    this.online.saveHiddenLeaderboardRules(rules);
                    if (inp) inp.value = '';
                    this.showToast(`[[xp:trash]] РђРєРєР°СѓРЅС‚ В«${raw}В» СѓР±СЂР°РЅ РёР· РўРѕРї-20!`);
                }, 'click');

                this.bindClick('btnDevHideGuests', () => {
                    const rules = this.online.getHiddenLeaderboardRules();
                    rules.hideGuests = true;
                    this.online.saveHiddenLeaderboardRules(rules);
                    this.showToast('[[xp:broom]] Р’СЃРµ СЃС‚Р°СЂС‹Рµ РіРѕСЃС‚РµРІС‹Рµ РїСЂРѕС„РёР»Рё СЃРєСЂС‹С‚С‹ РёР· РўРѕРї-20!');
                }, 'click');

                this.bindClick('btnDevRestoreLb', () => {
                    this.online.saveHiddenLeaderboardRules({ nicks: [], uids: [], hideGuests: false });
                    this.showToast('в†є РЎРїРёСЃРѕРє СЃРєСЂС‹С‚С‹С… РёРіСЂРѕРєРѕРІ РѕС‡РёС‰РµРЅ!');
                }, 'click');

                this.bindClick('btnDevNextDailyDay', () => {
                    const yest = this.getLocalDayKey(new Date(Date.now() - 24 * 60 * 60 * 1000));
                    this.pass.state.lastDailyClaimDate = yest;
                    this.pass.state.lastDailyClaim = Date.now() - 25 * 60 * 60 * 1000;
                    this.pass.triggerSave();
                    this.updateAllUI();
                    this.showToast('[[xp:calendar]] РЎРґРІРёРЅСѓС‚Рѕ РЅР° СЃР»РµРґСѓСЋС‰РёР№ РґРµРЅСЊ! РћС‚РєСЂРѕР№С‚Рµ В«Р‘РћРќРЈРЎ Р”РќРЇВ».');
                }, 'click');

                // РќР•РћРќ РџРђРЎРЎ
                this.bindClick('btnOpenPassStart', () => this.openPassModal(), 'click');
                this.bindClick('btnOpenPassEnd', () => this.openPassModal(), 'click');
                this.bindClick('btnClosePass', () => {
                    document.getElementById('passOverlay').classList.add('hidden');
                    this.updateAllUI();
                }, 'back');

                this.bindClick('tabBtnTrack', () => {
                    this.activePassTab = 'TRACK';
                    this.renderPassModal(true);
                }, 'click');

                this.bindClick('tabBtnQuests', () => {
                    this.activePassTab = 'QUESTS';
                    this.renderPassModal(false);
                }, 'click');
            }
        });

