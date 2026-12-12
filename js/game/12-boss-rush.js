const BOSS_RUSH_ROSTER = [
    { id: 'resonator', name: '\u0420\u0415\u0417\u041e\u041d\u0410\u0422\u041e\u0420', hp: 64, color: '#fb659e', trim: '#b86896', light: '#ffe2f2', dark: '#432138',
        speed: 1.15, attacks: ['syncopation', 'fan', 'echoMines', 'crossfire'], w: 164, h: 78 },
    { id: 'helios', name: '\u0413\u0415\u041b\u0418\u041e\u0421', hp: 88, color: '#ffac57', trim: '#af784f', light: '#fff2c7', dark: '#513831',
        speed: 0.88, attacks: ['solarSweep', 'splitBeam', 'corona', 'focusBeam'], w: 164, h: 76 },
    { id: 'null', name: '\u041d\u0423\u041b\u042c', hp: 116, color: '#70f5f0', trim: '#529caa', light: '#d8fffb', dark: '#243b56',
        speed: 1.5, attacks: ['eventHorizon', 'collapse', 'voidGrid', 'pincer'], w: 168, h: 96 },
    { id: 'prism', name: '\u041f\u0420\u0418\u0417\u041c\u0410', hp: 136, color: '#d78bff', trim: '#8b5cf6', light: '#f6e7ff', dark: '#281a4f',
        speed: 1.08, attacks: ['refraction', 'prismBeam', 'crystalRain', 'crossfire'], w: 178, h: 100 },
    { id: 'leviathan', name: '\u041b\u0415\u0412\u0418\u0410\u0424\u0410\u041d', hp: 158, color: '#39d8ff', trim: '#287b9a', light: '#d7f7ff', dark: '#102d41',
        speed: 0.72, attacks: ['undertow', 'tidalSweep', 'waveBreak', 'fan'], w: 190, h: 92 },
    { id: 'warden', name: '\u0421\u0422\u0420\u0410\u0416', hp: 184, color: '#ffbf58', trim: '#b67838', light: '#fff0c4', dark: '#3a251c',
        speed: 1.28, attacks: ['bastion', 'lockOn', 'verdict', 'pincer'], w: 174, h: 108 },
];

function getBossRushWave(defeated) {
    const config = BOSS_RUSH_ROSTER[defeated % BOSS_RUSH_ROSTER.length];
    const extraWaves = Math.max(0, defeated - (BOSS_RUSH_ROSTER.length - 1));
    const pressure = defeated / (defeated + 9);
    // Keep the opening cycle familiar, then slow the growth rate without resetting at each rotation.
    const hp = extraWaves > 0
        ? BOSS_RUSH_ROSTER[BOSS_RUSH_ROSTER.length - 1].hp + 28 * Math.log2(1 + extraWaves / 2.5)
            + 52 * extraWaves / (extraWaves + 9)
        : config.hp;
    const maxHp = Math.round(hp * 0.8);
    return {
        ...config, hp: maxHp, maxHp, speed: config.speed * (1 + 0.12 * pressure),
        projectileSpeed: 1 + 0.23 * pressure, interval: 2.48 - 0.60 * pressure
    };
}

