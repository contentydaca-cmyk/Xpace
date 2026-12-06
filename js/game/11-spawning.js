        // Obstacles, collectibles and EMP
        // Extracted from Xpace 1.9.5 Ascension.html; loaded as a classic script.
        const DRIVE_ROTOR_SCORE = 2000;
        const DRIVE_DRIFT_GATE_SCORE = 8000;
        const CLEARANCE_MINE_SCORE = 1200;
        const CLEARANCE_PULSE_SCORE = 4000;
        const CLEARANCE_PULSE_WARNING = 1.2;
        const CLEARANCE_PULSE_DURATION = 0.62;

        defineNeonDriftGameMethods({

            positionDriftGate(obs) {
                obs.gapW = Math.max(116, this.width * 0.38);
                const travel = Math.min(88, this.width * 0.16);
                const limit = 14 + travel;
                const center = Math.max(limit, Math.min(this.width - obs.gapW - limit, this.width * obs.lane - obs.gapW / 2));
                obs.gapX = center + Math.sin(obs.age * 1.45) * travel * obs.direction;
            },

            spawnDriveScoreObstacle(baseSpeed) {
                if (this.gameMode !== 'DRIVE' || this.score < DRIVE_ROTOR_SCORE
                    || this.obstacles.some(obs => obs.scoreObstacle)) return false;

                let obstacle;
                if (this.score >= DRIVE_DRIFT_GATE_SCORE && Math.random() < 0.5
                    && !this.obstacles.some(obs => obs.type === 'laser_gate' || obs.type === 'warning_laser')) {
                    obstacle = {
                        type: 'drift_gate', y: -24, h: 16, vy: baseSpeed * 0.82,
                        lane: this.player.x / this.width, direction: Math.random() < 0.5 ? -1 : 1,
                        age: 0, warning: 0.85
                    };
                    this.positionDriftGate(obstacle);
                    this.sound.playLaserWarning();
                } else {
                    obstacle = {
                        type: 'sweep_rotor', y: -32, r: 23, vy: baseSpeed * 0.86,
                        lane: 0.23 + Math.random() * 0.54, phase: Math.random() * Math.PI * 2,
                        age: 0, x: 0
                    };
                    this.positionSweepRotor(obstacle);
                }
                this.obstacles.push({ ...obstacle, scoreObstacle: true, grazed: false });
                return true;
            },

            positionSweepRotor(obs) {
                const edge = obs.r + 10;
                const amplitude = Math.min(64, this.width * 0.17);
                const x = this.width * obs.lane + Math.sin(obs.phase + obs.age * 2.45) * amplitude;
                obs.x = Math.max(edge, Math.min(this.width - edge, x));
            },

            spawnClearanceObstacle() {
                let obstacle;
                if (this.score >= CLEARANCE_PULSE_SCORE && Math.random() < 0.45) {
                    obstacle = {
                        type: 'pulse_field', x: this.player.x, y: this.player.y,
                        r: Math.max(54, Math.min(78, this.width * 0.17)),
                        warning: CLEARANCE_PULSE_WARNING, activeTime: CLEARANCE_PULSE_DURATION
                    };
                    this.sound.playLaserWarning();
                } else {
                    const r = 22;
                    obstacle = {
                        type: 'reactor_mine', x: r + 14 + Math.random() * (this.width - (r + 14) * 2),
                        y: -28, r, vy: 132 + this.difficulty * 12,
                        hp: 4, maxHp: 4, age: 0
                    };
                }
                this.obstacles.push({ ...obstacle, scoreObstacle: true, grazed: false });
            },

            // Генерация разнообразных препятствий (включая новые: лазерные ворота, ЭМИ-мины и снайперские лучи)
            spawnObstacle() {
                const roll = Math.random();
                const baseSpeed = 240 + this.difficulty * 46;

                // Пока поперечные шлюзы на трассе, оставляем их проход свободным.
                if (this.obstacles.some(obs => obs.type === 'drift_gate')) return;
                if (roll < 0.3 && this.spawnDriveScoreObstacle(baseSpeed)) return;

                if (roll < 0.28) {
                    // 1. Классический лазерный барьер
                    const barW = Math.min(this.width * 0.44, 72 + Math.random() * 68);
                    let x = Math.random() * (this.width - barW - 24) + 12;
                    if (this.lastWideBarrierSide < 0 && x > this.width * 0.45) {
                        x = 14 + Math.random() * (this.width * 0.25);
                    } else if (this.lastWideBarrierSide > 0 && x < this.width * 0.25) {
                        x = this.width - barW - 14 - Math.random() * (this.width * 0.2);
                    }
                    this.lastWideBarrierSide = x + barW / 2 < this.width / 2 ? -1 : 1;

                    this.obstacles.push({
                        type: 'barrier',
                        x: x,
                        y: -30,
                        w: barW,
                        h: 16,
                        vy: baseSpeed,
                        vx: 0,
                        grazed: false
                    });
                } else if (roll < 0.50) {
                    // 2. Вращающийся кибер-дрон
                    const r = 17 + Math.random() * 7;
                    const x = r + 16 + Math.random() * (this.width - (r + 16) * 2);
                    this.obstacles.push({
                        type: 'drone',
                        x: x,
                        y: -35,
                        r: r,
                        vy: baseSpeed * 1.1,
                        vx: (Math.random() - 0.5) * 90,
                        angle: Math.random() * Math.PI * 2,
                        grazed: false
                    });
                } else if (roll < 0.68) {
                    // 3. Подвижная фиолетовая балка
                    const barW = Math.min(this.width * 0.35, 62 + Math.random() * 44);
                    const x = Math.random() * (this.width - barW - 30) + 15;
                    const dir = Math.random() < 0.5 ? -1 : 1;
                    this.obstacles.push({
                        type: 'moving_beam',
                        x: x,
                        y: -30,
                        w: barW,
                        h: 14,
                        vy: baseSpeed * 0.96,
                        vx: dir * (105 + this.difficulty * 18),
                        grazed: false
                    });
                } else if (roll < 0.84) {
                    // 4. НОВОЕ ПРЕПЯТСТВИЕ: Лазерные ворота с окном посередине
                    const gapW = Math.max(96, this.width * 0.34);
                    const minSide = 22;
                    const gapX = minSide + Math.random() * Math.max(10, this.width - gapW - minSide * 2);
                    this.obstacles.push({
                        type: 'laser_gate',
                        gapX: gapX,
                        gapW: gapW,
                        y: -26,
                        h: 14,
                        vy: baseSpeed * 0.92,
                        grazed: false
                    });
                } else if (roll < 0.94) {
                    // 5. НОВОЕ ПРЕПЯТСТВИЕ: Пульсирующая ЭМИ-мина с силовым полем
                    const r = 20;
                    const x = r + 20 + Math.random() * (this.width - (r + 20) * 2);
                    this.obstacles.push({
                        type: 'emp_mine',
                        x: x,
                        y: -35,
                        r: r,
                        vy: baseSpeed * 0.88,
                        vx: (Math.random() < 0.5 ? -1 : 1) * 55,
                        pulse: Math.random() * Math.PI * 2,
                        grazed: false
                    });
                } else {
                    // 6. НОВОЕ ПРЕПЯТСТВИЕ: Снайперский плазменный луч с предупреждением
                    const hasExistingLaser = this.obstacles.some(o => o.type === 'warning_laser');
                    if (hasExistingLaser) {
                        // Заменяем на дрон, чтобы не перегружать экран
                        const r = 18;
                        const x = r + 20 + Math.random() * (this.width - (r + 20) * 2);
                        this.obstacles.push({
                            type: 'drone',
                            x, y: -35, r,
                            vy: baseSpeed * 1.1,
                            vx: (Math.random() - 0.5) * 90,
                            angle: 0,
                            grazed: false
                        });
                    } else {
                        const x = 36 + Math.random() * (this.width - 72);
                        this.sound.playLaserWarning();
                        this.obstacles.push({
                            type: 'warning_laser',
                            x: x,
                            w: 18,
                            phase: 'warning', // warning -> firing
                            timer: 1.15,
                            grazed: false
                        });
                    }
                }
            },

            spawnCollectibleWave() {
                const startX = 34 + Math.random() * (this.width - 68);
                const drift = (Math.random() - 0.5) * 45;
                const count = Math.floor(Math.random() * 3) + 2;

                for (let i = 0; i < count; i++) {
                    const cx = Math.max(26, Math.min(this.width - 26, startX + drift * i * 0.35));
                    const cy = -25 - i * 44;
                    const vy = 215 + this.difficulty * 35;

                    const dataPacket = Boolean(this.blackbox && i === 0);
                    if (!dataPacket && Math.random() < 0.16) {
                        this.rareCoins.push({
                            x: cx,
                            y: cy,
                            r: 15,
                            vy: vy,
                            phase: i * 0.7
                        });
                    } else {
                        this.blueSparks.push({
                            x: cx,
                            y: cy,
                            r: 12,
                            vy: vy,
                            pulse: i * 0.8,
                            dataPacket
                        });
                    }
                }
            },

            // Генерация вспомогательных предметов (Щит, Магнит, Хроно-Замедление, ЭМИ-Разряд)
            spawnHelperPowerup() {
                const x = 38 + Math.random() * (this.width - 76);
                const types = ['shield', 'magnet', 'slowmo', 'emp_bomb', 'double'];
                // Если щит уже надет, убираем его из пула на этот спавн
                const pool = this.player.shield ? types.filter(t => t !== 'shield') : types;
                const beaconActive = !this.player.shield && !this.rescueBeaconUsed && this.runTime >= 25 && this.getActiveShipPerk().rescueBeacon;
                const kind = beaconActive ? 'shield' : pool[Math.floor(Math.random() * pool.length)];
                if (beaconActive) {
                    this.rescueBeaconUsed = true;
                    this.addFloatingText(this.player.x, this.player.y - 24, 'МАЯК ВЫЗВАЛ ЩИТ', '#8ed8ff');
                }

                this.powerups.push({
                    kind: kind,
                    x: x,
                    y: -30,
                    r: 17,
                    vy: 205 + this.difficulty * 28,
                    pulse: 0
                });
            },

            triggerEmpShockwave(fromSuper = false) {
                this.sound.playEmpBlast();
                this.triggerShake(9, 0.35);
                this.empWaves.push({
                    x: this.player.x,
                    y: this.player.y,
                    r: 20,
                    maxR: Math.max(this.width, this.height) * 1.15,
                    alpha: 1,
                    fromSuper
                });

                let clearedCount = 0;
                for (let i = this.obstacles.length - 1; i >= 0; i--) {
                    const obs = this.obstacles[i];
                    const ox = obs.gapW ? this.width / 2 : (obs.x ?? this.player.x);
                    const oy = obs.y || this.player.y;
                    this.spawnExplosion(ox, oy, '#ffd60a', 12);
                    this.obstacles.splice(i, 1);
                    clearedCount++;
                }
                for (let i = this.rocks.length - 1; i >= 0; i--) {
                    const rk = this.rocks[i];
                    this.spawnExplosion(rk.x, rk.y, '#ff9f1c', 14);
                    if (rk.isBoss) {
                        rk.hp = Math.max(1, rk.hp - 18);
                    } else {
                        this.rocks.splice(i, 1);
                        this.runRocksDestroyed++;
                        this.pass.recordProgress('destroy_rocks', 1, false);
                        clearedCount++;
                    }
                }

                if (this.driveBoss) {
                    // ЭМИ-волна сбивает снаряды босса и призывает 2 фиолетовые искры для атаки
                    this.spawnPurpleBossSpark();
                    this.spawnPurpleBossSpark();
                    clearedCount += 2;
                }
                for (let i = this.enemyUfos.length - 1; i >= 0; i--) {
                    const ufo = this.enemyUfos[i];
                    this.spawnExplosion(ufo.x, ufo.y, '#ff0a78', 14);
                    ufo.hp -= 10;
                    if (ufo.hp <= 0) {
                        this.enemyUfos.splice(i, 1);
                        this.onEnemyUfoDestroyed(ufo);
                        clearedCount++;
                    }
                }
                this.enemyBullets = [];
                this.bossProjectiles = [];
                if (this.bossRush) {
                    this.bossRush.hazards.length = 0;
                    this.clearanceBossBullets.length = 0;
                }

                const bonusPts = this.awardRunScore(Math.max(100, clearedCount * 45 * this.combo));
                this.addFloatingText(this.player.x, this.player.y - 24, `[ ЭМИ-ИМПУЛЬС +${bonusPts} ]`, '#ff9f1c');
            }
        });
