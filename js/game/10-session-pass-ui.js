        // Game session, HUD and Neon Pass UI
        // Extracted from Xpace 1.9.5 Ascension.html; loaded as a classic script.
        function setHudText(node, value) {
            const text = String(value);
            if (node.textContent !== text) node.textContent = text;
        }

        const EXPEDITION_REFIT_BUFFS = {
            Power: ['target', 'Пушка · +1 к урону'],
            Cooling: ['snowflake', 'Охлаждение · +15% к темпу стрельбы'],
            Shield: ['shield', 'Защита · щит на один удар'],
            Magnet: ['magnet', 'Магнит · притяжение монет и искр на 18 секунд'],
            Chrono: ['hourglass', 'Хроно · замедление угроз на 8 секунд'],
            Reactor: ['bolt', 'Реактор · ускорить заряд супера на 10%'],
            Double: ['multiplier', 'Множитель · двойные очки на 12 секунд'],
            ComboStabilizer: ['multiplier', 'Стабилизатор · комбо держится на 1,5 с дольше до конца вылета'],
            ExtendedOverdrive: ['bolt', 'Удлинитель · форсаж длится на 2 с дольше до конца вылета']
        };
        const EXPEDITION_REFIT_PENALTIES = {
            EnergyLeak: { name: 'Утечка энергии', label: 'Утечка энергии · скорость заряда супера −30%' },
            ComboJam: { name: 'Сбой комбо', label: 'Сбой комбо · длительность комбо −30%' },
            ThreatRush: { name: 'Натиск угроз', label: 'Натиск угроз · скорость угроз +15%' }
        };

        defineNeonDriftGameMethods({

            clearActiveBuffIndicators() {
                document.getElementById('shieldIndicator').classList.remove('active');
                document.getElementById('overdriveIndicator').classList.remove('active');
                const edgeFx = document.getElementById('overdriveEdgeFx');
                if (edgeFx) edgeFx.classList.remove('active');
                document.getElementById('magnetIndicator').classList.remove('active');
                document.getElementById('slowmoIndicator').classList.remove('active');
                document.getElementById('weaponBuffIndicator').classList.remove('active');
                document.getElementById('debuffIndicator').classList.remove('active');
                const doubleInd = document.getElementById('doubleIndicator');
                if (doubleInd) doubleInd.classList.remove('active');
            },

            returnToMenu() {
                this.closeAccountLevels();
                this.resetBlackbox();
                this.resetBossRush();
                this.expedition = null;
                document.getElementById('expeditionHud').classList.add('hidden');
                document.getElementById('expeditionRefit').classList.add('hidden');
                this.keys={};this._requiemMorph=0;this.lastPlayerShotAt=-100;
                this.player.trail=[];this.particles=[];this._trailAcc=0;
                this.state = 'MENU';
                this.pointerActive = false;
                this.activePointerId = null;
                this.sound.stopBgm();

                this.obstacles = [];
                this.blueSparks = [];
                this.rareCoins = [];
                this.winterSnowflakePickup = null;
                this.powerups = [];
                this.empWaves = [];
                this.bullets = [];
                this.rocks = [];
                this.dropCapsules = [];
                this.floatingTexts = [];
                this.overdriveActive = false;
                this.overdriveCharge = 0;
                this.superEffectTimer = 0;
                this.magnetTimer = 0;
                this.slowmoTimer = 0;
                this.weaponBuffTimer = 0;
                this.debuffTimer = 0;
                this.doubleScoreTimer = 0;
                this.driveBoss = null;
                this.bossProjectiles = [];
                this.purpleSparks = [];
                this.purpleSparkTimer = 0;
                this.homingBossShots = [];
                this.enemyUfos = [];
                this.enemyBullets = [];
                this.clearanceBoss = null;
                this.clearanceBossBullets = [];
                this.clearanceBossTier = 0;
                this.nextClearanceBossScore = CLEARANCE_BOSS_FIRST_SCORE;
                this.nextDriveBossScore = DRIVE_BOSS_SCORE_STEP;
                this.driveBossTier = 0;
                this.nextScoreBossTime = 0;

                this.player.x = this.width * 0.5;
                this.player.y = this.height * 0.78;
                this.player.tilt = 0;
                this.player.rudderSteering = 0;
                this.player.shield = false;

                document.getElementById('pauseOverlay').classList.add('hidden');
                document.getElementById('gameOverOverlay').classList.add('hidden');
                document.getElementById('passOverlay').classList.add('hidden');
                document.getElementById('leaderboardOverlay').classList.add('hidden');
                document.getElementById('profileOverlay').classList.add('hidden');
                document.getElementById('hangarOverlay').classList.add('hidden');
                document.getElementById('onlineOverlay').classList.add('hidden');
                this.clearActiveBuffIndicators();
                document.getElementById('startOverlay').classList.remove('hidden');
                this.updateAllUI();
                // Музыка главного меню
                this.sound.startBgm('MENU');
            },

            startGame() {
                this.closeAccountLevels();
                this.sound.stopBgm();
                this.keys={};this.pointerActive=false;this.activePointerId=null;
                this._requiemMorph=0;this.lastPlayerShotAt=-100;
                this._trailAcc=0;this.trailSeq=0;
                this.lastFrameTime=performance.now();
                document.querySelectorAll('.overlay').forEach(el=>el.classList.add('hidden'));
                this.state = 'PLAYING';
                this.score = 0;
                this.combo = 1;
                this.comboTimer = 0;
                this.overdriveCharge = 0;
                this.overdriveActive = false;
                this.overdriveTimer = 0;
                this.overdriveDuration = BASE_OVERDRIVE_DURATION;
                const loadout = this.pass.state;
                this.runSuper = slotOpen(loadout, 2) ? SUPER_BY_ID.get(loadout.equippedSuper) : null;
                this.superEffectTimer = 0;
                document.getElementById('hudSuperName').textContent = this.runSuper?.name || '';
                this.magnetTimer = 0;
                this.slowmoTimer = 0;
                this.doubleScoreTimer = 0;
                this.comboMilestones = new Set();
                this.shakeMag = 0;
                this.shakeTime = 0;

                const runPerk = this.getActiveShipPerk();
                this.comboDuration = this.maxComboDuration + runPerk.combo;

                this.runBlueSparks = 0;
                this.runRareCoins = 0;
                this.runSparks = 0;
                this.runNearMisses = 0;
                this.runLaserVolleys = 0;
                this.rescueBeaconUsed = false;
                this.nextDebuffFilterAt = 0;
                this.runTime = 0;
                this.nextWinterSnowflakeAt = WINTER_PASS.firstPickupAt;
                this.resetBlackbox(this.gameMode === 'BLACKBOX');
                this.resetBossRush(this.gameMode === 'BOSS_RUSH');
                this.runAccountState = this.pass.state;
                this.driveSceneryDistance = 0;
                this.difficulty = 1;

                this.player.x = this.width * 0.5;
                this.player.y = this.height * 0.78;
                this.player.tilt = 0;
                this.player.rudderSteering = 0;
                this.player.shield = runPerk.shield;
                this.player.trail = [];

                this.obstacles = [];
                this.blueSparks = [];
                this.rareCoins = [];
                this.winterSnowflakePickup = null;
                this.powerups = [];
                this.empWaves = [];
                this.bullets = [];
                this.rocks = [];
                this.dropCapsules = [];
                this.particles = [];
                this.floatingTexts = [];

                this.weaponBuffType = null;
                this.weaponBuffTimer = 0;
                this.debuffType = null;
                this.debuffTimer = 0;
                this.shootCooldown = 0.1;
                this.rockSpawnTimer = 0.4;
                this.nextClearanceBossScore = CLEARANCE_BOSS_FIRST_SCORE;
                this.clearanceBoss = null;
                this.clearanceBossBullets = [];
                this.clearanceBossTier = 0;
                this.runRocksDestroyed = 0;
                this.expedition = this.gameMode === 'EXPEDITION' ? {
                    completed: 0, bosses: 0, supplies: 0, cores: 0, overdrives: 0,
                    power: 0, cooling: 0, reactor: 0, comboExtensions: 0, overdriveExtensions: 0,
                    refitPenalty: null, lastRefitWasPenalty: false, style: 'DRIVE', bags: {}
                } : null;
                document.getElementById('expeditionHud').classList.toggle('hidden', !this.expedition);
                if (this.expedition) {
                    this.chooseExpeditionMission();
                    this.updateExpedition();
                }
                this.driveBoss = null;
                this.bossProjectiles = [];
                this.purpleSparks = [];
                this.purpleSparkTimer = 0;
                this.homingBossShots = [];
                this.enemyUfos = [];
                this.enemyBullets = [];
                this.ufoSpawnTimer = 11.0;
                this.nextDriveBossScore = DRIVE_BOSS_SCORE_STEP;
                this.driveBossTier = 0;
                this.nextScoreBossTime = 0;

                this.spawnTimer = 0.5;
                this.collectibleTimer = 0.45;
                this.powerupTimer = this.expedition?.mission.key === 'supplies' ? 2 : 5;

                document.getElementById('startOverlay').classList.add('hidden');
                document.getElementById('modeSelectOverlay').classList.add('hidden');
                document.getElementById('pauseOverlay').classList.add('hidden');
                document.getElementById('gameOverOverlay').classList.add('hidden');
                document.getElementById('passOverlay').classList.add('hidden');
                document.getElementById('leaderboardOverlay').classList.add('hidden');
                document.getElementById('profileOverlay').classList.add('hidden');
                document.getElementById('hangarOverlay').classList.add('hidden');
                document.getElementById('onlineOverlay').classList.add('hidden');
                this.clearActiveBuffIndicators();
                document.getElementById('shieldIndicator').classList.toggle('active', this.player.shield);
                this.updateHud();
                this.sound.startBgm(this.gameMode, this.overdriveActive);
            },

            flightMode() {
                if (this.gameMode === 'BOSS_RUSH') return 'CLEARANCE';
                return this.gameMode === 'BLACKBOX' ? 'DRIVE' : (this.expedition?.style || this.gameMode);
            },

            canUseRunSuper(style = this.flightMode()) {
                return Boolean(this.runSuper && (!this.runSuper.mode || this.runSuper.mode === style));
            },

            hasTimedSuper(id) {
                return this.superEffectTimer > 0 && this.runSuper?.id === id;
            },

            awardRunScore(basePoints, pickupBoost = false, round = false) {
                const multiplier = this.hasTimedSuper('score_rush') ? 5 : (pickupBoost && this.doubleScoreTimer > 0 ? 2 : 1);
                const modeMultiplier = this.gameMode === 'DRIVE' ? DRIVE_SCORE_MULTIPLIER : 1;
                const points = basePoints * multiplier * modeMultiplier;
                const awarded = round ? Math.round(points) : points;
                this.score += awarded;
                return awarded;
            },

            recordExpeditionProgress(type, value = 1, singleRun = false) {
                this.pass.recordActiveContractProgress(type, value, singleRun);
                this.pass.recordProgress(type, value, this.gameMode);
            },

            chooseExpeditionMission() {
                const run = this.expedition;
                const sector = run.completed;
                const style = sector % 2 ? 'CLEARANCE' : 'DRIVE';
                const tier = Math.min(8, Math.floor(sector / 4));
                const missions = {
                    time: ['Продержись в полёте', 'runTime', 18 + tier * 2, ' с'],
                    sparks: ['Собери синие искры', 'runBlueSparks', 5 + tier, ''],
                    coins: ['Подбери золотые монеты', 'runRareCoins', 2 + Math.floor(tier / 3), ''],
                    score: ['Набери очки', 'score', 500 + tier * 125, ''],
                    drift: ['Выполни опасные обгоны', 'runNearMisses', 2 + Math.floor(tier / 2), ''],
                    rocks: ['Разрушь астероиды', 'runRocksDestroyed', 4 + tier, ''],
                    supplies: ['Собери припасы', 'supplies', tier < 5 ? 1 : 2, ''],
                    overdrive: ['Активируй супер', 'overdrives', 1, ''],
                    cores: ['Взорви детонирующие ядра', 'cores', tier < 4 ? 1 : 2, ''],
                    boss: ['Победи босса', 'bosses', 1, '']
                };
                let key = 'boss';
                if (sector % 4 !== 3) {
                    let bag = run.bags[style];
                    if (!bag?.length) {
                        bag = ['time', 'sparks', 'coins', 'score', 'supplies'];
                        if (style === 'DRIVE') {
                            bag.push('drift');
                        } else {
                            bag.push('rocks', 'cores');
                        }
                        if (tier > 0 && this.canUseRunSuper(style)) bag.push('overdrive');
                        run.bags[style] = bag;
                    }
                    const alternatives = bag.filter(id => id !== run.mission?.key);
                    const pool = alternatives.length ? alternatives : bag;
                    key = pool[Math.floor(Math.random() * pool.length)];
                    bag.splice(bag.indexOf(key), 1);
                }
                const [label, stat, target, unit] = missions[key];
                run.mission = { key, label, stat, target, unit, style, start: run[stat] ?? this[stat] };
            },

            offerExpeditionUpgrades() {
                const run = this.expedition;
                const isPenalty = run.completed > 1 && !run.lastRefitWasPenalty && Math.random() < 0.28;
                run.lastRefitWasPenalty = isPenalty;
                const available = {
                    Power: run.power < 6, Cooling: run.cooling < 6, Shield: !this.player.shield,
                    Magnet: true, Chrono: true, Reactor: this.runSuper && run.reactor < 5, Double: true,
                    ComboStabilizer: run.comboExtensions < 3, ExtendedOverdrive: this.runSuper?.id === 'drive' && run.overdriveExtensions < 2
                };
                const pool = isPenalty ? Object.keys(EXPEDITION_REFIT_PENALTIES).filter(id => this.canUseRunSuper(run.mission.style) || id !== 'EnergyLeak') : Object.keys(available).filter(key => available[key]);
                const missionUpgrades = {
                    time: ['Shield', 'Chrono'],
                    sparks: ['Magnet'],
                    coins: ['Magnet'],
                    score: ['Double'],
                    drift: ['Chrono'],
                    supplies: ['Shield', 'Chrono'],
                    overdrive: ['Reactor', 'Magnet'],
                    rocks: ['Power', 'Cooling', 'Shield'],
                    cores: ['Cooling', 'Power', 'Shield'],
                    boss: ['Power', 'Cooling', 'Shield']
                };
                const recommended = isPenalty ? null : missionUpgrades[run.mission.key].find(key => available[key]) || 'Chrono';
                run.offers = [];
                if (recommended) {
                    run.offers.push(recommended);
                    pool.splice(pool.indexOf(recommended), 1);
                }
                const offerCount = !isPenalty && this.getActiveShipPerk().extraRefit ? 3 : 2;
                while (run.offers.length < offerCount) {
                    run.offers.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
                }
                const exit = document.getElementById('expeditionExit');
                const card = exit.parentElement;
                card.querySelectorAll('.expedition-upgrade').forEach(button => button.remove());
                const hint = document.getElementById('expeditionRefitHint')
                    || document.getElementById('expeditionNext').nextElementSibling;
                hint.textContent = isPenalty ? 'Выбери один штраф на следующий сектор' : 'Выбери одно улучшение';
                hint.classList.toggle('expedition-penalty-text', isPenalty);

                for (const key of run.offers) {
                    const [icon, label] = isPenalty ? ['warning', EXPEDITION_REFIT_PENALTIES[key].label] : EXPEDITION_REFIT_BUFFS[key];
                    const button = document.createElement('button');
                    button.id = 'expedition' + key;
                    button.type = 'button';
                    button.className = isPenalty
                        ? 'btn-secondary expedition-upgrade expedition-penalty-option'
                        : 'btn-secondary expedition-upgrade';

                    const text = document.createElement('span');
                    text.textContent = label;
                    button.append(document.createTextNode(`[[xp:${icon}]]`), text);
                    if (key === recommended) {
                        const note = document.createElement('span');
                        note.className = 'expedition-recommendation';
                        note.textContent = 'Рекомендуется';
                        button.appendChild(note);
                    }
                    card.insertBefore(button, exit);
                    this.bindClick(button.id, () => this.resumeExpedition(key));
                }
            },

            updateExpedition() {
                if (this.state !== 'PLAYING') return;
                const run = this.expedition;
                const mission = run.mission;
                const value = run[mission.stat] ?? this[mission.stat];
                const progress = Math.max(0, Math.min(mission.target, Math.floor(value - mission.start)));
                if (mission.progress !== progress) {
                    if (mission.progress === undefined) {
                        const isBoss = mission.key === 'boss';
                        document.getElementById('expeditionHud').dataset.style = isBoss ? 'BOSS' : run.style;
                        const label = isBoss ? 'Босс' : run.style === 'DRIVE' ? 'Драйв' : 'Зачистка';
                        document.getElementById('expeditionSector').textContent = `Сектор ${run.completed + 1} / ${label}`;
                        document.getElementById('expeditionGoal').textContent = mission.label;
                        const penalty = document.getElementById('expeditionPenalty');
                        if (penalty) {
                            const effect = EXPEDITION_REFIT_PENALTIES[run.refitPenalty];
                            penalty.textContent = effect ? '[[xp:warning]] ' + effect.name : '';
                            penalty.classList.toggle('hidden', !effect);
                        }
                    }
                    mission.progress = progress;
                    document.getElementById('expeditionCount').textContent = progress + '/' + mission.target + mission.unit;
                    document.getElementById('expeditionBar').style.transform = 'scaleX(' + progress / mission.target + ')';
                }
                if (progress < mission.target) return;
                run.completed++;
                this.state = 'REFIT';
                this.shakeTime = 0;
                this.shakeMag = 0;
                run.refitPenalty = null;
                document.getElementById('expeditionPenalty')?.classList.add('hidden');
                this.pass.state.bestExpeditionSectors = Math.max(this.pass.state.bestExpeditionSectors || 0, run.completed);
                this.recordExpeditionProgress('expedition_sectors');
                this.recordExpeditionProgress('expedition_depth', run.completed, true);
                this.pass.triggerSave(true);
                this.keys = {};
                this.pointerActive = false;
                this.activePointerId = null;
                this.sound.pauseBgm();
                this.sound.playLevelUp();
                this.chooseExpeditionMission();
                const next = run.mission;
                document.getElementById('expeditionHeading').textContent = `Сектор ${run.completed} пройден`;
                document.getElementById('expeditionNext').textContent = next.key === 'boss'
                    ? 'Следом · Сектор босса'
                    : `Следом · ${next.style === 'CLEARANCE' ? 'Зачистка' : 'Драйв'} · ${next.label} · ${next.target}${next.unit}`;
                this.offerExpeditionUpgrades();
                document.getElementById('expeditionRefit').classList.remove('hidden');
                document.getElementById('expedition' + run.offers[0]).focus();
            },

            resumeExpedition(upgrade) {
                if (this.state !== 'REFIT' || !this.expedition.offers.includes(upgrade)) return;
                const run = this.expedition;
                run.style = run.mission.style;
                if (!this.canUseRunSuper()) this.superEffectTimer = 0;
                run.refitPenalty = EXPEDITION_REFIT_PENALTIES[upgrade] ? upgrade : null;
                for (const objects of [this.obstacles, this.rocks, this.enemyUfos, this.enemyBullets,
                    this.bullets, this.clearanceBossBullets, this.dropCapsules, this.blueSparks,
                    this.rareCoins, this.powerups]) objects.length = 0;
                this.winterSnowflakePickup = null;
                this.spawnTimer = 1;
                this.rockSpawnTimer = 1;
                this.ufoSpawnTimer = 10;
                this.collectibleTimer = 0.6;
                if (run.mission.key === 'supplies') this.powerupTimer = 2;
                if (upgrade === 'Double') this.doubleScoreTimer += 12;
                if (upgrade === 'Magnet') this.magnetTimer += 18;
                if (upgrade === 'Chrono') this.slowmoTimer += 8;
                if (upgrade === 'Reactor') run.reactor = Math.min(5, run.reactor + 1);
                if (upgrade === 'Power') this.expedition.power++;
                if (upgrade === 'Cooling') this.expedition.cooling++;
                if (upgrade === 'ComboStabilizer') {
                    run.comboExtensions++;
                    this.comboDuration += 1.5;
                }
                if (upgrade === 'ExtendedOverdrive') {
                    run.overdriveExtensions++;
                    this.overdriveDuration += 2;
                    if (this.overdriveActive) this.overdriveTimer += 2;
                }
                if (upgrade === 'Shield') {
                    this.player.shield = true;
                    document.getElementById('shieldIndicator').classList.add('active');
                }
                document.getElementById('expeditionRefit').classList.add('hidden');
                this.keys = {};
                this.state = 'PLAYING';
                this.lastFrameTime = performance.now();
                this.recordExpeditionProgress('expedition_refits');
                this.updateExpedition();
                this.difficulty = this.getRunDifficulty();
                if (run.mission.key === 'boss') this.spawnClearanceBoss();
                this.sound.startBgm(this.gameMode, this.overdriveActive);
            },

            pauseGame() {
                if(this.state !== 'PLAYING')return;
                this.keys={};
                this.state = 'PAUSED';
                this.pointerActive = false;
                this.activePointerId = null;
                this.sound.pauseBgm();
                this.updatePauseStats();
                document.getElementById('pauseOverlay').classList.remove('hidden');
            },

            resumeGame() {
                if(this.state !== 'PAUSED')return;
                if(document.querySelector('.overlay:not(.hidden):not(#pauseOverlay):not(#startOverlay)'))return;
                this.keys={};
                this.state = 'PLAYING';
                this.lastFrameTime = performance.now();
                document.getElementById('pauseOverlay').classList.add('hidden');
                this.sound.startBgm(this.gameMode, this.overdriveActive);
            },

            addOverdriveCharge(amount) {
                if (!this.canUseRunSuper() || this.overdriveActive || this.superEffectTimer > 0) return;
                const boost = this.getActiveShipPerk().overdrive;
                const penalty = this.expedition?.refitPenalty === 'EnergyLeak' ? 0.7 : 1;
                this.overdriveCharge = Math.min(100, this.overdriveCharge + amount / 1.5 * boost * penalty * (1 + (this.expedition?.reactor || 0) * 0.1));
                if (this.overdriveCharge >= 100) {
                    this.overdriveCharge = 0;
                    if (this.runSuper.id === 'emp') {
                        this.clearanceBossBullets.length = 0;
                        this.triggerEmpShockwave(true);
                    } else if (this.runSuper.id === 'chrono') {
                        this.superEffectTimer = this.runSuper.duration;
                        this.slowmoTimer = Math.max(this.runSuper.duration, this.slowmoTimer);
                        this.player.shield = true;
                        document.getElementById('shieldIndicator').classList.add('active');
                        this.sound.playOverdriveStart();
                        this.spawnExplosion(this.player.x, this.player.y, '#8ed8ff', 20);
                        this.addFloatingText(this.player.x, this.player.y - 24, this.runSuper.name, '#8ed8ff');
                    } else if (this.runSuper.id === 'drive') {
                        const ship = this.getActiveShipConfig();
                        this.overdriveActive = true;
                        this.overdriveTimer = this.overdriveDuration;
                        document.getElementById('overdriveIndicator').classList.add('active');
                        document.getElementById('overdriveEdgeFx').classList.add('active');
                        this.sound.playOverdriveStart(ship.id);
                        this.sound.startBgm(this.gameMode, true);
                        this.spawnExplosion(this.player.x, this.player.y, ship.superFormColor || '#ffd60a', 24);
                        this.addFloatingText(this.player.x, this.player.y - 24, '« ДРАЙВ ×2 »', '#ffd60a');
                    } else {
                        this.superEffectTimer = this.runSuper.duration;
                        this.sound.playOverdriveStart();
                        this.spawnExplosion(this.player.x, this.player.y, this.runSuper.color, 20);
                        this.addFloatingText(this.player.x, this.player.y - 24, this.runSuper.name, this.runSuper.color);
                    }
                    this.pass.recordProgress('overdrives', 1, false);
                    if (this.expedition) {
                        this.expedition.overdrives++;
                        this.recordExpeditionProgress('expedition_overdrives');
                    }
                }
            },

            awardRunAccountXp(finalScore) {
                const state = this.pass.state;
                const previous = getAccountLevelInfo(state);
                if (this.isAdminSession || this.runAccountState !== state) {
                    return { ...previous, gained: 0, leveledUp: false };
                }

                const accountXpByDevice = mergeAccountExperience(state, this.cloud.loadLocal());
                const { totalXp } = getAccountLevelInfo({ accountXpByDevice });
                const gained = Math.min(ACCOUNT_XP_CAP - totalXp,
                    accountXpForRun(this.runTime, finalScore, this.expedition?.completed || 0));
                if (gained > 0) {
                    const device = this.cloud.fallbackUid;
                    accountXpByDevice[device] = (accountXpByDevice[device] || 0) + gained;
                }
                Object.assign(state, applyAccountLevelRewards({ ...state, accountXpByDevice }));
                const current = getAccountLevelInfo(state);
                return { ...current, gained, leveledUp: current.level > previous.level };
            },

            gameOver() {
                if (this.state === 'GAMEOVER') return;
                const extraction = this.blackbox?.extracted ? this.blackboxPayout() : null;
                const blackboxDialog = document.getElementById('blackboxCheckpoint');
                if (blackboxDialog.open) blackboxDialog.close();
                document.getElementById('blackboxHud').hidden = true;
                document.getElementById('expeditionHud').classList.add('hidden');
                document.getElementById('expeditionRefit').classList.add('hidden');
                this.state = 'GAMEOVER';
                this.pointerActive = false;
                this.activePointerId = null;
                this.overdriveActive = false;
                this.superEffectTimer = 0;
                this.magnetTimer = 0;
                this.slowmoTimer = 0;
                this.sound.stopBgm();
                if (extraction) {
                    this.sound.playQuestComplete();
                    const profile = this.pass.state;
                    profile.bestBlackboxData = Math.max(profile.bestBlackboxData || 0, extraction.data);
                    Object.assign(profile, mergeProfileFrames(profile));
                } else {
                    this.sound.playExplosion();
                    this.triggerShake(12, 0.5);
                    const shipCfg = this.getActiveShipConfig();
                    this.spawnExplosion(this.player.x, this.player.y, shipCfg.primary, 28);
                    this.spawnExplosion(this.player.x, this.player.y, '#ff2a85', 22);
                }

                const finalScore = Math.floor(this.score);
                if (finalScore >= CAPSULE_DAILY_SCORE || (this.expedition?.completed || 0) >= CAPSULE_DAILY_SECTORS) {
                    const today = this.getLocalDayKey();
                    if (today > this.pass.state.capsuleRunDay) this.pass.state.capsuleRunDay = today;
                }
                if (this.expedition) {
                    this.pass.state.bestExpeditionSectors = Math.max(this.pass.state.bestExpeditionSectors || 0, this.expedition.completed);
                } else if (this.gameMode === 'CLEARANCE') {
                    if (finalScore > (this.pass.state.bestScoreClearance || 0)) {
                        this.pass.state.bestScoreClearance = finalScore;
                    }
                } else if (this.gameMode === 'DRIVE') {
                    if (finalScore > (this.pass.state.bestScoreDrive || 0)) {
                        this.pass.state.bestScoreDrive = finalScore;
                    }
                }
                this.pass.state.bestScore = Math.max(
                    this.pass.state.bestScore || 0,
                    this.pass.state.bestScoreDrive || 0,
                    this.pass.state.bestScoreClearance || 0
                );
                this.pass.state.bestSurviveSec = Math.max(this.pass.state.bestSurviveSec || 0, Math.floor(this.runTime));

                this.pass.recordProgress('score', finalScore, this.gameMode);
                this.pass.recordProgress('flight', Math.floor(this.runTime));
                if (this.runTime >= 20) this.pass.recordProgress('flights_20s');
                if (extraction) this.pass.recordProgress('blackbox_extracted_data', extraction.data, this.gameMode);
                const runScoreSparks = Math.min(125, Math.floor(Math.max(0, finalScore) / 300));
                const extractionSparks = extraction ? this.pass.awardSparks(extraction.baseSparks) : 0;
                const totalRunSparks = this.runSparks + extractionSparks + this.pass.awardSparks(runScoreSparks);
                const accountRun = this.awardRunAccountXp(finalScore);

                this.pass.state.totalRuns += 1;
                this.pass.recordActiveContractProgress('runs', 1, false);
                this.pass.recordActiveContractProgress('maxRunScore', finalScore, true);
                this.pass.recordActiveContractProgress('maxRunSurvive', Math.floor(this.runTime), true);
                if (this.gameMode === 'CLEARANCE') {
                    this.pass.recordProgress('clearance_runs', 1, false);
                } else if (this.gameMode === 'DRIVE') {
                    this.pass.recordProgress('drive_runs', 1, false);
                }
                this.pass.recordProgress('run_coins', this.runRareCoins, true);
                this.pass.recordProgress('survive', Math.floor(this.runTime), true);
                this.pass.triggerSave(true);

                const titleObj = this.getTitleObj(this.pass.state.equippedTitle);
                this.displayPilotName(document.getElementById('endNickDisplay'), this.pass.state.nickname);
                const endTitleEl = document.getElementById('endTitleDisplay');
                endTitleEl.className = `player-title-badge ${titleObj.cssClass}`;
                endTitleEl.textContent = `${titleObj.icon ? titleObj.icon + ' ' : ''}${titleObj.name}`;

                document.getElementById('endScore').textContent = finalScore;
                document.getElementById('endGameHeading').textContent = extraction ? 'ЭВАКУАЦИЯ' : 'GAME OVER';
                document.getElementById('endBestScoreLabel').textContent = this.blackbox ? 'РЕКОРД ДАННЫХ' : 'РЕКОРД';
                document.getElementById('endBestScore').textContent = this.expedition
                    ? `${this.pass.state.bestExpeditionSectors || 0} сект.`
                    : (this.blackbox ? (this.pass.state.bestBlackboxData || 0) : this.pass.state.bestScore);
                if (this.bossRush) {
                    document.getElementById('endBestScoreLabel').textContent = 'РЕКОРД БОССОВ';
                    document.getElementById('endBestScore').textContent = this.pass.state.bestBossRushBosses || 0;
                    document.getElementById('endBossRushCount').textContent = this.bossRush.defeated;
                }
                document.getElementById('btnOpenLeaderboardEnd').classList.toggle('hidden', Boolean(this.blackbox || this.bossRush));
                document.getElementById('endBossRushResult').hidden = !this.bossRush;
                document.getElementById('endBlackboxResult').hidden = !this.blackbox;
                if (this.blackbox) {
                    document.getElementById('endBlackboxLabel').textContent = extraction ? 'Данные вывезены' : 'Данные потеряны';
                    document.getElementById('endBlackboxData').textContent = extraction?.data ?? this.blackboxPayout().data;
                }
                if (this.expedition) document.getElementById('endScore').textContent = `${finalScore} · ${this.expedition.completed} сект.`;
                const endSparksEl = document.getElementById('endSparksGained');
                if (endSparksEl) endSparksEl.textContent = `+${totalRunSparks} [[xp:spark]]`;
                const winter = winterPassInfo(this.pass.state);
                document.getElementById('endXpGained').textContent = this.getWinterPassNotifications(winter).hasQuestReady
                    ? 'Есть готовые квесты' : winter.active && winter.capped ? 'Лимит недели' : 'Новогодний пасс';
                const accountResult = document.getElementById('endAccountProgress');
                accountResult.hidden = this.isAdminSession;
                accountResult.classList.toggle('account-level-up', accountRun.leveledUp);
                document.getElementById('endAccountLevel').textContent = accountRun.leveledUp
                    ? `Новый уровень аккаунта: ${accountRun.level}`
                    : `Уровень аккаунта: ${accountRun.level}`;
                document.getElementById('endAccountXp').textContent = accountRun.next || accountRun.gained > 0
                    ? `+${accountRun.gained} XP` : 'Максимальный уровень';
                this.clearActiveBuffIndicators();

                this.updateAllUI();
                setTimeout(() => {
                    if (this.state === 'GAMEOVER') {
                        document.getElementById('gameOverOverlay').classList.remove('hidden');
                    }
                }, 420);
            },

            updateHud() {
                setHudText(document.getElementById('hudScore'), Math.floor(this.score));
                setHudText(document.getElementById('hudSparks'), this.pass.state.sparks);

                const comboEl = document.getElementById('hudCombo');
                if (this.combo > 1) {
                    setHudText(comboEl, `x${this.combo}`);
                    comboEl.classList.toggle('active', true);
                } else {
                    comboEl.classList.toggle('active', false);
                }

                const remaining = this.overdriveActive ? this.overdriveTimer : this.superEffectTimer;
                const duration = this.overdriveActive ? this.overdriveDuration : this.runSuper?.duration;
                const superHud = document.getElementById('hudSuper');
                superHud.classList.toggle('hidden', !this.canUseRunSuper());
                superHud.classList.toggle('score-rush', this.hasTimedSuper('score_rush'));
                const pct = remaining > 0 ? Math.round(100 * remaining / duration) : Math.round(this.overdriveCharge);
                setHudText(document.getElementById('hudOverdrivePct'), remaining > 0 ? remaining.toFixed(1) + 'с' : pct + '%');
                const fill = document.getElementById('hudOverdriveFill');
                if (fill.style.width !== pct + '%') fill.style.width = pct + '%';
                const odTimerSpan = document.getElementById('overdriveTimerText');
                if (odTimerSpan && this.overdriveActive) {
                    setHudText(odTimerSpan, `${Math.max(0, this.overdriveTimer).toFixed(1)}с`);
                }

                const magnetEl = document.getElementById('magnetIndicator');
                if (this.magnetTimer > 0) {
                    magnetEl.classList.toggle('active', true);
                    setHudText(document.getElementById('magnetTimerText'), `${this.magnetTimer.toFixed(1)}с`);
                } else {
                    magnetEl.classList.toggle('active', false);
                }

                const slowmoEl = document.getElementById('slowmoIndicator');
                if (this.slowmoTimer > 0) {
                    slowmoEl.classList.toggle('active', true);
                    setHudText(document.getElementById('slowmoTimerText'), `${this.slowmoTimer.toFixed(1)}с`);
                } else {
                    slowmoEl.classList.toggle('active', false);
                }

                const doubleEl = document.getElementById('doubleIndicator');
                if (doubleEl) {
                    if (this.doubleScoreTimer > 0 && !this.hasTimedSuper('score_rush')) {
                        doubleEl.classList.toggle('active', true);
                        const doubleText = document.getElementById('doubleTimerText');
                        if (doubleText) setHudText(doubleText, `${this.doubleScoreTimer.toFixed(1)}с`);
                    } else {
                        doubleEl.classList.toggle('active', false);
                    }
                }

                const wBuffEl = document.getElementById('weaponBuffIndicator');
                if (this.weaponBuffTimer > 0 && this.weaponBuffType) {
                    wBuffEl.classList.toggle('active', true);
                    const names = {
                        rapid: 'СКОРОСТРЕЛ',
                        spread: 'ТРОЙНОЙ ЛУЧ',
                        plasma: 'ПЛАЗМА x2'
                    };
                    setHudText(document.getElementById('weaponBuffText'), `${names[this.weaponBuffType] || 'ОРУДИЯ'}: ${this.weaponBuffTimer.toFixed(1)}с`);
                } else {
                    wBuffEl.classList.toggle('active', false);
                }

                const debuffEl = document.getElementById('debuffIndicator');
                if (this.debuffTimer > 0 && this.debuffType) {
                    debuffEl.classList.toggle('active', true);
                    const dNames = {
                        slow_ship: 'ТЯЖЕСТЬ',
                        jam_guns: 'ПЕРЕГРЕВ',
                        scatter: 'РАЗБРОС'
                    };
                    setHudText(document.getElementById('debuffText'), `${dNames[this.debuffType] || 'СБОЙ'}: ${this.debuffTimer.toFixed(1)}с`);
                } else {
                    debuffEl.classList.toggle('active', false);
                }
            },

            updateAllUI() {
                this.updateDevButtonsVisibility();
                this.pass.evaluateAutoTitles();
                const lvlInfo = winterPassInfo(this.pass.state);
                const pct = lvlInfo.level / 60 * 100;
                const notif = this.getWinterPassNotifications(lvlInfo);

                const titleObj = this.getTitleObj(this.pass.state.equippedTitle);
                const profileBar = document.getElementById('btnOpenProfileCard');
                const profileTheme = this.getActiveThemeConfig();
                this.applyThemeClassToElement(profileBar, 'account-bar', profileTheme);
                this.applyProfileThemeMotion(profileBar, profileTheme);
                this.applyProfileFrame(profileBar, this.pass.state.equippedProfileFrame);
                this.displayPilotName(document.getElementById('menuDisplayNick'), this.pass.state.nickname);
                const menuTitleEl = document.getElementById('menuDisplayTitle');
                menuTitleEl.className = `player-title-badge ${titleObj.cssClass}`;
                menuTitleEl.textContent = `${titleObj.icon ? titleObj.icon + ' ' : ''}${titleObj.name}`;
                const account = getAccountLevelInfo(this.pass.state);
                document.getElementById('menuAccountLevel').textContent = `${account.level} / ${ACCOUNT_LEVEL_CAP}`;
                document.getElementById('menuAccountBar').style.transform =
                    `scaleX(${account.next ? account.currentXp / account.requiredXp : 1})`;
                if (document.getElementById('accountLevelsDialog').open) this.renderAccountLevel();

                document.getElementById('startBestScore').textContent = this.pass.state.bestScore;
                document.getElementById('startBlackboxBest').textContent = this.pass.state.bestBlackboxData || 0;
                document.getElementById('startBossRushBest').textContent = this.pass.state.bestBossRushBosses || 0;
                document.getElementById('startSparks').textContent = this.pass.state.sparks;
                document.getElementById('hudSparks').textContent = this.pass.state.sparks;

                const passLvlLabel = 'УР. ' + lvlInfo.level + ' / 60';
                document.getElementById('startPassLvl').textContent = passLvlLabel;
                document.getElementById('startPassBar').style.width = `${pct}%`;
                document.getElementById('dotPassStart').classList.toggle('active', notif.any);

                document.getElementById('endPassLvl').textContent = passLvlLabel;
                document.getElementById('endPassBar').style.width = `${pct}%`;
                document.getElementById('dotPassEnd').classList.toggle('active', notif.any);

                document.getElementById('dotTabTrack').classList.toggle('active', notif.hasRewardReady);
                document.getElementById('dotTabQuests').classList.toggle('active', notif.hasQuestReady);

                const capsuleCount = availableCapsuleCount(this.pass.state);
                document.getElementById('btnCapsulesEnd').classList.toggle('hidden', capsuleCount === 0);
                document.getElementById('capsulesEndCount').textContent = String(capsuleCount);
                const readyContractsCount = this.pass.getAvailableContractsCount() + capsuleCount;
                const hasContractsReady = readyContractsCount > 0;
                const readyContractsLabel = readyContractsCount > 9 ? '9+' : String(readyContractsCount);

                const dotProfileEl = document.getElementById('dotProfileContracts');
                if (dotProfileEl) {
                    dotProfileEl.textContent = hasContractsReady ? readyContractsLabel : '!';
                    dotProfileEl.classList.toggle('active', hasContractsReady);
                }
                const dotMenuContracts = document.getElementById('dotMenuContracts');
                if (dotMenuContracts) {
                    dotMenuContracts.textContent = hasContractsReady ? readyContractsLabel : '!';
                    dotMenuContracts.classList.toggle('active', hasContractsReady);
                }

                this.updateDailyBonusButton();
            }
        });