defineNeonDriftGameMethods({
    resetBossRush(active = false) {
        this.bossRush = active ? { defeated: 0, boss: null, nextIn: 0.65, hazards: [] } : null;
    },

    updateBossRush(dt, step) {
        const run = this.bossRush;
        if (!run.boss) {
            run.nextIn -= dt;
            if (run.nextIn > 0) return;
            run.boss = {
                ...getBossRushWave(run.defeated), x: this.width / 2, y: -70, age: 0,
                attackTimer: 1.75, attackIndex: 0, crystalTimer: 1.15, pulse: 0
            };
            this.player.shield = true;
            document.getElementById('shieldIndicator').classList.add('active');
            this.sound.playUfoSpawn();
            return;
        }

        const boss = run.boss;
        boss.age += step;
        boss.pulse += step * 5;
        bossModels.update(boss, dt, step);
        bossRushArt.update(boss, dt);
        const phase = boss.age * boss.speed;
        const travel = Math.min(175, Math.max(0, this.width / 2 - boss.w / 2 - 18));
        boss.x = this.width / 2 + Math.sin(phase) * travel;
        boss.tilt = Math.cos(phase) * 0.075 * Math.min(1, boss.age);
        const targetY = Math.max(192, Math.min(226, this.height * 0.29));
        boss.targetY = targetY;
        boss.y = targetY - (targetY + 70) * Math.exp(-4.3 * boss.age) + Math.sin(boss.age * 3) * 5;

        if (boss.y > 52) {
            for (let i = this.bullets.length - 1; i >= 0; i--) {
                const shot = this.bullets[i];
                if (!this.bossRushHullHit(boss, shot.x, shot.y, shot.r)) continue;
                this.bullets.splice(i, 1);
                this.spawnPlayerShotImpact(shot, shot.color, 4);
                this.damageBossRush(shot.dmg, shot.x, shot.y);
                if (!run.boss) return;
            }
        }

        this.updateBossRushHazards(step);
        if (this.state !== 'PLAYING') return;

        boss.attackTimer -= step;
        if (boss.attackTimer <= 0) {
            const attack = boss.attacks[boss.attackIndex % boss.attacks.length];
            boss.attackIndex++;
            bossModels.fired(boss, boss.attackIndex % 3);
            const recovery = this.performBossRushAttack(boss, attack) ?? 0;
            boss.attackTimer = Math.max(recovery, 1.72, boss.interval * (boss.hp <= boss.maxHp / 2 ? 0.83 : 1));
        }

        boss.crystalTimer -= dt;
        if (boss.crystalTimer <= 0) {
            this.spawnBossRushCrystal(boss);
            boss.crystalTimer = 4;
        }

        if (this.bossRushHullHit(boss, this.player.x, this.player.y, this.player.radius * 0.7)) {
            this.player.y = Math.min(this.height - 30, boss.y + boss.h * 0.5 + this.player.radius + 10);
            this.takeBossRushHit();
        }
    },

    bossRushHullHit(boss, x, y, radius) {
        const dx = x - boss.x;
        const dy = y - boss.y;
        const core = Math.hypot(dx / (30 + radius), dy / (boss.h * 0.46 + radius));
        const wing = Math.hypot((Math.abs(dx) - boss.w * 0.29) / (boss.w * 0.19 + radius),
            (dy + (boss.id === 'null' ? 12 : 0)) / (boss.h * 0.34 + radius));
        return Math.min(core, wing) < 1;
    },

    spawnBossRushCrystal(boss) {
        const direction = boss.attackIndex % 2 ? 1 : -1;
        const x = Math.max(44, Math.min(this.width - 44, this.player.x + direction * (38 + Math.random() * 38)));
        this.purpleSparks.push({
            x, baseX: x, y: Math.max(boss.y + 42, Math.min(this.height * 0.55, this.player.y - 74)),
            r: 14, vy: 118, swayPhase: 0, swayAmp: 18, pulse: 0
        });
    },

    performBossRushAttack(boss, attack) {
        const targetX = this.player.x;
        const targetY = this.player.y;
        if (attack === 'fan' || attack === 'crossfire') {
            if (attack === 'fan') {
                this.fireBossRushSpread(boss, boss.x, targetX, [-0.55, -0.36, -0.18, 0, 0.18, 0.36, 0.55], 238, attack);
            } else {
                for (const side of [-1, 1]) {
                    this.fireBossRushSpread(boss, boss.x + side * 51, targetX - side * 52, [-0.18, 0, 0.18], 272, attack);
                }
            }
            this.sound.playUfoShot();
            return;
        }

        const hazards = this.bossRush.hazards;
        const add = (zone, warning, activeTime) => {
            hazards.push({
                ...zone, attack, color: boss.color, light: boss.light, warning, warningTime: warning,
                activeTime, activeDuration: activeTime
            });
        };
        const recovery = this.planBossRushPattern(boss, attack, targetX, targetY, add);
        if (recovery > 0) {
            this.sound.playLaserWarning();
            return recovery;
        }
        const beamWidth = Math.min(108, this.width * 0.23);
        const beamCenter = x => Math.max(beamWidth / 2 + 5, Math.min(this.width - beamWidth / 2 - 5, x));
        if (attack === 'splitBeam') {
            const section = Math.max(this.width * 0.29, Math.min(this.width * 0.71, targetX));
            for (const side of [-1, 1]) {
                add({ type: 'beam', x: beamCenter(section + side * this.width * 0.22), w: beamWidth, side }, 0.9, 0.44);
            }
        } else if (attack === 'focusBeam') {
            add({ type: 'beam', x: beamCenter(targetX), w: beamWidth * 1.24 }, 0.83, 0.5);
        } else if (attack === 'prismBeam') {
            const section = Math.max(this.width * 0.25, Math.min(this.width * 0.75, targetX));
            add({ type: 'beam', x: beamCenter(section - this.width * 0.12), w: beamWidth * 0.72, side: -1 }, 0.78, 0.38);
            add({ type: 'beam', x: beamCenter(section + this.width * 0.12), w: beamWidth * 0.72, side: 1 }, 0.78, 0.38);
        } else if (attack === 'tidalSweep') {
            const r = Math.min(96, Math.max(66, this.width * 0.2));
            add({ type: 'field', x: targetX, y: targetY - 24, r }, 0.86, 0.58);
            this.fireBossRushSpread(boss, boss.x, targetX, [-0.42, 0, 0.42], 228, attack);
        } else if (attack === 'lockOn') {
            add({ type: 'beam', x: beamCenter(targetX), w: beamWidth * 0.62 }, 1.02, 0.62);
        } else if (attack === 'collapse') {
            const r = Math.min(82, Math.max(59, this.width * 0.18));
            add({ type: 'field', x: targetX, y: targetY, r }, 0.93, 0.5);
        } else if (attack === 'pincer') {
            const r = Math.min(62, Math.max(44, this.width * 0.14));
            const center = Math.max(this.width * 0.3, Math.min(this.width * 0.7, targetX));
            for (const side of [-1, 1]) {
                add({ type: 'field', x: center + side * r * 1.2, y: targetY - 30, r, side }, 0.92, 0.52);
            }
            this.fireBossRushSpread(boss, boss.x, targetX, [-0.29, 0.29], 215, attack);
        }
        this.sound.playLaserWarning();
    },

    planBossRushPattern(boss, attack, targetX, targetY, add) {
        const { width: w, height: h } = this;
        const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
        const cast = { hit: false };
        let end = 0;
        const zone = (shape, warning, active) => {
            add({ ...shape, cast }, warning, active);
            end = Math.max(end, warning + active);
        };
        const beam = (x, width, warning, active, extra = {}) =>
            zone({ type: 'beam', x, w: width, ...extra }, warning, active);
        const field = (x, y, r, warning, active, inner = 0) =>
            zone({ type: 'field', x, y, r, inner }, warning, active);
        const volley = (x, y, angles, speed, warning, r = 6) =>
            zone({ type: 'volley', x, y, angles, speed: speed * boss.projectileSpeed, r }, warning, 0);
        const r = Math.min(70, w * 0.16);
        const side = targetX < w / 2 ? 1 : -1;
        const sweep = f => (side > 0 ? f : 1 - f) * w;
        const aim = (x, y) => Math.atan2(targetX - x, Math.max(95, targetY - y));
        const y = clamp(targetY, 92, h - 36);

        switch (attack) {
            case 'syncopation': {
                // Alternating emitters: the second beat leaves the center open.
                for (let i = 0; i < 3; i++) {
                    const x = clamp(boss.x + (i % 2 ? 42 : -42) * side, 16, w - 16);
                    const originY = boss.y + 24;
                    const a = aim(x, originY);
                    const spread = i === 1 ? [-0.37, -0.2, 0.2, 0.37] : [-0.25, 0, 0.25];
                    volley(x, originY, spread.map(n => a + n), 242 + i * 13, 0.6 + i * 0.3);
                }
                break;
            }
            case 'echoMines':
                for (let i = 0; i < 3; i++) {
                    field(sweep(0.17 + i * 0.33), y + (i % 2 ? -30 : 0), r * 0.85, 0.7 + i * 0.3, 0.34);
                }
                break;
            case 'solarSweep':
                for (let i = 0; i < 3; i++) {
                    beam(sweep(0.18 + i * 0.32), w * 0.175, 0.66 + i * 0.31, 0.26, { side });
                }
                break;
            case 'corona': {
                const outer = Math.min(130, w * 0.34);
                field(clamp(targetX, outer * 0.6, w - outer * 0.6), y, outer, 0.88, 0.45, outer * 0.57);
                break;
            }
            case 'eventHorizon': {
                const x = clamp(targetX, r, w - r);
                field(x, y, r * 1.53, 0.74, 0.3, r * 0.73);
                field(x, y, r * 0.7, 1.37, 0.35);
                break;
            }
            case 'voidGrid':
                beam(sweep(0.14), w * 0.19, 0.82, 0.46, { side });
                beam(sweep(0.59), w * 0.21, 0.82, 0.46, { side: -side });
                beam(sweep(0.36), w * 0.17, 1.47, 0.35, { side });
                break;
            case 'refraction': {
                const slope = side * Math.min(0.62, w * 0.56 / h);
                beam(sweep(0.24), w * 0.15, 0.86, 0.37, { slope, side });
                beam(sweep(0.76), w * 0.15, 1.43, 0.37, { slope: -slope, side: -side });
                break;
            }
            case 'crystalRain':
                for (let i = 0; i < 4; i++) {
                    const x = sweep(0.14 + i * 0.24);
                    const originY = Math.max(88, boss.y - 46 - (i % 2) * 18);
                    const a = side * (0.32 - i * 0.2);
                    volley(x, originY, [a - 0.11, a + 0.11], 260, 0.64 + i * 0.22, 5);
                }
                break;
            case 'undertow': {
                const band = Math.min(54, h * 0.09);
                const center = clamp(y, h * 0.42, h - band * 1.6);
                const above = center - band * 1.65;
                beam(center, band, 0.76, 0.36, { horizontal: true, side: 1 });
                beam(above, band, 1.36, 0.36, { horizontal: true, side: -1 });
                break;
            }
            case 'waveBreak':
                // Two walls of pellets, with a different gap in each wall.
                for (let row = 0; row < 2; row++) {
                    const gap = side > 0 ? 1 + row * 3 : 5 - row * 3;
                    for (let i = 0; i < 7; i++) {
                        if (i === gap || i === gap + (row ? -1 : 1)) continue;
                        volley(w * (i + 0.5) / 7, boss.y + 18, [0], 208 + 22 * row, 0.7 + row * 0.54, 7);
                    }
                }
                break;
            case 'bastion': {
                const lane = clamp(targetX + side * w * 0.24, w * 0.25, w * 0.75);
                const half = w * 0.15;
                const left = lane - half, right = lane + half;
                beam(left / 2, left, 1.05, 0.5, { side: 1 });
                beam((w + right) / 2, w - right, 1.05, 0.5, { side: -1 });
                break;
            }
            case 'verdict': {
                const x = clamp(targetX, r, w - r);
                field(x, y, r, 0.78, 0.31);
                field(clamp(x + side * r * 1.4, r, w - r), y - r * 0.9, r * 1.05, 1.33, 0.36);
                break;
            }
        }
        return end > 0 ? end + 0.48 : 0;
    },

    fireBossRushSpread(boss, x, targetX, angles, speed, rushAttack) {
        const y = boss.y + 30;
        const aim = Math.atan2(targetX - x, Math.max(84, this.player.y - y));
        const projectileSpeed = speed * boss.projectileSpeed;
        for (const spread of angles) {
            const angle = Math.max(-1.28, Math.min(1.28, aim + spread));
            this.clearanceBossBullets.push({
                x, y, vx: Math.sin(angle) * projectileSpeed, vy: Math.cos(angle) * projectileSpeed,
                r: 6, color: boss.color, light: boss.light, rushAttack
            });
        }
    },

    updateBossRushHazards(step) {
        const { hazards } = this.bossRush;
        for (let i = hazards.length - 1; i >= 0; i--) {
            const zone = hazards[i];
            if (zone.warning > 0) {
                zone.warning = Math.max(0, zone.warning - step);
                if (zone.warning === 0 && zone.type === 'volley') {
                    for (const spread of zone.angles) {
                        const angle = Math.max(-1.28, Math.min(1.28, spread));
                        this.clearanceBossBullets.push({
                            x: zone.x, y: zone.y, r: zone.r, color: zone.color, light: zone.light,
                            vx: Math.sin(angle) * zone.speed, vy: Math.cos(angle) * zone.speed, rushAttack: zone.attack
                        });
                    }
                    if (zone.cast.lastVolley !== zone.warningTime) {
                        this.sound.playUfoShot();
                        zone.cast.lastVolley = zone.warningTime;
                    }
                    hazards.splice(i, 1);
                }
                continue;
            }
            zone.activeTime -= step;
            if (zone.activeTime <= 0) {
                hazards.splice(i, 1);
                continue;
            }
            const radius = this.player.radius * 0.72;
            if (zone.cast?.hit) continue;
            const { x, y } = this.player;
            let hit;
            if (zone.type === 'beam') {
                const slope = zone.slope || 0;
                const offset = zone.horizontal ? y - zone.x : x - zone.x - slope * (y - this.height / 2);
                hit = Math.abs(offset) < zone.w / 2 + radius * Math.hypot(1, slope);
            } else {
                const distance = Math.hypot(x - zone.x, y - zone.y);
                hit = distance < zone.r + radius && (!zone.inner || distance + radius > zone.inner);
            }
            if (!hit || this.devGodMode || this.overdriveActive) continue;
            if (zone.cast) zone.cast.hit = true;
            hazards.splice(i, 1);
            this.takeBossRushHit();
            break;
        }
    },

    takeBossRushHit() {
        if (this.devGodMode || this.overdriveActive) return;
        if (this.player.shield) {
            this.player.shield = false;
            document.getElementById('shieldIndicator').classList.remove('active');
            this.sound.playShieldBreak();
            this.spawnExplosion(this.player.x, this.player.y, '#3b82f6', 18);
        } else {
            this.gameOver();
        }
    },

    damageBossRush(damage, x, y) {
        const run = this.bossRush;
        const boss = run?.boss;
        if (!boss) return;
        boss.hp = Math.max(0, boss.hp - damage);
        bossRushArt.hit(boss, x ?? boss.x, y ?? (boss.y + 15));
        this.sound.playRockHit();
        if (boss.hp > 0) return;

        run.boss = null;
        run.defeated++;
        run.nextIn = 1.05;
        run.hazards.length = 0;
        this.clearanceBossBullets.length = 0;
        this.bullets.length = 0;
        this.purpleSparks.length = 0;
        this.homingBossShots.length = 0;
        this.sound.playLevelUp();
        this.triggerShake(10, 0.35);
        for (const offset of [-48, 0, 48]) {
            this.spawnExplosion(boss.x + offset, boss.y, offset ? boss.color : boss.light, 20);
        }
        const points = this.awardRunScore(700 + Math.min(run.defeated, 8) * 500, false, true);
        this.pass.recordActiveContractProgress('bossesDefeated', 1, false);
        this.pass.recordProgress('boss_rush_defeats', 1, this.gameMode);
        if (run.defeated > (this.pass.state.bestBossRushBosses || 0)) {
            this.pass.state.bestBossRushBosses = run.defeated;
            this.pass.triggerSave();
        }
        this.addFloatingText(boss.x, boss.y + 40, `[[xp:trophy]] +${points}`, boss.light);
    },

    drawBossRushHazards(ctx) {
        for (const zone of this.bossRush.hazards) {
            bossRushEffects.drawHazard(ctx, zone, this.width, this.height);
        }
    },

    drawBossRushStatus(ctx) {
        const { boss, defeated } = this.bossRush;
        const title = boss?.name || BOSS_RUSH_ROSTER[defeated % BOSS_RUSH_ROSTER.length].name;
        const wave = '\u0412\u041e\u041b\u041d\u0410 ' + (defeated + 1);
        const width = Math.min(248, this.width - 32);
        const x = (this.width - width) / 2;
        const y = 104;
        ctx.save();
        ctx.fillStyle = '#0c1022ed';
        ctx.fillRect(x, y, width, 36);
        ctx.fillStyle = boss?.light || '#eccef6';
        ctx.font = '800 12px "Exo 2", sans-serif';
        ctx.textBaseline = 'middle';
        const waveWidth = Math.min(width * 0.5, ctx.measureText(wave).width);
        ctx.fillText(title, x + 8, y + 13, width - waveWidth - 28);
        ctx.textAlign = 'right';
        ctx.fillText(wave, x + width - 8, y + 13, waveWidth);
        ctx.fillStyle = '#49354f';
        ctx.fillRect(x + 8, y + 26, width - 16, 4);
        if (boss) {
            ctx.fillStyle = boss.color;
            ctx.fillRect(x + 8, y + 26, (width - 16) * boss.hp / boss.maxHp, 4);
        }
        ctx.restore();
    }
});
